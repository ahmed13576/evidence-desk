// File and row limits, and file-level errors. Oversize inputs are generated in memory.
import test from 'node:test'
import assert from 'node:assert/strict'
import {buildDraft, checkFileSize, readHeaders} from '../../src/domain/intake.ts'
import {MAX_DATA_ROWS, MAX_FILE_BYTES} from '../../src/domain/types.ts'
import {enc, mappingFor} from './fixtures.ts'

test('a file over 5 MiB is refused from its size alone, with the stated message', () => {
  assert.equal(checkFileSize(MAX_FILE_BYTES), null)
  assert.equal(checkFileSize(MAX_FILE_BYTES + 1), 'File too large (5.0 MiB; limit 5 MiB)')
  assert.equal(checkFileSize(6 * 1048576 + 524288), 'File too large (6.5 MiB; limit 5 MiB)')
})

test('over 5 MiB of bytes blocks the draft before parsing', async () => {
  const big = new Uint8Array(MAX_FILE_BYTES + 1).fill(0x61)
  const h = readHeaders(big)
  assert.deepEqual(h, {ok: false, error: 'File too large (5.0 MiB; limit 5 MiB)'})
  const d = await buildDraft(big, 'big.csv', mappingFor())
  assert.deepEqual(d.fileErrors, ['File too large (5.0 MiB; limit 5 MiB)'])
  assert.equal(d.occurrences.length, 0)
})

test('10,000 data rows are accepted and 10,001 are refused before a draft is built', async () => {
  const make = (n: number) => enc('panel,date,value\n' + Array.from({length: n}, (_, i) => `P${i},2026-03-01,5`).join('\n') + '\n')
  const ok = readHeaders(make(MAX_DATA_ROWS))
  assert.ok(ok.ok && ok.rowCount === MAX_DATA_ROWS)
  assert.deepEqual(readHeaders(make(MAX_DATA_ROWS + 1)), {ok: false, error: 'Too many rows (10,001; limit 10,000)'})
  const d = await buildDraft(make(MAX_DATA_ROWS + 1), 'many.csv', mappingFor())
  assert.deepEqual(d.fileErrors, ['Too many rows (10,001; limit 10,000)'])
  assert.deepEqual(d.preview, [])
  const full = await buildDraft(make(MAX_DATA_ROWS), 'many.csv', mappingFor())
  assert.equal(full.occurrences.length, MAX_DATA_ROWS)
})

test('an unterminated quote blocks the draft and names the line where the quote opened', async () => {
  const csv = 'panel,date,value\nA,2026-03-01,5\n"B,2026-03-02,6\nC,2026-03-03,7\n'
  assert.deepEqual(readHeaders(enc(csv)), {ok: false, error: 'A quoted value that starts on line 3 never closes.'})
  const d = await buildDraft(enc(csv), 'f.csv', mappingFor())
  assert.deepEqual(d.fileErrors, ['A quoted value that starts on line 3 never closes.'])
  assert.equal(d.occurrences.length, 0)
})

test('invalid UTF-8 blocks the draft with a stated reason', async () => {
  const bytes = new Uint8Array([...enc('panel,date,value\nA,2026-03-01,'), 0xc3, 0x28, 0x0a])
  const d = await buildDraft(bytes, 'f.csv', mappingFor())
  assert.deepEqual(d.fileErrors, ['This file is not valid UTF-8 text.'])
  assert.equal(d.occurrences.length, 0)
})
