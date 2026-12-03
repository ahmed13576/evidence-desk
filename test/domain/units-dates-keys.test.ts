import test from 'node:test'
import assert from 'node:assert/strict'
import {parseDate} from '../../src/domain/dates.ts'
import {toMillimetres} from '../../src/domain/units.ts'
import {pointKey, observationKey, anchorKey, keyText} from '../../src/domain/keys.ts'
import {mappingDigest, mappingJson, validateMapping, emptyMapping} from '../../src/domain/mapping.ts'

test('dates parse only by the confirmed format into canonical YYYY-MM-DD', () => {
  assert.equal(parseDate('2026-03-15', 'YYYY-MM-DD'), '2026-03-15')
  assert.equal(parseDate('15/03/2026', 'DD/MM/YYYY'), '2026-03-15')
  assert.equal(parseDate('03/15/2026', 'MM/DD/YYYY'), '2026-03-15')
  assert.equal(parseDate('15/03/2026', 'MM/DD/YYYY'), null)
  assert.equal(parseDate('2026-03-15', 'DD/MM/YYYY'), null)
  assert.equal(parseDate(' 2026-03-15 ', 'YYYY-MM-DD'), '2026-03-15')
})

test('impossible and partial dates fail', () => {
  for (const [raw, f] of [['2026-02-30', 'YYYY-MM-DD'], ['31/04/2026', 'DD/MM/YYYY'], ['15/03/26', 'DD/MM/YYYY'],
    ['2026-03-15 10:00', 'YYYY-MM-DD'], ['', 'YYYY-MM-DD'], ['2026-13-01', 'YYYY-MM-DD']] as const) {
    assert.equal(parseDate(raw, f), null, raw)
  }
  assert.equal(parseDate('2024-02-29', 'YYYY-MM-DD'), '2024-02-29')
  assert.equal(parseDate('2025-02-29', 'YYYY-MM-DD'), null)
})

test('units normalize to 0.01 mm by integer arithmetic, half-up', () => {
  assert.deepEqual(toMillimetres('0.7874', 'in'), {ok: true, mm: '20.00'})
  assert.deepEqual(toMillimetres('20.00', 'mm'), {ok: true, mm: '20.00'})
  assert.deepEqual(toMillimetres('0.787', 'in'), {ok: true, mm: '19.99'})
  assert.deepEqual(toMillimetres('19.4', 'mm'), {ok: true, mm: '19.40'})
  assert.deepEqual(toMillimetres('19.995', 'mm'), {ok: true, mm: '20.00'})
  assert.deepEqual(toMillimetres('19.994', 'mm'), {ok: true, mm: '19.99'})
  assert.deepEqual(toMillimetres('.5', 'mm'), {ok: true, mm: '0.50'})
  assert.deepEqual(toMillimetres('+7.', 'mm'), {ok: true, mm: '7.00'})
})

test('decimal grammar rejects exponents, separators, commas, zero and negatives', () => {
  for (const raw of ['1e3', '1,5', '1,000.5', 'abc', '', '-1', '0', '0.00', '0.001', '1.2.3', '--1', '١٢']) {
    assert.equal(toMillimetres(raw, 'mm').ok, false, raw)
  }
  assert.equal(toMillimetres('5', 'cm' as 'mm').ok, false)
})

test('keys are idv1 JSON arrays, NFC and trim, case kept, SHA-256 hex', async () => {
  assert.equal(keyText(['WBT-S6', ' A5 ']), '["idv1","WBT-S6","A5"]')
  assert.equal(keyText(['T', 'e\u0301']), keyText(['T', '\u00e9']))
  assert.notEqual(keyText(['T', 'a5']), keyText(['T', 'A5']))
  assert.notEqual(keyText(['T', 'A05']), keyText(['T', 'A5']))
  assert.match(await pointKey('WBT-S6', 'A5'), /^[0-9a-f]{64}$/)
})

test('a value never enters a key; asset context separates points', async () => {
  const a = await observationKey('WBT-S6', 'A5', 'UT thickness', '2022-05-14')
  const b = await observationKey('WBT-S6', 'A5', 'UT thickness', '2022-05-14')
  assert.equal(a, b)
  assert.notEqual(await pointKey('SYN-T1', 'A1'), await pointKey('SYN-T2', 'A1'))
  assert.notEqual(a, await observationKey('WBT-S6', 'A5', 'UT thickness', '2022-05-15'))
  assert.match(await anchorKey('WBT-S6', 'Pudar 2025 Appendix A', '1'), /^[0-9a-f]{64}$/)
})

test('a lone surrogate is rejected as invalid text', async () => {
  await assert.rejects(() => pointKey('T', 'A\ud800'), /invalid text/)
})

test('mapping digest is stable, ordered and sensitive to every field', async () => {
  const m = {...emptyMapping(), columns: {assetContext: 'Tank', pointLabel: 'Grid_Position', measurementDate: 'Measurement_Date',
    value: 'Measured_Thickness_mm', unit: null, sourceRecordId: 'Reading_ID'}, measurementType: 'UT thickness',
    sourceSystem: 'Pudar 2025 Appendix A', dateFormat: 'YYYY-MM-DD' as const, valueUnit: 'mm' as const}
  const d = await mappingDigest(m)
  assert.equal(d, await mappingDigest({...m}))
  assert.match(mappingJson(m), /^\[1,"Tank","Grid_Position"/)
  assert.notEqual(d, await mappingDigest({...m, valueUnit: 'in'}))
  assert.notEqual(d, await mappingDigest({...m, dateFormat: 'DD/MM/YYYY'}))
  assert.notEqual(d, await mappingDigest({...m, enteredAssetContext: 'X'}))
})

test('mapping validation names each missing field beside its cause', () => {
  const headers = ['Tank', 'Pos', 'Date', 'Val']
  const errs = validateMapping(emptyMapping(), headers)
  assert.deepEqual(errs.map(e => e.field).sort(), ['assetContext', 'dateFormat', 'measurementDate', 'measurementType', 'pointLabel', 'unit', 'value'])
  const ok = {...emptyMapping(), columns: {assetContext: 'Tank', pointLabel: 'Pos', measurementDate: 'Date', value: 'Val', unit: null, sourceRecordId: null},
    measurementType: 'UT thickness', dateFormat: 'YYYY-MM-DD' as const, valueUnit: 'mm' as const}
  assert.deepEqual(validateMapping(ok, headers), [])
  assert.equal(validateMapping({...ok, columns: {...ok.columns, value: 'Nope'}}, headers)[0].field, 'value')
})
