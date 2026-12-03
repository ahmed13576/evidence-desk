import test from 'node:test'
import assert from 'node:assert/strict'
import {parseCsv} from '../../src/domain/csv.ts'

const enc = (s: string) => new TextEncoder().encode(s)

test('records carry the 1-based physical start line, header is line 1', () => {
  const r = parseCsv(enc('a,b\n1,2\n3,4\n'))
  assert.ok(r.ok)
  assert.deepEqual(r.records.map(x => x.line), [1, 2, 3])
  assert.deepEqual(r.records[2].fields, ['3', '4'])
})

test('quoted commas, doubled quotes and embedded newlines keep later start lines exact', () => {
  const r = parseCsv(enc('a,b\n1,"x,""q""\ny"\n2,z\n'))
  assert.ok(r.ok)
  assert.deepEqual(r.records[1].fields, ['1', 'x,"q"\ny'])
  assert.deepEqual(r.records.map(x => x.line), [1, 2, 4])
})

test('LF, CRLF and CR line endings give the same records and lines', () => {
  for (const nl of ['\n', '\r\n', '\r']) {
    const r = parseCsv(enc(`a,b${nl}1,2${nl}3,4`))
    assert.ok(r.ok)
    assert.deepEqual(r.records.map(x => x.fields.join('|')), ['a|b', '1|2', '3|4'])
    assert.deepEqual(r.records.map(x => x.line), [1, 2, 3])
  }
})

test('a UTF-8 BOM is stripped from the first header only', () => {
  const r = parseCsv(new Uint8Array([0xef, 0xbb, 0xbf, ...enc('a,b\n\ufeffx,y\n')]))
  assert.ok(r.ok)
  assert.equal(r.records[0].fields[0], 'a')
  assert.equal(r.records[1].fields[0], '\ufeffx')
})

test('invalid UTF-8 is a file-level parse error', () => {
  const r = parseCsv(new Uint8Array([0x61, 0x2c, 0xff, 0xfe, 0x0a]))
  assert.equal(r.ok, false)
  assert.match(r.ok ? '' : r.error, /UTF-8/)
})

test('an unterminated quote is a file-level parse error naming its line', () => {
  const r = parseCsv(enc('a,b\n1,"oops\n2,3\n'))
  assert.equal(r.ok, false)
  assert.match(r.ok ? '' : r.error, /line 2/)
})

test('blank lines are skipped, bytes are not altered', () => {
  const bytes = enc('a\n\n1\n')
  const copy = bytes.slice()
  const r = parseCsv(bytes)
  assert.ok(r.ok)
  assert.deepEqual(r.records.map(x => x.line), [1, 3])
  assert.deepEqual(bytes, copy)
})

test('review B2: text after a closing quote is a parse error naming the line, never silently merged into the field', () => {
  const r = parseCsv(enc('a,b\n"A-1"x,2\n'))
  assert.equal(r.ok, false)
  assert.match(r.ok ? '' : r.error, /line 2/)
  assert.match(r.ok ? '' : r.error, /closing quote/)
  assert.equal(parseCsv(enc('a,b\n"A-1" ,2\n')).ok, false, 'a space after the closing quote is also text')
  assert.ok(parseCsv(enc('a,b\n"A-1",2\n"B ""2""",3\n')).ok, 'valid quoting still parses')
})

test('review B2: a record that is only an empty quoted field is a row, not a blank line', () => {
  const r = parseCsv(enc('a\n""\nx\n\ny\n'))
  assert.ok(r.ok)
  assert.deepEqual(r.records.map(x => [x.line, x.fields[0]]), [[1, 'a'], [2, ''], [3, 'x'], [5, 'y']], 'blank physical lines are skipped, the quoted empty record is kept')
})

test('recheck MA1: a quoted empty value that ends the file without a final newline is still a row', () => {
  for (const [text, expected] of [['a\n""', [['a'], ['']]], ['a\n""\n', [['a'], ['']]], ['a,b\n"",""', [['a', 'b'], ['', '']]], ['a\nx\n""', [['a'], ['x'], ['']]]] as const) {
    const r = parseCsv(enc(text))
    assert.ok(r.ok, JSON.stringify(text))
    assert.deepEqual(r.records.map(x => x.fields), expected, JSON.stringify(text))
  }
})

test('recheck MN-3: a quote inside an unquoted field is kept as text (documented leniency), nothing is lost', () => {
  const r = parseCsv(enc('a,b\nab"c,2\n'))
  assert.ok(r.ok)
  assert.deepEqual(r.records[1].fields, ['ab"c', '2'])
})
