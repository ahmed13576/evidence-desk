import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {IDBFactory} from 'fake-indexeddb'
import {createRepository, StorageFailureError} from '../../src/storage/repository.ts'
import {readFaults} from '../../src/storage/faults.ts'
import {buildDraft} from '../../src/domain/intake.ts'
import {emptyMapping} from '../../src/domain/mapping.ts'
import type {Mapping} from '../../src/domain/types.ts'

const wbt = new Uint8Array(readFileSync(new URL('../../data/pudar-wbt-s6.csv', import.meta.url)))
const mapping: Mapping = {...emptyMapping(), columns: {assetContext: 'Tank', pointLabel: 'Grid_Position', measurementDate: 'Measurement_Date',
  value: 'Measured_Thickness_mm', unit: null, sourceRecordId: 'Reading_ID'}, measurementType: 'UT thickness', sourceSystem: 'Pudar 2025 Appendix A',
  dateFormat: 'YYYY-MM-DD', valueUnit: 'mm'}
const small: Mapping = {...emptyMapping(), columns: {assetContext: null, pointLabel: 'p', measurementDate: 'd', value: 'v', unit: null, sourceRecordId: null},
  enteredAssetContext: 'Synthetic panel set', measurementType: 'UT thickness', dateFormat: 'YYYY-MM-DD', valueUnit: 'mm'}
const enc = (s: string) => new TextEncoder().encode(s)
const idbOf = () => new IDBFactory() as unknown as IDBFactory
const slot = globalThis as unknown as {__EVIDENCE_DESK_FAULTS__?: unknown}
const withFault = async (fault: unknown, body: () => Promise<void>) => {
  slot.__EVIDENCE_DESK_FAULTS__ = fault
  try { await body() } finally { delete slot.__EVIDENCE_DESK_FAULTS__ }
}
const sum = async (r: {counts(): Promise<Record<string, number>>}) => Object.values(await r.counts()).reduce((a, b) => a + b, 0)

test('readFaults accepts only the documented shapes', () => {
  assert.equal(readFaults(), null)
  slot.__EVIDENCE_DESK_FAULTS__ = {mode: 'quota', afterWrites: 3}
  assert.deepEqual(readFaults(), {mode: 'quota', afterWrites: 3})
  slot.__EVIDENCE_DESK_FAULTS__ = {mode: 'rm -rf', afterWrites: 3}
  assert.equal(readFaults(), null)
  slot.__EVIDENCE_DESK_FAULTS__ = {mode: 'quota', afterWrites: -1}
  assert.equal(readFaults(), null)
  slot.__EVIDENCE_DESK_FAULTS__ = 'quota'
  assert.equal(readFaults(), null)
  delete slot.__EVIDENCE_DESK_FAULTS__
})

test('quota fault: nothing persists, the error is "storage full", and the same draft saves once the fault is cleared', async () => {
  const idb = idbOf()
  const repo = createRepository(idb)
  const first = await repo.commitImport(null, 0, await buildDraft(enc('p,d,v\nA,2026-03-15,5\n'), 'a.csv', small), 'AR', 'Case')
  const before = await repo.counts()
  const draft = await buildDraft(wbt, 'w.csv', mapping)
  await withFault({mode: 'quota', afterWrites: 40}, async () => {
    await assert.rejects(() => repo.commitImport(first.caseId, 1, draft, 'AR'), (e: unknown) => e instanceof StorageFailureError && e.kind === 'quota')
  })
  assert.deepEqual(await createRepository(idb).counts(), before)
  assert.equal((await createRepository(idb).loadCase(first.caseId))?.case.revision, 1)
  const ok = await repo.commitImport(first.caseId, 1, draft, 'AR')
  assert.equal(ok.revision, 2)
  assert.equal((await repo.counts()).occurrences, 421)
})

test('abort-after-writes fault: an aborted commit leaves revision, counts and sources unchanged', async () => {
  const idb = idbOf()
  const repo = createRepository(idb)
  const draft = await buildDraft(wbt, 'w.csv', mapping)
  for (const after of [0, 1, 4, 200]) {
    await withFault({mode: 'abort-after-writes', afterWrites: after}, async () => {
      await assert.rejects(() => repo.commitImport(null, 0, draft, 'AR', 'Case'), (e: unknown) => e instanceof StorageFailureError && e.kind === 'aborted')
    })
    assert.equal(await sum(repo), 0, `after ${after} writes`)
  }
})

test('open-fails fault: storage is unavailable and the status says so; clearing it recovers', async () => {
  const repo = createRepository(idbOf())
  await withFault({mode: 'open-fails'}, async () => {
    await assert.rejects(() => repo.listCases(), (e: unknown) => e instanceof StorageFailureError && e.kind === 'unavailable')
    const s = await repo.status()
    assert.equal(s.kind, 'unavailable')
  })
  assert.deepEqual(await repo.status(), {kind: 'ok'})
  assert.deepEqual(await repo.listCases(), [])
})

test('a database newer than the app opens nothing and writes nothing, and names both versions', async () => {
  const idb = idbOf()
  await new Promise<void>((resolve, reject) => {
    const r = idb.open('evidence-desk', 7)
    r.onupgradeneeded = () => r.result.createObjectStore('future')
    r.onsuccess = () => { r.result.close(); resolve() }
    r.onerror = () => reject(r.error)
  })
  const repo = createRepository(idb)
  assert.deepEqual(await repo.status(), {kind: 'newer-schema', found: 7, supported: 1})
  await assert.rejects(() => repo.listCases(), (e: unknown) => e instanceof StorageFailureError && e.kind === 'newer-schema')
  const draft = await buildDraft(enc('p,d,v\nA,2026-03-15,5\n'), 'a.csv', small)
  await assert.rejects(() => repo.commitImport(null, 0, draft, 'AR', 'Case'), (e: unknown) => e instanceof StorageFailureError && e.kind === 'newer-schema')
  const names = await new Promise<string[]>((resolve, reject) => {
    const r = idb.open('evidence-desk')
    r.onsuccess = () => { const n = [...r.result.objectStoreNames]; const v = r.result.version; r.result.close(); resolve([String(v), ...n]) }
    r.onerror = () => reject(r.error)
  })
  assert.deepEqual(names, ['7', 'future'], 'no store was created, no version change')
})
