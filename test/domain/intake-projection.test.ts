import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {buildDraft, readHeaders} from '../../src/domain/intake.ts'
import {project} from '../../src/domain/projection.ts'
import {emptyMapping} from '../../src/domain/mapping.ts'
import type {Mapping} from '../../src/domain/types.ts'

const enc = (s: string) => new TextEncoder().encode(s)
const wbt = new Uint8Array(readFileSync(new URL('../../data/pudar-wbt-s6.csv', import.meta.url)))
const wbtMapping: Mapping = {...emptyMapping(), columns: {assetContext: 'Tank', pointLabel: 'Grid_Position', measurementDate: 'Measurement_Date',
  value: 'Measured_Thickness_mm', unit: null, sourceRecordId: 'Reading_ID'}, measurementType: 'UT thickness',
  sourceSystem: 'Pudar 2025 Appendix A', dateFormat: 'YYYY-MM-DD', valueUnit: 'mm'}
const simple = (over: Partial<Mapping> = {}): Mapping => ({...emptyMapping(), columns: {assetContext: null, pointLabel: 'p', measurementDate: 'd',
  value: 'v', unit: null, sourceRecordId: null}, enteredAssetContext: 'Synthetic panel set', measurementType: 'UT thickness',
  dateFormat: 'YYYY-MM-DD', valueUnit: 'mm', ...over})

test('readHeaders lists headers and the data row count', () => {
  const h = readHeaders(wbt)
  assert.ok(h.ok)
  assert.deepEqual(h.headers, ['Reading_ID', 'Tank', 'Grid_Position', 'Original_Scantling_mm', 'Measured_Thickness_mm', 'Measurement_Date'])
  assert.equal(h.rowCount, 420)
})

test('WBT-S6 builds a draft with 420 occurrences, no quarantine, digests', async () => {
  const d = await buildDraft(wbt, 'pudar-wbt-s6.csv', wbtMapping)
  assert.deepEqual(d.fileErrors, [])
  assert.equal(d.occurrences.length, 420)
  assert.equal(d.quarantine.length, 0)
  assert.equal(d.fileDigest, '8c26e56b4063bf97f760e6b334e828687197d7be51450672e57bb23d4ae387d4')
  assert.equal(d.preview.length, 10)
  assert.deepEqual([d.preview[0].canonicalDate, d.preview[0].normalizedMm, d.preview[0].line], ['2022-05-14', '19.67', 2])
  assert.deepEqual(d.assetContexts, ['WBT-S6'])
})

test('WBT-S6 projects to 420 observations, 40 points, A5 with 10, no conflicts', async () => {
  const p = project((await buildDraft(wbt, 'f.csv', wbtMapping)).occurrences)
  assert.equal(p.observationCount, 420)
  assert.equal(p.pointCount, 40)
  assert.equal(p.conflictCount, 0)
  assert.equal(p.points.find(x => x.pointLabel === 'A5')?.observations.length, 10)
})

test('invalid rows are quarantined with reason and physical start line, excluded from counts', async () => {
  const csv = 'p,d,v\nA,2026-03-15,7.6\nB,,7.4\nC,2026-03-16,abc\nD,15/03/2026,7.2\nE,2026-03-17,-1\nF,2026-03-18\n,2026-03-19,5\nG,2026-03-20,6.0\n'
  const d = await buildDraft(enc(csv), 'f.csv', simple())
  assert.deepEqual(d.quarantine.map(q => q.line), [3, 4, 5, 6, 7, 8])
  assert.match(d.quarantine[0].reason, /date/i)
  assert.match(d.quarantine[1].reason, /valid thickness/)
  assert.match(d.quarantine[2].reason, /date format/i)
  assert.match(d.quarantine[4].reason, /fields/)
  assert.deepEqual(d.occurrences.map(o => o.physicalStartLine), [2, 9])
})

test('a fixed unit applies to every row; a unit column is read per row', async () => {
  const d = await buildDraft(enc('p,d,v,u\nA,2026-03-15,0.7874,in\nB,2026-03-15,20.00,mm\nC,2026-03-15,5,\nD,2026-03-15,5,cm\n'), 'f.csv',
    simple({columns: {assetContext: null, pointLabel: 'p', measurementDate: 'd', value: 'v', unit: 'u', sourceRecordId: null}, valueUnit: 'column'}))
  assert.deepEqual(d.occurrences.map(o => o.normalizedMm), ['20.00', '20.00'])
  assert.deepEqual(d.quarantine.map(q => q.line), [4, 5])
  assert.match(d.quarantine[0].reason, /unit/)
  assert.match(d.quarantine[1].reason, /unsupported unit/)
})

test('duplicate source record IDs within one file quarantine both rows', async () => {
  const m = simple({columns: {assetContext: null, pointLabel: 'p', measurementDate: 'd', value: 'v', unit: null, sourceRecordId: 'id'}, sourceSystem: 'S'})
  const d = await buildDraft(enc('id,p,d,v\n7,A,2026-03-15,5\n7,B,2026-03-16,6\n8,C,2026-03-17,7\n'), 'f.csv', m)
  assert.deepEqual(d.quarantine.map(q => q.line), [2, 3])
  assert.match(d.quarantine[0].reason, /duplicate source record ID/)
  assert.equal(d.occurrences.length, 1)
})

test('mixed date formats under one confirmed format are quarantined', async () => {
  const d = await buildDraft(enc('p,d,v\nA,15/03/2026,5\nB,2026-03-15,6\n'), 'f.csv', simple({dateFormat: 'DD/MM/YYYY'}))
  assert.equal(d.occurrences.length, 1)
  assert.equal(d.quarantine[0].line, 3)
})

test('the same date in two formats gives the same observationKey', async () => {
  const a = await buildDraft(enc('p,d,v\nA,2026-03-15,5\n'), 'a.csv', simple())
  const b = await buildDraft(enc('p,d,v\nA,15/03/2026,5\n'), 'b.csv', simple({dateFormat: 'DD/MM/YYYY'}))
  assert.equal(a.occurrences[0].observationKey, b.occurrences[0].observationKey)
})

test('a changed value leaves every key unchanged', async () => {
  const a = await buildDraft(enc('p,d,v\nA,2026-03-15,5\n'), 'a.csv', simple())
  const b = await buildDraft(enc('p,d,v\nA,2026-03-15,6\n'), 'b.csv', simple())
  assert.equal(a.occurrences[0].observationKey, b.occurrences[0].observationKey)
  assert.equal(a.occurrences[0].pointKey, b.occurrences[0].pointKey)
})

test('a file with no asset column is blocked until an asset context is entered', async () => {
  const d = await buildDraft(enc('p,d,v\nA,2026-03-15,5\n'), 'f.csv', simple({enteredAssetContext: null}))
  assert.ok(d.mappingErrors.some(e => /asset context/i.test(e.message)))
  assert.equal(d.occurrences.length, 0)
})

test('invalid UTF-8, missing columns and duplicate headers are file-level errors', async () => {
  const bad = await buildDraft(new Uint8Array([0x70, 0x2c, 0xff, 0x0a]), 'f.csv', simple())
  assert.ok(bad.fileErrors[0].includes('UTF-8'))
  const dup = await buildDraft(enc('p,p,d,v\nA,B,2026-03-15,5\n'), 'f.csv', simple())
  assert.ok(dup.fileErrors.some(e => /duplicate column name/i.test(e)))
  const miss = await buildDraft(enc('x,d,v\nA,2026-03-15,5\n'), 'f.csv', simple())
  assert.ok(miss.mappingErrors.some(e => /"p"/.test(e.message)))
})

test('imported strings stay strings', async () => {
  const d = await buildDraft(enc('p,d,v\n<img src=x onerror=alert(1)>,2026-03-15,5\n"=HYPERLINK(""x"")",2026-03-16,6\n'), 'f.csv', simple())
  assert.equal(d.occurrences[0].pointLabel, '<img src=x onerror=alert(1)>')
  assert.equal(d.occurrences[1].pointLabel, '=HYPERLINK("x")')
})

test('projection: same value twice is one candidate with two occurrences; different values are a conflict', async () => {
  const same = project((await buildDraft(enc('p,d,v\nA,2026-03-15,5\nA,2026-03-15,5.0\n'), 'f.csv', simple())).occurrences)
  assert.equal(same.conflictCount, 0)
  assert.equal(same.points[0].observations[0].candidates.length, 1)
  assert.equal(same.points[0].observations[0].candidates[0].occurrences.length, 2)
  const diff = project((await buildDraft(enc('p,d,v\nA,2026-03-15,7.6\nA,2026-03-15,7.4\n'), 'f.csv', simple())).occurrences)
  assert.equal(diff.conflictCount, 1)
  assert.equal(diff.observationCount, 1)
})

test('projection: same grid label under two asset contexts stays two points', async () => {
  const m = simple({columns: {assetContext: 'a', pointLabel: 'p', measurementDate: 'd', value: 'v', unit: null, sourceRecordId: null}, enteredAssetContext: null})
  const p = project((await buildDraft(enc('a,p,d,v\nSYN-T1,A1,2026-03-15,5\nSYN-T2,A1,2026-03-15,6\n'), 'f.csv', m)).occurrences)
  assert.equal(p.pointCount, 2)
  assert.equal(p.conflictCount, 0)
})
