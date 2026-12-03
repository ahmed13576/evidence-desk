import {DB_NAME, DB_VERSION, STORES, upgrade} from './schema.ts'
import type {CaseRecord, EventRecord, ImportRecord, SourceRecord, StoreName} from './schema.ts'
import {mappingDigest, mappingJson} from '../domain/mapping.ts'
import {sha256Hex} from '../domain/keys.ts'
import {effectiveImports} from '../domain/projection.ts'
import type {Draft, Occurrence, QuarantineEntry} from '../domain/types.ts'
import {announceStall, readFaults} from './faults.ts'

export class RevisionConflictError extends Error {
  expected: number
  actual: number
  /** Labels of points the other writer committed that this draft also contains, computed from the committed pointKeys. */
  sharedPoints: string[]
  /** How many distinct points the other writer's commits touched. */
  otherChangedPoints: number
  constructor(expected: number, actual: number, sharedPoints: string[] = [], otherChangedPoints = 0) {
    super(`Case changed since you opened it (rev ${expected} → ${actual}).`)
    this.name = 'RevisionConflictError'
    this.expected = expected
    this.actual = actual
    this.sharedPoints = sharedPoints
    this.otherChangedPoints = otherChangedPoints
  }
}

export type StorageFailureKind = 'quota' | 'unavailable' | 'aborted' | 'newer-schema'
export class StorageFailureError extends Error {
  kind: StorageFailureKind
  found?: number
  supported?: number
  constructor(kind: StorageFailureKind, message: string, versions?: {found: number; supported: number}) {
    super(message)
    this.name = 'StorageFailureError'
    this.kind = kind
    this.found = versions?.found
    this.supported = versions?.supported
  }
}

export type StorageStatus = {kind: 'ok'} | {kind: 'unavailable'; message: string} | {kind: 'newer-schema'; found: number; supported: number}

export interface CommitResult {
  caseId: string; revision: number; importId: string
  /** 'already-imported': the same bytes with the same mapping are already in effect; nothing was written. */
  outcome: 'saved' | 'already-imported'
  mappingVersion: number
  /** True when these bytes were imported before under another mapping. */
  reinterpreted: boolean
  /** Set for 'already-imported': the import that is in effect. An import's number is the case revision it created. */
  existing?: {importNumber: number; importedAt: string}
}
export type StoredOccurrence = Occurrence & {id: string; caseId: string; importId: string}
export type StoredQuarantine = QuarantineEntry & {id: string; caseId: string; importId: string}
export interface LoadedCase {
  case: CaseRecord; imports: ImportRecord[]; occurrences: StoredOccurrence[]; quarantine: StoredQuarantine[]; events: EventRecord[]
}
export interface RepositoryOptions {
  dbName?: string
  /** Verification hook: called before every record write inside the commit transaction. A throw aborts the transaction. */
  beforeWrite?: (store: StoreName, count: number) => void
}
export interface Repository {
  commitImport(caseId: string | null, expectedRevision: number, draft: Draft, actorLabel: string, caseName?: string): Promise<CommitResult>
  listCases(): Promise<CaseRecord[]>
  loadCase(caseId: string): Promise<LoadedCase | null>
  readSource(caseId: string, digest: string): Promise<Uint8Array | null>
  counts(): Promise<Record<StoreName, number>>
  /** Opens storage and reports whether it can be used. Reads and writes nothing. */
  status(): Promise<StorageStatus>
  /** The committed revision of a case, or null when it does not exist. */
  caseRevision(caseId: string): Promise<number | null>
}

const req = <T>(r: IDBRequest<T>) => new Promise<T>((resolve, reject) => { r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error) })

function asFailure(e: unknown): unknown {
  if (e instanceof DOMException && e.name === 'QuotaExceededError') return new StorageFailureError('quota', 'Browser storage is full.')
  if (e instanceof DOMException) return new StorageFailureError('aborted', `The browser refused the write (${e.name}).`)
  return e
}

export function createRepository(idb: IDBFactory | undefined, options: RepositoryOptions = {}): Repository {
  let opened: Promise<IDBDatabase> | null = null
  const open = () => {
    if (!idb || readFaults()?.mode === 'open-fails') return Promise.reject(new StorageFailureError('unavailable', 'This browser does not provide local storage for the desk.'))
    const name = options.dbName ?? DB_NAME
    opened ??= new Promise<IDBDatabase>((resolve, reject) => {
      const r = idb.open(name, DB_VERSION)
      r.onupgradeneeded = () => upgrade(r.result)
      r.onsuccess = () => { r.result.onversionchange = () => { r.result.close(); opened = null }; resolve(r.result) }
      r.onerror = () => {
        if (r.error?.name !== 'VersionError') return reject(new StorageFailureError('unavailable', `Local storage could not be opened (${r.error?.name ?? 'unknown error'}).`))
        // A database newer than this app: read its version without changing anything, then refuse to open it.
        const probe = idb.open(name)
        probe.onsuccess = () => {
          const found = probe.result.version
          probe.result.close()
          reject(new StorageFailureError('newer-schema', `This browser holds data from a newer version of the app (found v${found}, this app supports v${DB_VERSION}). Nothing was opened or changed.`,
            {found, supported: DB_VERSION}))
        }
        probe.onerror = () => reject(new StorageFailureError('unavailable', 'Local storage could not be opened (VersionError).'))
        probe.onupgradeneeded = () => { try { probe.transaction?.abort() } catch { /* nothing was created */ } }
      }
      r.onblocked = () => reject(new StorageFailureError('unavailable', 'Local storage is blocked by another tab.'))
    }).catch(e => { opened = null; throw e })
    return opened
  }

  /** Run `body` in one transaction; resolve only after the transaction's `complete` event. */
  async function transact<T>(mode: IDBTransactionMode, body: (tx: IDBTransaction) => Promise<T>): Promise<T> {
    const db = await open()
    const tx = mode === 'readwrite' ? db.transaction([...STORES], mode, {durability: 'strict'}) : db.transaction([...STORES], mode)
    let failure: unknown
    const done = new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve()
      tx.onabort = () => reject(failure ?? tx.error ?? new StorageFailureError('aborted', 'The save was interrupted.'))
    })
    done.catch(() => {})
    let result!: T
    try { result = await body(tx) } catch (e) { failure = e; try { tx.abort() } catch { /* already finished */ } }
    try { await done } catch (e) { throw asFailure(e) }
    return result
  }

  /** Test-only faults (see faults.ts). Called before each record write inside the commit transaction; a throw aborts it. */
  async function injectFault(tx: IDBTransaction, writes: number): Promise<void> {
    const f = readFaults()
    if (!f || f.mode === 'open-fails' || writes <= (f.afterWrites ?? 0)) return
    if (f.mode === 'quota') throw new DOMException('Injected quota fault', 'QuotaExceededError')
    if (f.mode === 'abort-after-writes') throw new StorageFailureError('aborted', 'The browser refused the write (injected fault).')
    // stall-commit: keep the transaction alive with cheap reads until the fault is cleared, so the page can be closed mid-write.
    announceStall()
    while (readFaults()?.mode === 'stall-commit') await req(tx.objectStore('cases').get('__stall__'))
  }

  /** Which points the other writer changed since `expected`, from the committed occurrences' point keys. */
  async function conflictFor(tx: IDBTransaction, caseId: string, expected: number, actual: number, draft: Draft): Promise<RevisionConflictError> {
    const newer = new Set((await all<ImportRecord>(tx, 'imports', caseId)).filter(i => i.revision > expected).map(i => i.importId))
    const changed = new Map<string, string>()
    for (const o of await all<StoredOccurrence>(tx, 'occurrences', caseId)) if (newer.has(o.importId)) changed.set(o.pointKey, o.pointLabel)
    const mine = new Set(draft.occurrences.map(o => o.pointKey))
    const shared = [...changed].filter(([k]) => mine.has(k)).map(([, label]) => label).sort((a, b) => a.localeCompare(b, 'en', {numeric: true}))
    return new RevisionConflictError(expected, actual, shared, changed.size)
  }

  const all = async <T>(tx: IDBTransaction, store: StoreName, caseId: string) => req<T[]>(tx.objectStore(store).index('caseId').getAll(caseId))

  return {
    async commitImport(caseId, expectedRevision, draft, actorLabel, caseName) {
      if (draft.fileErrors.length || draft.mappingErrors.length) throw new Error('This draft cannot be saved: it has errors.')
      const actor = actorLabel.trim()
      if (!actor) throw new Error('Enter a label for who is saving this (an entered label, not an authenticated identity).')
      if (caseId === null && !caseName?.trim()) throw new Error('Enter a case name.')
      // Recomputed here, outside the transaction (an await on crypto inside one would let it close): a draft never carries a digest it does not match.
      if ((await sha256Hex(draft.bytes)) !== draft.fileDigest) throw new Error('This draft cannot be saved: its source digest does not match its bytes.')
      if ((await mappingDigest(draft.mapping)) !== draft.mappingDigest) throw new Error('This draft cannot be saved: its mapping digest does not match its mapping.')
      let writes = 0
      return transact('readwrite', async tx => {
        const put = async (store: StoreName, value: unknown) => {
          const n = ++writes
          options.beforeWrite?.(store, n)
          await injectFault(tx, n)
          return req(tx.objectStore(store).put(value))
        }
        const existing = caseId === null ? undefined : await req<CaseRecord | undefined>(tx.objectStore('cases').get(caseId))
        if (caseId !== null && !existing) throw new Error('Case not found.')
        if (caseId === null && expectedRevision !== 0) throw new RevisionConflictError(expectedRevision, 0)
        const current = existing?.revision ?? 0
        if (existing && current !== expectedRevision) throw await conflictFor(tx, existing.caseId, expectedRevision, current, draft)
        if (current !== expectedRevision) throw new RevisionConflictError(expectedRevision, current)
        const id = existing?.caseId ?? crypto.randomUUID()
        const revision = current + 1
        const now = new Date().toISOString()
        const prior = existing ? await all<ImportRecord>(tx, 'imports', id) : []
        const sameBytes = prior.filter(i => i.digest === draft.fileDigest)
        const inEffect = sameBytes.reduce<ImportRecord | null>((a, i) => (a && a.mappingVersion >= i.mappingVersion ? a : i), null)
        if (inEffect && inEffect.mappingDigest === draft.mappingDigest) {
          // Same bytes, same interpretation as the one in effect: nothing is written, no event is appended, the revision stays.
          return {caseId: id, revision: current, importId: inEffect.importId, outcome: 'already-imported' as const, mappingVersion: inEffect.mappingVersion,
            reinterpreted: inEffect.mappingVersion > 1, existing: {importNumber: inEffect.revision, importedAt: inEffect.importedAt}}
        }
        const mappingVersion = (inEffect?.mappingVersion ?? 0) + 1
        const hasSource = existing ? (await req(tx.objectStore('sources').get([id, draft.fileDigest]))) !== undefined : false
        const importId = crypto.randomUUID()
        const record: ImportRecord = {importId, caseId: id, fileName: draft.fileName, size: draft.size, digest: draft.fileDigest, mappingJson: mappingJson(draft.mapping),
          mappingDigest: draft.mappingDigest, mappingVersion, parserSchemaVersion: draft.parserSchemaVersion,
          identitySchemaVersion: draft.mapping.identitySchemaVersion, occurrenceCount: draft.occurrences.length, quarantineCount: draft.quarantine.length,
          revision, importedAt: now, assetContexts: draft.assetContexts}
        // Only the interpretations in effect describe the case: a superseded mapping's asset context is history, not identity.
        const contexts = [...new Set(effectiveImports([...prior, record]).flatMap(i => i.assetContexts ?? []))]
        await put('cases', {caseId: id, name: existing?.name ?? caseName!.trim(), assetContexts: contexts, revision, importCount: (existing?.importCount ?? 0) + 1,
          createdAt: existing?.createdAt ?? now, updatedAt: now, schemaVersion: 1} satisfies CaseRecord)
        if (!hasSource) {
          await put('sources', {caseId: id, digest: draft.fileDigest, fileName: draft.fileName, size: draft.size, bytes: draft.bytes, receivedAt: now} satisfies SourceRecord)
        }
        await put('imports', record)
        let seq = 0
        const event = (type: EventRecord['type'], refs: string[]): EventRecord =>
          ({seq: seq++, eventId: crypto.randomUUID(), caseId: id, type, expectedRevision, resultingRevision: revision, actorLabel: actor, timestamp: now, refs})
        await put('events', event('SourceReceived', [draft.fileDigest]))
        await put('events', event('ImportConfirmed', [importId, draft.fileDigest, draft.mappingDigest]))
        for (const [i, o] of draft.occurrences.entries()) await put('occurrences', {...o, id: `${importId}:${i}`, caseId: id, importId})
        for (const [i, q] of draft.quarantine.entries()) await put('quarantine', {...q, id: `${importId}:${i}`, caseId: id, importId})
        return {caseId: id, revision, importId, outcome: 'saved' as const, mappingVersion, reinterpreted: mappingVersion > 1}
      })
    },
    listCases: () => transact('readonly', async tx => (await req<CaseRecord[]>(tx.objectStore('cases').getAll())).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))),
    loadCase: caseId => transact('readonly', async tx => {
      const c = await req<CaseRecord | undefined>(tx.objectStore('cases').get(caseId))
      if (!c) return null
      const [imports, occurrences, quarantine, events] = await Promise.all([
        all<ImportRecord>(tx, 'imports', caseId), all<StoredOccurrence>(tx, 'occurrences', caseId),
        all<StoredQuarantine>(tx, 'quarantine', caseId), all<EventRecord>(tx, 'events', caseId)])
      imports.sort((a, b) => a.revision - b.revision || a.importedAt.localeCompare(b.importedAt))
      // Primary-key order is random (UUID prefix), so define the order here: import revision, then position within the import (file order).
      const rev = new Map(imports.map(i => [i.importId, i.revision]))
      const position = (id: string) => Number(id.slice(id.lastIndexOf(':') + 1))
      const inOrder = (a: {importId: string; id: string}, b: {importId: string; id: string}) =>
        (rev.get(a.importId) ?? 0) - (rev.get(b.importId) ?? 0) || position(a.id) - position(b.id)
      occurrences.sort(inOrder)
      quarantine.sort(inOrder)
      events.sort((a, b) => a.resultingRevision - b.resultingRevision || a.seq - b.seq)
      return {case: c, imports, occurrences, quarantine, events}
    }),
    status: async () => {
      try { await open(); return {kind: 'ok' as const} } catch (e) {
        if (e instanceof StorageFailureError && e.kind === 'newer-schema') return {kind: 'newer-schema' as const, found: e.found ?? 0, supported: e.supported ?? DB_VERSION}
        if (e instanceof StorageFailureError) return {kind: 'unavailable' as const, message: e.message}
        throw e
      }
    },
    caseRevision: caseId => transact('readonly', async tx => (await req<CaseRecord | undefined>(tx.objectStore('cases').get(caseId)))?.revision ?? null),
    async readSource(caseId, digest) {
      const bytes = await transact('readonly', async tx => (await req<SourceRecord | undefined>(tx.objectStore('sources').get([caseId, digest])))?.bytes ?? null)
      if (bytes && (await sha256Hex(bytes)) !== digest) throw new Error('The stored source no longer matches its digest.')
      return bytes
    },
    counts: () => transact('readonly', async tx => {
      const out = {} as Record<StoreName, number>
      for (const s of STORES) out[s] = await req(tx.objectStore(s).count())
      return out
    })
  }
}
