// P-17: the reading order of the four register rows must not change what the desk holds. 24 orders, from an empty state.
import test from 'node:test'
import assert from 'node:assert/strict'
import {buildDraft} from '../../src/domain/intake.ts'
import {project} from '../../src/domain/projection.ts'
import {enc, fixture, mappingFor} from './fixtures.ts'

const decode = (b: Uint8Array) => new TextDecoder().decode(b).trimEnd().split('\n')
const [header, ...rows] = decode(fixture('SYNTHETIC-p17-sheet-01.csv'))
const mapping = mappingFor({value: 'thickness_mm'}, {enteredAssetContext: 'Synthetic panel set'})

const permutations = <T>(xs: T[]): T[][] => (xs.length <= 1 ? [xs] : xs.flatMap((x, i) => permutations([...xs.slice(0, i), ...xs.slice(i + 1)]).map(p => [x, ...p])))
const label = (row: string) => row.split(',')[3].slice(-1)

test('the fixture is the four starter readings of P-17', () => {
  assert.equal(rows.length, 4)
  assert.deepEqual(rows.map(r => r.split(',').slice(0, 3).join(' ')), ['P-17 2026-03-01 7.60', 'P-17 2026-03-08 7.40', 'P-17 2026-03-15 7.20', 'P-17 2026-03-15 6.80'])
})

test('all 24 row orders give 3 observationKeys, 1 pointKey, 4 candidates and 1 open conflict', async () => {
  const table: string[] = []
  const semantic = new Set<string>()
  const orders = permutations(rows)
  assert.equal(orders.length, 24)
  for (const order of orders) {
    const d = await buildDraft(enc([header, ...order].join('\n') + '\n'), 'p17.csv', mapping)
    assert.deepEqual(d.mappingErrors, [])
    assert.equal(d.quarantine.length, 0)
    const p = project(d.occurrences)
    const keys = new Set(d.occurrences.map(o => o.observationKey))
    const candidates = p.points[0].observations.flatMap(o => o.candidates.map(c => `${o.observationDate} ${c.normalizedMm}`))
    const conflicts = p.points[0].observations.filter(o => o.conflict)
    assert.equal(keys.size, 3)
    assert.equal(new Set(d.occurrences.map(o => o.pointKey)).size, 1)
    assert.equal(p.pointCount, 1)
    assert.equal(candidates.length, 4)
    assert.equal(p.conflictCount, 1)
    assert.equal(conflicts[0].observationDate, '2026-03-15')
    assert.deepEqual(conflicts[0].candidates.map(c => c.normalizedMm).sort(), ['6.80', '7.20'])
    assert.deepEqual([...candidates].sort(), ['2026-03-01 7.60', '2026-03-08 7.40', '2026-03-15 6.80', '2026-03-15 7.20'])
    // Semantic result, physical lines excluded: identical in every order.
    semantic.add(JSON.stringify(p.points.map(pt => [pt.pointKey, pt.observations.map(o => [o.observationKey, o.conflict, o.candidates.map(c => c.normalizedMm).sort()])])))
    // Source lines are asserted separately: each occurrence's line is where its row sits in this order.
    for (const o of d.occurrences) assert.equal(o.physicalStartLine, order.findIndex(r => label(r) === o.rawFields[3].slice(-1)) + 2)
    assert.deepEqual(d.occurrences.map(o => o.physicalStartLine), [2, 3, 4, 5])
    table.push(`${order.map(label).join('')}  keys=3 point=1 candidates=${candidates.length} conflicts=1  lines C=${order.findIndex(r => label(r) === 'C') + 2} D=${order.findIndex(r => label(r) === 'D') + 2}`)
  }
  assert.equal(semantic.size, 1, 'one semantic result for all 24 orders')
  console.log(['P-17 order table (24 of 24 identical semantic result):', ...table].join('\n  '))
})
