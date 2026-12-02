import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {correctedImport, replay} from '../src/replay.mjs'
const rows = JSON.parse(await readFile(new URL('../fixtures/readings.json', import.meta.url)))
const evidence = JSON.parse(await readFile(new URL('../fixtures/correction.json', import.meta.url)))
test('all 24 orders yield two illustrative results and one corrected result', () => {
  const runs = replay(rows, evidence)
  assert.equal(runs.length, 24)
  assert.equal(new Set(runs.map(run => run.order.join(','))).size, 24)
  for (const run of runs) {
    assert.deepEqual([...run.order].sort(), rows.map(row => row.id).sort())
    assert.deepEqual(run.conflict, ['sheet-01:C', 'sheet-01:D'])
    assert.equal(run.corrected, 'sheet-01:D')
  }
  for (const id of ['sheet-01:C', 'sheet-01:D'])
    assert.equal(runs.filter(run => run.illustrative === id).length, 12)
  assert.equal(correctedImport(rows, evidence).thicknessMm, 6.8)
})
test('competing latest readings require a source link', () => {
  assert.throws(() => correctedImport(rows.map(({supersedes, ...row}) => row)), /Unresolved/)
})
