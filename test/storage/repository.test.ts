import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {IDBFactory} from 'fake-indexeddb'
import {createRepository, RevisionConflictError, StorageFailureError} from '../../src/storage/repository.ts'
import {buildDraft} from '../../src/domain/intake.ts'
import {emptyMapping} from '../../src/domain/mapping.ts'
import {sha256Hex} from '../../src/domain/keys.ts'
import type {Mapping} from '../../src/domain/types.ts'

const wbt = new Uint8Array(readFileSync(new URL('../../data/pudar-wbt-s6.csv', import.meta.url)))
const wbtMapping: Mapping = {...emptyMapping(), columns: {assetContext: 'Tank', pointLabel: 'Grid_Position', measurementDate: 'Measurement_Date',
  value: 'Measured_Thickness_mm', unit: null, sourceRecordId: 'Reading_ID'}, measurementType: 'UT thickness',
  sourceSystem: 'Pudar 2025 Appendix A', dateFormat: 'YYYY-MM-DD', valueUnit: 'mm'}
const small: Mapping = {...emptyMapping(), columns: {assetContext: null, pointLabel: 'p', measurementDate: 'd', value: 'v', unit: null, sourceRecordId: null},
  enteredAssetContext: 'Synthetic panel set', measurementType: 'UT thickness', dateFormat: 'YYYY-MM-DD', valueUnit: 'mm'}
const enc = (s: string) => new TextEncoder().encode(s)
const idbOf = () => new IDBFactory() as unknown as IDBFactory

test('source bytes and SHA-256 read back byte-identical through a fresh repository instance', async () => {
  const idb = idbOf()
  const draft = await buildDraft(wbt, 'pudar-wbt-s6.csv', wbtMapping)
  const saved = await createRepository(idb).commitImport(null, 0, draft, 'A. Reviewer', 'WBT-S6 sample')
  assert.equal(saved.revision, 1)
  const fresh = createRepository(idb)
  const bytes = await fresh.readSource(saved.caseId, draft.fileDigest)
  assert.ok(bytes)
  assert.deepEqual(bytes, wbt)
  assert.equal(await sha256Hex(bytes), draft.fileDigest)
  const loaded = await fresh.loadCase(saved.caseId)
  assert.ok(loaded)
  assert.equal(loaded.case.revision, 1)
  assert.equal(loaded.occurrences.length, 420)
  assert.equal(loaded.imports.length, 1)
  assert.equal(loaded.imports[0].mappingVersion, 1)
  assert.deepEqual(loaded.events.map(e => e.type), ['SourceReceived', 'ImportConfirmed'])
  assert.ok(loaded.events.every(e => e.expectedRevision === 0 && e.resultingRevision === 1 && e.actorLabel === 'A. Reviewer'))
  assert.equal((await fresh.listCases())[0].name, 'WBT-S6 sample')
})

test('a draft with three quarantine entries round-trips with reasons and lines intact', async () => {
  const idb = idbOf()
  const draft = await buildDraft(enc('p,d,v\nA,2026-03-15,7.6\nB,,7.4\nC,2026-03-16,abc\nD,15/03/2026,7.2\n'), 'q.csv', small)
  assert.equal(draft.quarantine.length, 3)
  const saved = await createRepository(idb).commitImport(null, 0, draft, 'AR', 'Quarantine case')
  const loaded = await createRepository(idb).loadCase(saved.caseId)
  assert.ok(loaded)
  assert.deepEqual(loaded.quarantine.map(q => [q.line, q.reason]), draft.quarantine.map(q => [q.line, q.reason]))
  assert.deepEqual(loaded.quarantine.map(q => q.rawFields), draft.quarantine.map(q => q.rawFields))
  assert.equal(loaded.occurrences.length, 1)
})

test('a stale expected revision from a second instance aborts with nothing written', async () => {
  const idb = idbOf()
  const a = createRepository(idb)
  const b = createRepository(idb)
  const first = await a.commitImport(null, 0, await buildDraft(enc('p,d,v\nA,2026-03-15,5\n'), 'one.csv', small), 'AR', 'Case')
  await a.commitImport(first.caseId, 1, await buildDraft(enc('p,d,v\nB,2026-03-16,6\n'), 'two.csv', small), 'AR')
  const before = await b.counts()
  await assert.rejects(
    async () => b.commitImport(first.caseId, 1, await buildDraft(enc('p,d,v\nC,2026-03-17,7\n'), 'three.csv', small), 'AR'),
    (e: unknown) => e instanceof RevisionConflictError && e.expected === 1 && e.actual === 2)
  assert.deepEqual(await b.counts(), before)
  assert.equal((await b.loadCase(first.caseId))?.case.revision, 2)
})

test('creating a case needs revision 0 and a name; an unknown case is refused', async () => {
  const repo = createRepository(idbOf())
  const d = await buildDraft(enc('p,d,v\nA,2026-03-15,5\n'), 'one.csv', small)
  await assert.rejects(() => repo.commitImport(null, 3, d, 'AR', 'Case'), RevisionConflictError)
  await assert.rejects(() => repo.commitImport(null, 0, d, 'AR', ' '), /case name/i)
  await assert.rejects(() => repo.commitImport(null, 0, d, ' ', 'Case'), /entered label/i)
  await assert.rejects(() => repo.commitImport('missing', 1, d, 'AR'), /not found/i)
  assert.deepEqual(Object.values(await repo.counts()).reduce((a, b) => a + b, 0), 0)
})

test('a thrown error after some writes leaves every store unchanged', async () => {
  const idb = idbOf()
  const draft = await buildDraft(wbt, 'f.csv', wbtMapping)
  const failing = createRepository(idb, {beforeWrite: (_store, n) => { if (n === 150) throw new Error('disk gone') }})
  await assert.rejects(() => failing.commitImport(null, 0, draft, 'AR', 'Case'), /disk gone/)
  assert.deepEqual(Object.values(await failing.counts()).reduce((a, b) => a + b, 0), 0)
  assert.deepEqual(await failing.listCases(), [])
})

test('a quota error mid-write is reported as a storage failure and persists nothing', async () => {
  const idb = idbOf()
  const draft = await buildDraft(wbt, 'f.csv', wbtMapping)
  const full = createRepository(idb, {beforeWrite: (_s, n) => { if (n === 10) throw new DOMException('quota', 'QuotaExceededError') }})
  await assert.rejects(() => full.commitImport(null, 0, draft, 'AR', 'Case'), (e: unknown) => e instanceof StorageFailureError && e.kind === 'quota')
  assert.deepEqual((await full.counts()).cases, 0)
})

test('a draft with file or mapping errors cannot be committed', async () => {
  const repo = createRepository(idbOf())
  const bad = await buildDraft(enc('x,d,v\nA,2026-03-15,5\n'), 'f.csv', small)
  await assert.rejects(() => repo.commitImport(null, 0, bad, 'AR', 'Case'), /cannot be saved/i)
})

test('a second import of the same bytes with another mapping keeps one source and numbers mapping versions', async () => {
  const idb = idbOf()
  const repo = createRepository(idb)
  const csv = enc('p,d,v\nA,2026-03-15,5\n')
  const first = await repo.commitImport(null, 0, await buildDraft(csv, 'f.csv', small), 'AR', 'Case')
  await repo.commitImport(first.caseId, 1, await buildDraft(csv, 'f.csv', {...small, enteredAssetContext: 'Other set'}), 'AR')
  const loaded = await repo.loadCase(first.caseId)
  assert.ok(loaded)
  assert.deepEqual(loaded.imports.map(i => i.mappingVersion).sort(), [1, 2])
  assert.equal((await repo.counts()).sources, 1)
  assert.equal(loaded.case.importCount, 2)
})

test('an unavailable IndexedDB is a StorageFailureError, never a silent success', async () => {
  const repo = createRepository(undefined)
  await assert.rejects(() => repo.listCases(), (e: unknown) => e instanceof StorageFailureError && e.kind === 'unavailable')
})

test('events come back in commit order whatever their random IDs are (regression: UUID key order made this intermittent)', async () => {
  for (let i = 0; i < 40; i++) {
    const idb = idbOf()
    const draft = await buildDraft(enc('p,d,v\nA,2026-03-15,7.6\n'), 'order.csv', small)
    const saved = await createRepository(idb).commitImport(null, 0, draft, 'AR', 'Order case')
    const loaded = await createRepository(idb).loadCase(saved.caseId)
    assert.ok(loaded)
    assert.deepEqual(loaded.events.map(e => e.type), ['SourceReceived', 'ImportConfirmed'], 'run ' + i)
  }
})

test('review M1: after a re-map to another asset context the case lists only the contexts of the interpretations in effect', async () => {
  const idb = idbOf()
  const bytes = enc('p,d,v\nA,2026-03-15,7.6\n')
  const repo = createRepository(idb)
  const first = await repo.commitImport(null, 0, await buildDraft(bytes, 'r.csv', {...small, enteredAssetContext: 'Tank A'}), 'AR', 'Context case')
  assert.deepEqual((await repo.loadCase(first.caseId))?.case.assetContexts, ['Tank A'])
  await repo.commitImport(first.caseId, first.revision, await buildDraft(bytes, 'r.csv', {...small, enteredAssetContext: 'Tank B'}), 'AR')
  const loaded = await repo.loadCase(first.caseId)
  assert.deepEqual(loaded?.case.assetContexts, ['Tank B'], 'Tank A belonged to the superseded interpretation')
  const other = await repo.commitImport(first.caseId, 2, await buildDraft(enc('p,d,v\nB,2026-03-16,7.5\n'), 'o.csv', {...small, enteredAssetContext: 'Tank C'}), 'AR')
  assert.deepEqual((await repo.loadCase(first.caseId))?.case.assetContexts?.slice().sort(), ['Tank B', 'Tank C'], 'a different source adds its own context')
  assert.equal(other.revision, 3)
})

test('review m3: commitImport recomputes the source and mapping digests and refuses a draft whose digests do not match its content', async () => {
  const idb = idbOf()
  const draft = await buildDraft(enc('p,d,v\nA,2026-03-15,7.6\n'), 'r.csv', small)
  await assert.rejects(() => createRepository(idb).commitImport(null, 0, {...draft, fileDigest: 'f'.repeat(64)}, 'AR', 'X'), /digest/i)
  await assert.rejects(() => createRepository(idb).commitImport(null, 0, {...draft, mappingDigest: 'e'.repeat(64)}, 'AR', 'X'), /digest/i)
  assert.equal((await createRepository(idb).listCases()).length, 0, 'nothing was written')
})

test('recheck MN-2: an import record saved before assetContexts existed does not put undefined into the case contexts', async () => {
  const idb = idbOf()
  const repo = createRepository(idb)
  const first = await repo.commitImport(null, 0, await buildDraft(enc('p,d,v\nA,2026-03-15,7.6\n'), 'r.csv', small), 'AR', 'Legacy case')
  await new Promise<void>((resolve, reject) => {
    const open = idb.open('evidence-desk')
    open.onerror = () => reject(open.error)
    open.onsuccess = () => {
      const db = open.result
      const tx = db.transaction('imports', 'readwrite')
      const store = tx.objectStore('imports')
      store.getAll().onsuccess = e => {
        for (const rec of (e.target as IDBRequest<Record<string, unknown>[]>).result) { delete rec.assetContexts; store.put(rec) }
      }
      tx.oncomplete = () => { db.close(); resolve() }
      tx.onerror = () => reject(tx.error)
    }
  })
  await repo.commitImport(first.caseId, first.revision, await buildDraft(enc('p,d,v\nB,2026-03-16,7.5\n'), 'o.csv', {...small, enteredAssetContext: 'Tank C'}), 'AR')
  const contexts = (await repo.loadCase(first.caseId))?.case.assetContexts
  assert.deepEqual(contexts, ['Tank C'], 'the legacy import contributes no context; no undefined')
})
