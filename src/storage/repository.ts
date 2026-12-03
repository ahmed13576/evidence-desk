import {DB_NAME, DB_VERSION, STORES, upgrade} from './schema.ts'
import type {CaseRecord, EventRecord, ImportRecord, SourceRecord, StoreName} from './schema.ts'
import {mappingJson} from '../domain/mapping.ts'
import type {Draft, Occurrence, QuarantineEntry} from '../domain/types.ts'

export class RevisionConflictError extends Error {
  expected: number
  actual: number
  constructor(expected: number, actual: number) {
    super(`Case changed since you opened it (rev ${expected} → ${actual}).`)
    this.name = 'RevisionConflictError'
    this.expected = expected
    this.actual = actual
  }
}

export class StorageFailureError extends Error {
  kind: 'quota' | 'unavailable' | 'aborted'
  constructor(kind: 'quota' | 'unavailable' | 'aborted', message: string) {
    super(message)
    this.name = 'StorageFailureError'
    this.kind = kind
  }
}

export interface CommitResult {caseId: string; revision: number; importId: string}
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
}

const req = <T>(r: IDBRequest<T>) => new Promise<T>((resolve, reject) => { r.onsuccess = () => resolve(r.result); r.onerror = () => reject(r.error) })

function asFailure(e: unknown): unknown {
  if (e instanceof DOMException && e.name === 'QuotaExceededError') return new StorageFailureError('quota', 'Not saved — storage is full.')
  return e
}

export function createRepository(idb: IDBFactory | undefined, options: RepositoryOptions = {}): Repository {
  let opened: Promise<IDBDatabase> | null = null
  const open = () => {
    if (!idb) return Promise.reject(new StorageFailureError('unavailable', 'This browser does not provide local storage for the desk.'))
    opened ??= new Promise<IDBDatabase>((resolve, reject) => {
      const r = idb.open(options.dbName ?? DB_NAME, DB_VERSION)
      r.onupgradeneeded = () => upgrade(r.result)
      r.onsuccess = () => { r.result.onversionchange = () => r.result.close(); resolve(r.result) }
      r.onerror = () => reject(new StorageFailureError('unavailable', `Local storage could not be opened (${r.error?.name ?? 'unknown error'}).`))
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

  const all = async <T>(tx: IDBTransaction, store: StoreName, caseId: string) => req<T[]>(tx.objectStore(store).index('caseId').getAll(caseId))

  return {
    async commitImport(caseId, expectedRevision, draft, actorLabel, caseName) {
      if (draft.fileErrors.length || draft.mappingErrors.length) throw new Error('This draft cannot be saved: it has errors.')
      const actor = actorLabel.trim()
      if (!actor) throw new Error('Enter a label for who is saving this (an entered label, not an authenticated identity).')
      if (caseId === null && !caseName?.trim()) throw new Error('Enter a case name.')
      let writes = 0
      return transact('readwrite', async tx => {
        const put = (store: StoreName, value: unknown) => { options.beforeWrite?.(store, ++writes); return req(tx.objectStore(store).put(value)) }
        const existing = caseId === null ? undefined : await req<CaseRecord | undefined>(tx.objectStore('cases').get(caseId))
        if (caseId !== null && !existing) throw new Error('Case not found.')
        if (caseId === null && expectedRevision !== 0) throw new RevisionConflictError(expectedRevision, 0)
        const current = existing?.revision ?? 0
        if (current !== expectedRevision) throw new RevisionConflictError(expectedRevision, current)
        const id = existing?.caseId ?? crypto.randomUUID()
        const revision = current + 1
        const now = new Date().toISOString()
        const sameBytes = existing ? (await all<ImportRecord>(tx, 'imports', id)).filter(i => i.digest === draft.fileDigest).length : 0
        const hasSource = existing ? (await req(tx.objectStore('sources').get([id, draft.fileDigest]))) !== undefined : false
        const importId = crypto.randomUUID()
        const contexts = [...new Set([...(existing?.assetContexts ?? []), ...draft.assetContexts])]
        await put('cases', {caseId: id, name: existing?.name ?? caseName!.trim(), assetContexts: contexts, revision, importCount: (existing?.importCount ?? 0) + 1,
          createdAt: existing?.createdAt ?? now, updatedAt: now, schemaVersion: 1} satisfies CaseRecord)
        if (!hasSource) {
          await put('sources', {caseId: id, digest: draft.fileDigest, fileName: draft.fileName, size: draft.size, bytes: draft.bytes, receivedAt: now} satisfies SourceRecord)
        }
        await put('imports', {importId, caseId: id, fileName: draft.fileName, size: draft.size, digest: draft.fileDigest, mappingJson: mappingJson(draft.mapping),
          mappingDigest: draft.mappingDigest, mappingVersion: sameBytes + 1, parserSchemaVersion: draft.parserSchemaVersion,
          identitySchemaVersion: draft.mapping.identitySchemaVersion, occurrenceCount: draft.occurrences.length, quarantineCount: draft.quarantine.length,
          revision, importedAt: now} satisfies ImportRecord)
        let seq = 0
        const event = (type: EventRecord['type'], refs: string[]): EventRecord =>
          ({seq: seq++, eventId: crypto.randomUUID(), caseId: id, type, expectedRevision, resultingRevision: revision, actorLabel: actor, timestamp: now, refs})
        await put('events', event('SourceReceived', [draft.fileDigest]))
        await put('events', event('ImportConfirmed', [importId, draft.fileDigest, draft.mappingDigest]))
        for (const [i, o] of draft.occurrences.entries()) await put('occurrences', {...o, id: `${importId}:${i}`, caseId: id, importId})
        for (const [i, q] of draft.quarantine.entries()) await put('quarantine', {...q, id: `${importId}:${i}`, caseId: id, importId})
        return {caseId: id, revision, importId}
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
    readSource: (caseId, digest) => transact('readonly', async tx => (await req<SourceRecord | undefined>(tx.objectStore('sources').get([caseId, digest])))?.bytes ?? null),
    counts: () => transact('readonly', async tx => {
      const out = {} as Record<StoreName, number>
      for (const s of STORES) out[s] = await req(tx.objectStore(s).count())
      return out
    })
  }
}
