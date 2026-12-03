// Fixture outcomes (plan 01-02). Each fixture states its outcome here; quarantined rows never enter a count.
import test from 'node:test'
import assert from 'node:assert/strict'
import {IDBFactory} from 'fake-indexeddb'
import {buildDraft} from '../../src/domain/intake.ts'
import {project} from '../../src/domain/projection.ts'
import {createRepository} from '../../src/storage/repository.ts'
import {datesAreAmbiguous} from '../../src/domain/dates.ts'
import {draftOf, enc, fixture, mappingFor} from './fixtures.ts'

test('edge-bom-crlf-multiline: BOM, CRLF, embedded newline and doubled quote import; lines are physical start lines', async () => {
  const d = await draftOf('SYNTHETIC-edge-bom-crlf-multiline.csv', mappingFor())
  assert.deepEqual(d.fileErrors, [])
  assert.deepEqual(d.headers, ['panel', 'date', 'value', 'note'])
  assert.equal(d.quarantine.length, 0)
  assert.deepEqual(d.occurrences.map(o => [o.pointLabel, o.physicalStartLine]), [['E1', 2], ['E2', 3], ['E3', 5]])
  assert.equal(d.occurrences[1].rawFields[3], 'first line\r\nsecond line with "quotes"')
})

test('malformed-rows: each bad row is quarantined with its reason and physical start line', async () => {
  const d = await draftOf('SYNTHETIC-malformed-rows.csv', mappingFor({value: 'thickness_mm'}))
  assert.deepEqual(d.mappingErrors, [])
  const got = d.quarantine.map(q => [q.line, q.reason.replace(/\(.*\)/, '()')])
  assert.deepEqual(got, [
    [3, 'wrong number of fields ()'], [4, 'missing date'], [5, 'missing value'], [6, 'not a valid thickness'], [7, 'not a valid thickness'],
    [8, 'not a valid thickness'], [9, 'date does not match the confirmed date format ()'], [10, 'date does not match the confirmed date format ()']])
  assert.deepEqual(d.occurrences.map(o => o.physicalStartLine), [2, 11, 12])
  const p = project(d.occurrences)
  assert.equal(p.observationCount, 3, 'quarantined rows are excluded from every count')
  assert.deepEqual(d.preview.filter(r => r.problem).map(r => r.line), [3, 4, 5, 6, 7, 8, 9, 10], 'every quarantined row is previewed')
})

test('a quarantined row beyond the first ten is still previewed (up to the listing cap)', async () => {
  const rows = Array.from({length: 40}, (_, i) => (i === 30 ? `P${i},,5` : `P${i},2026-03-01,5`))
  const d = await buildDraft(enc(`panel,date,value\n${rows.join('\n')}\n`), 'f.csv', mappingFor())
  assert.deepEqual(d.quarantine.map(q => q.line), [32])
  assert.ok(d.preview.some(r => r.line === 32 && r.problem === 'missing date'))
  assert.equal(d.preview.length, 11)
})

test('units: inch and mm readings of one value are one candidate; unsupported and blank units are quarantined', async () => {
  const d = await draftOf('SYNTHETIC-units.csv', mappingFor({unit: 'unit'}, {valueUnit: 'column'}))
  assert.deepEqual(d.quarantine.map(q => [q.line, q.reason]), [[5, 'unsupported unit "ft"'], [6, 'missing unit']])
  const p = project(d.occurrences)
  assert.equal(p.observationCount, 2)
  const u1 = p.points.find(x => x.pointLabel === 'U1')!.observations[0]
  assert.equal(u1.candidates.length, 1)
  assert.equal(u1.candidates[0].normalizedMm, '20.00')
  assert.equal(u1.candidates[0].occurrences.length, 2)
  const u2 = p.points.find(x => x.pointLabel === 'U2')!.observations[0]
  assert.equal(u2.candidates[0].normalizedMm, '19.99')
  assert.notEqual(u2.candidates[0].normalizedMm, u1.candidates[0].normalizedMm)
})

test('units: a unit cell that contradicts the declared column unit is quarantined as a contradiction', async () => {
  const csv = 'panel,date,value,unit\nA,2026-03-01,7.6,mm\nB,2026-03-01,0.3,in\nC,2026-03-01,7.5,MM\n'
  const d = await buildDraft(enc(csv), 'f.csv', mappingFor({unit: 'unit'}, {valueUnit: 'mm'}))
  assert.deepEqual(d.mappingErrors, [])
  assert.deepEqual(d.quarantine.map(q => [q.line, q.reason]), [[3, 'unit "in" contradicts the declared unit (mm)']])
  assert.deepEqual(d.occurrences.map(o => o.pointLabel), ['A', 'C'])
})

test('dates-dayfirst: day-first dates share keys with ISO; an ISO row in the day-first file is quarantined', async () => {
  const d = await draftOf('SYNTHETIC-dates-dayfirst.csv', mappingFor({}, {dateFormat: 'DD/MM/YYYY'}))
  assert.equal(d.dateAmbiguous, false)
  assert.deepEqual(d.occurrences.map(o => o.observationDate), ['2026-03-15', '2026-03-16'])
  assert.deepEqual(d.quarantine.map(q => q.line), [4])
  const iso = await buildDraft(enc('panel,date,value\nD1,2026-03-15,7.20\n'), 'iso.csv', mappingFor())
  assert.equal(iso.occurrences[0].observationKey, d.occurrences[0].observationKey)
})

test('dates-ambiguous: dates valid as day-first and month-first are flagged until a format is confirmed', async () => {
  const unconfirmed = await draftOf('SYNTHETIC-dates-ambiguous.csv', mappingFor({}, {dateFormat: null}))
  assert.equal(unconfirmed.dateAmbiguous, true)
  assert.ok(unconfirmed.mappingErrors.some(e => e.field === 'dateFormat'), 'Save stays blocked')
  const dayFirst = await draftOf('SYNTHETIC-dates-ambiguous.csv', mappingFor({}, {dateFormat: 'DD/MM/YYYY'}))
  const monthFirst = await draftOf('SYNTHETIC-dates-ambiguous.csv', mappingFor({}, {dateFormat: 'MM/DD/YYYY'}))
  assert.equal(dayFirst.occurrences[0].observationDate, '2026-04-03')
  assert.equal(monthFirst.occurrences[0].observationDate, '2026-03-04')
  assert.notEqual(dayFirst.mappingDigest, monthFirst.mappingDigest, 'a different date format is a different interpretation')
  assert.equal(datesAreAmbiguous(['15/03/2026', '01/02/2026']), false)
  assert.equal(datesAreAmbiguous(['2026-03-15']), false)
  assert.equal(datesAreAmbiguous([]), false)
})

test('identity: asset contexts separate points, A05 and A5 are distinct, duplicate record IDs are quarantined, identical rows are one candidate', async () => {
  const d = await draftOf('SYNTHETIC-identity.csv', mappingFor({assetContext: 'asset', pointLabel: 'point', sourceRecordId: 'record_id'}, {sourceSystem: 'Sheet'}))
  assert.deepEqual(d.mappingErrors, [])
  assert.deepEqual(d.quarantine.map(q => [q.line, q.reason]), [[6, 'duplicate source record ID'], [7, 'duplicate source record ID']])
  const p = project(d.occurrences)
  assert.equal(p.conflictCount, 0)
  assert.deepEqual(p.points.map(x => `${x.assetContext}/${x.pointLabel}`), ['SYN-T1/A1', 'SYN-T1/A05', 'SYN-T1/A5', 'SYN-T1/C1', 'SYN-T2/A1'])
  const c1 = p.points.find(x => x.pointLabel === 'C1')!.observations[0]
  assert.equal(c1.candidates.length, 1)
  assert.deepEqual(c1.candidates[0].occurrences.map(o => o.physicalStartLine), [8, 9])
  const a1 = d.occurrences.filter(o => o.pointLabel === 'A1')
  assert.notEqual(a1[0].pointKey, a1[1].pointKey)
  assert.notEqual(a1[0].anchorKey, a1[1].anchorKey)
})

test('p17-sheet-01: no asset column means the draft is blocked until an asset context is entered', async () => {
  const m = mappingFor({value: 'thickness_mm'}, {enteredAssetContext: null})
  const blocked = await draftOf('SYNTHETIC-p17-sheet-01.csv', m)
  assert.deepEqual(blocked.mappingErrors.map(e => [e.field, e.message]),
    [['assetContext', 'Asset context is required for this file. Enter the asset or batch this register describes.']])
  assert.equal(blocked.occurrences.length, 0)
  const ok = await draftOf('SYNTHETIC-p17-sheet-01.csv', {...m, enteredAssetContext: 'Synthetic panel set'})
  assert.equal(ok.occurrences.length, 4)
})

test('script-like text stays text in the draft', async () => {
  const d = await draftOf('SYNTHETIC-script-like.csv', mappingFor({pointLabel: 'point'}))
  assert.deepEqual(d.occurrences.map(o => o.pointLabel), ['<img src=x onerror=alert(1)>', '<script>alert(2)</script>'])
  assert.equal(d.occurrences[0].rawFields[3], '=HYPERLINK("x")')
  assert.equal(d.quarantine.length, 0)
})

test('long-ids: 120-character labels are kept whole', async () => {
  const d = await draftOf('SYNTHETIC-long-ids.csv', mappingFor({assetContext: 'asset', pointLabel: 'point'}))
  assert.deepEqual(d.occurrences.map(o => o.pointLabel.length), [120, 120])
  assert.equal(d.occurrences[0].assetContext.length, 120)
  assert.equal(project(d.occurrences).pointCount, 2)
})

test('mapping errors: one column for two fields, a non-numeric value column, a missing required field', async () => {
  const dup = await buildDraft(enc('a,b,c\nA,2026-03-01,5\n'), 'f.csv', mappingFor({pointLabel: 'c', measurementDate: 'b', value: 'c'}))
  assert.deepEqual(dup.mappingErrors.map(e => e.field), ['value'])
  assert.match(dup.mappingErrors[0].message, /already used for point label/)
  const text = await buildDraft(enc('a,b,c\nA,2026-03-01,x\nB,2026-03-01,y\nC,2026-03-01,5\n'), 'f.csv', mappingFor({pointLabel: 'a', measurementDate: 'b', value: 'c'}))
  assert.equal(text.mappingErrors[0]?.field, 'value')
  assert.match(text.mappingErrors[0].message, /does not look like numbers/)
  const missing = await buildDraft(enc('a,b,c\nA,2026-03-01,5\n'), 'f.csv', mappingFor({pointLabel: 'a', measurementDate: 'b', value: ''}))
  assert.deepEqual(missing.mappingErrors.map(e => e.field), ['value'])
  assert.equal(missing.occurrences.length, 0)
  const half = await buildDraft(enc('a,b,c\nA,2026-03-01,x\nB,2026-03-01,5\n'), 'f.csv', mappingFor({pointLabel: 'a', measurementDate: 'b', value: 'c'}))
  assert.deepEqual(half.mappingErrors, [], 'exactly half failing is not "more than half"')
})

test('a saved case reloads with its quarantine in file order, every time (index order is random)', async () => {
  const rows = Array.from({length: 25}, (_, i) => `Q${i},,5`).join('\n')
  const draft = await buildDraft(enc(`panel,date,value\nOK,2026-03-01,5\n${rows}\n`), 'many.csv', mappingFor())
  assert.equal(draft.quarantine.length, 25)
  for (let run = 0; run < 10; run++) {
    const repo = createRepository(new IDBFactory(), {dbName: `q-${run}`})
    const saved = await repo.commitImport(null, 0, draft, 'tester', 'many')
    const loaded = await repo.loadCase(saved.caseId)
    assert.deepEqual(loaded!.quarantine.map(q => q.line), Array.from({length: 25}, (_, i) => i + 3))
    assert.deepEqual(loaded!.quarantine.map(q => q.reason), Array(25).fill('missing date'))
  }
})

test('fixtures exist for every stated outcome', () => {
  for (const f of ['edge-bom-crlf-multiline', 'malformed-rows', 'units', 'dates-dayfirst', 'dates-ambiguous', 'identity', 'p17-sheet-01', 'script-like', 'long-ids']) {
    assert.ok(fixture(`SYNTHETIC-${f}.csv`).length > 0, f)
  }
})
