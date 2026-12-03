import type {CsvRecord} from './types.ts'

export type CsvResult = {ok: true; records: CsvRecord[]} | {ok: false; error: string}

/** RFC 4180 scanner, lenient in one place: a quote inside an unquoted field (`ab"c`) is kept as text, so no characters of the file are lost. Text after a closing quote is an error.
 *  Strict UTF-8; a leading BOM is stripped from the first header only. Input bytes are never modified. */
export function parseCsv(bytes: Uint8Array): CsvResult {
  let text: string
  try {
    text = new TextDecoder('utf-8', {fatal: true}).decode(bytes)
  } catch {
    return {ok: false, error: 'This file is not valid UTF-8 text.'}
  }
  return scanCsv(text)
}

export function scanCsv(text: string): CsvResult {
  const records: CsvRecord[] = []
  let fields: string[] = []
  let field = ''
  let line = 1
  let recordLine = 1
  let quoted = false
  let closed = false // the previous character closed a quoted value: only a comma, a line break or the end may follow
  let sawQuote = false // this record had a quoted value, so a lone empty field is data, not a blank line
  let quoteLine = 1
  let i = 0
  const n = text.length
  const endRecord = () => {
    fields.push(field)
    if (!(fields.length === 1 && fields[0] === '' && !sawQuote)) records.push({fields, line: recordLine})
    fields = []
    field = ''
    sawQuote = false
    closed = false
  }
  while (i < n) {
    const c = text[i]
    if (quoted) {
      if (c === '"') {
        if (text[i + 1] === '"') { field += '"'; i += 2; continue }
        quoted = false; closed = true; i++; continue
      }
      if (c === '\r') { field += '\r'; if (text[i + 1] === '\n') { field += '\n'; i++ } ; line++; i++; continue }
      if (c === '\n') line++
      field += c; i++; continue
    }
    if (closed && c !== ',' && c !== '\r' && c !== '\n') return {ok: false, error: `Unexpected text after a closing quote on line ${line}. A quoted value must end the field.`}
    if (c === '"' && field === '') { quoted = true; sawQuote = true; quoteLine = line; i++; continue }
    if (c === ',') { fields.push(field); field = ''; closed = false; i++; continue }
    if (c === '\r' || c === '\n') {
      if (c === '\r' && text[i + 1] === '\n') i++
      i++
      endRecord()
      line++
      recordLine = line
      continue
    }
    field += c; i++
  }
  if (quoted) return {ok: false, error: `A quoted value that starts on line ${quoteLine} never closes.`}
  if (field !== '' || fields.length > 0 || sawQuote) endRecord()
  return {ok: true, records}
}
