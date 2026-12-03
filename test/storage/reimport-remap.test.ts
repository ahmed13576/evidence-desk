import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {IDBFactory} from 'fake-indexeddb'
import {createRepository, RevisionConflictError} from '../../src/storage/repository.ts'
import {effectiveImports, effectiveOccurrences, project} from '../../src/domain/projection.ts'
import {buildDraft} from '../../src/domain/intake.ts'
import {emptyMapping} from '../../src/domain/mapping.ts'
import type {Mapping} from '../../src/domain/types.ts'

const wbt = new Uint8Array(readFileSync(new URL('../../data/pudar-wbt-s6.csv', import.meta.url)))
const wbtMapping = (value: string): Mapping => ({...emptyMapping(), columns: {assetContext: 'Tank', pointLabel: 'Grid_Position', measurementDate: 'Measurement_Date',
  value, unit: null, sourceRecordId: 'Reading_ID'}, measurementType: 'UT thickness', sourceSystem: 'Pudar 2025 Appendix A', dateFormat: 'YYYY-MM-DD', valueUnit: 'mm'})
const small: Mapping = {...emptyMapping(), columns: {assetContext: null, pointLabel: 'p', measurementDate: 'd', value: 'v', unit: null, sourceRecordId: null},
  enteredAssetContext: 'Synthetic panel set', measurementType: 'UT thickness', dateFormat: 'YYYY-MM-DD', valueUnit: 'mm'}
const enc = (s: string) => new TextEncoder().encode(s)
const idbOf = () => new IDBFactory() as unknown as IDBFactory
const total = async (r: {counts(): Promise<Record<string, number>>}) => Object.values(await r.counts()).reduce((a, b) => a + b, 0)

test('exact reimport (same bytes, same mapping in effect) adds nothing and says where it is already', async () => {
  const repo = createRepository(idbOf())
  const draft = await buildDraft(wbt, 'pudar-wbt-s6.csv', wbtMapping('Measured_Thickness_mm'))
  const first = await repo.commitImport(null, 0, draft, 'AR', 'WBT')
  assert.equal(first.outcome, 'saved')
  const before = await repo.counts()
  const again = await repo.commitImport(first.caseId, 1, await buildDraft(wbt, 'renamed.csv', wbtMapping('Measured_Thickness_mm')), 'AR')
  assert.equal(again.outcome, 'already-imported')
  assert.equal(again.revision, 1)
  assert.equal(again.existing?.importNumber, 1)
  assert.ok(again.existing?.importedAt)
  assert.deepEqual(await repo.counts(), before)
  const loaded = await repo.loadCase(first.caseId)
  assert.equal(loaded?.case.revision, 1)
  assert.equal(loaded?.case.importCount, 1)
  assert.equal(loaded?.events.length, 2)
})

test('different bytes are a new import, even with the same mapping', async () => {
  const repo = createRepository(idbOf())
  const a = await repo.commitImport(null, 0, await buildDraft(enc('p,d,v\nA,2026-03-15,5\n'), 'a.csv', small), 'AR', 'Case')
  const b = await repo.commitImport(a.caseId, 1, await buildDraft(enc('p,d,v\nA,2026-03-16,5\n'), 'b.csv', small), 'AR')
  assert.equal(b.outcome, 'saved')
  assert.equal(b.revision, 2)
  assert.equal(b.reinterpreted, false)
})

test('re-mapping the value column keeps 420 observations, adds no conflict, and the superseded rows stay stored', async () => {
  const repo = createRepository(idbOf())
  const first = await repo.commitImport(null, 0, await buildDraft(wbt, 'w.csv', wbtMapping('Measured_Thickness_mm')), 'AR', 'WBT')
  const re = await repo.commitImport(first.caseId, 1, await buildDraft(wbt, 'w.csv', wbtMapping('Original_Scantling_mm')), 'AR')
  assert.equal(re.outcome, 'saved')
  assert.equal(re.reinterpreted, true)
  assert.equal(re.mappingVersion, 2)
  const loaded = await repo.loadCase(first.caseId)
  assert.ok(loaded)
  assert.equal(loaded.occurrences.length, 840, 'both interpretations stay stored')
  const eff = effectiveOccurrences(loaded.imports, loaded.occurrences)
  assert.equal(eff.length, 420)
  const view = project(eff)
  assert.equal(view.observationCount, 420)
  assert.equal(view.conflictCount, 0)
  assert.ok(view.points.every(p => p.observations.every(o => o.candidates.length === 1 && o.candidates[0].occurrences.length === 1)))
  assert.deepEqual([...effectiveImports(loaded.imports)].map(i => i.mappingVersion), [2])
  assert.equal((await repo.counts()).sources, 1)
})

test('returning to an earlier mapping is a new reinterpretation, never "already imported"', async () => {
  const repo = createRepository(idbOf())
  const m1 = wbtMapping('Measured_Thickness_mm')
  const first = await repo.commitImport(null, 0, await buildDraft(wbt, 'w.csv', m1), 'AR', 'WBT')
  await repo.commitImport(first.caseId, 1, await buildDraft(wbt, 'w.csv', wbtMapping('Original_Scantling_mm')), 'AR')
  const back = await repo.commitImport(first.caseId, 2, await buildDraft(wbt, 'w.csv', m1), 'AR')
  assert.equal(back.outcome, 'saved')
  assert.equal(back.mappingVersion, 3)
  assert.equal(back.reinterpreted, true)
  const loaded = await repo.loadCase(first.caseId)
  assert.ok(loaded)
  const eff = effectiveOccurrences(loaded.imports, loaded.occurrences)
  assert.equal(eff.length, 420)
  assert.ok(eff.every(o => o.importId === back.importId))
  assert.equal(project(eff).conflictCount, 0)
  // and now the mapping in effect is the earlier one again: an exact reimport of it is "already imported"
  const same = await repo.commitImport(first.caseId, 3, await buildDraft(wbt, 'w.csv', m1), 'AR')
  assert.equal(same.outcome, 'already-imported')
  assert.equal(same.existing?.importNumber, 3)
})

test('a stale save names the points the other tab changed that the draft also contains', async () => {
  const idb = idbOf()
  const a = createRepository(idb)
  const b = createRepository(idb)
  const base = await a.commitImport(null, 0, await buildDraft(enc('p,d,v\nA1,2026-03-15,5\nA5,2026-03-15,6\nB2,2026-03-15,7\n'), 'base.csv', small), 'AR', 'Case')
  await a.commitImport(base.caseId, 1, await buildDraft(enc('p,d,v\nA1,2026-03-16,5\nA5,2026-03-16,6\n'), 'a.csv', small), 'AR')
  const before = await b.counts()
  await assert.rejects(async () => b.commitImport(base.caseId, 1, await buildDraft(enc('p,d,v\nA5,2026-03-17,6\n'), 'b.csv', small), 'AR'),
    (e: unknown) => e instanceof RevisionConflictError && e.expected === 1 && e.actual === 2 && e.sharedPoints.join() === 'A5' && e.otherChangedPoints === 2)
  await assert.rejects(async () => b.commitImport(base.caseId, 1, await buildDraft(enc('p,d,v\nB2,2026-03-17,7\n'), 'c.csv', small), 'AR'),
    (e: unknown) => e instanceof RevisionConflictError && e.sharedPoints.length === 0 && e.otherChangedPoints === 2)
  assert.deepEqual(await b.counts(), before)
})

test('caseRevision reads the committed revision and nothing else', async () => {
  const repo = createRepository(idbOf())
  const a = await repo.commitImport(null, 0, await buildDraft(enc('p,d,v\nA,2026-03-15,5\n'), 'a.csv', small), 'AR', 'Case')
  const before = await total(repo)
  assert.equal(await repo.caseRevision(a.caseId), 1)
  assert.equal(await repo.caseRevision('missing'), null)
  assert.equal(await total(repo), before)
})
