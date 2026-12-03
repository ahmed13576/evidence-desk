import {parseCsv} from './csv.ts'
import {datesAreAmbiguous, parseDate} from './dates.ts'
import {toMillimetres, NOT_THICKNESS} from './units.ts'
import {anchorKey, observationKey, pointKey, sha256Hex} from './keys.ts'
import {mappingDigest, validateMapping} from './mapping.ts'
import {MAX_DATA_ROWS, MAX_FILE_BYTES, MAX_LISTED_QUARANTINE, PARSER_SCHEMA_VERSION} from './types.ts'
import type {CsvRecord, Draft, Mapping, Occurrence, PreviewRow, QuarantineEntry} from './types.ts'

export type HeadersResult = {ok: true; headers: string[]; rowCount: number} | {ok: false; error: string}

const mib = (n: number) => (n / 1048576).toFixed(1)
const MAX_MIB = MAX_FILE_BYTES / 1048576

/** Size check that needs no bytes, so an oversize file is refused before it is read. */
export const checkFileSize = (size: number): string | null =>
  size > MAX_FILE_BYTES ? `File too large (${mib(size)} MiB; limit ${MAX_MIB} MiB)` : null

function scan(bytes: Uint8Array): {ok: true; headers: string[]; rows: CsvRecord[]} | {ok: false; error: string} {
  const tooBig = checkFileSize(bytes.length)
  if (tooBig) return {ok: false, error: tooBig}
  const r = parseCsv(bytes)
  if (!r.ok) return r
  if (r.records.length === 0) return {ok: false, error: 'This file has no header row.'}
  const [head, ...rows] = r.records
  if (rows.length > MAX_DATA_ROWS) return {ok: false, error: `Too many rows (${rows.length.toLocaleString('en-US')}; limit ${MAX_DATA_ROWS.toLocaleString('en-US')})`}
  return {ok: true, headers: head.fields.map(h => h.trim()), rows}
}

export function readHeaders(bytes: Uint8Array): HeadersResult {
  const s = scan(bytes)
  return s.ok ? {ok: true, headers: s.headers, rowCount: s.rows.length} : s
}

interface Row {
  occurrence: Omit<Occurrence, 'pointKey' | 'observationKey' | 'anchorKey'> | null
  reason: string | null
  canonicalDate: string | null
  mm: string | null
}

function evaluate(rec: CsvRecord, headers: string[], m: Mapping): Row {
  const cell = (h: string | null) => (h === null ? '' : (rec.fields[headers.indexOf(h)] ?? '').trim())
  const c = m.columns
  const date = m.dateFormat && c.measurementDate ? parseDate(cell(c.measurementDate), m.dateFormat) : null
  const rawValue = cell(c.value)
  const rawUnit = m.valueUnit === 'column' ? cell(c.unit) : (m.valueUnit ?? '')
  const conv = rawValue !== '' && rawUnit !== '' ? toMillimetres(rawValue, rawUnit) : null
  const cellUnit = m.valueUnit !== 'column' && c.unit ? cell(c.unit) : ''
  const mm = conv?.ok ? conv.mm : null
  const bad = (reason: string): Row => ({occurrence: null, reason, canonicalDate: date, mm})
  if (rec.fields.length !== headers.length) return bad(`wrong number of fields (expected ${headers.length}, found ${rec.fields.length})`)
  const assetContext = (c.assetContext ? cell(c.assetContext) : (m.enteredAssetContext ?? '')).normalize('NFC').trim()
  if (!assetContext) return bad('missing asset context')
  const pointLabel = cell(c.pointLabel)
  if (!pointLabel) return bad('missing point label')
  if (!cell(c.measurementDate)) return bad('missing date')
  if (!date) return bad(`date does not match the confirmed date format (${m.dateFormat})`)
  if (!rawValue) return bad('missing value')
  if (!rawUnit) return bad('missing unit')
  if (cellUnit !== '' && cellUnit.toLowerCase() !== rawUnit.toLowerCase()) return bad(`unit "${cellUnit}" contradicts the declared unit (${rawUnit})`)
  if (!conv || !conv.ok) return bad(conv && !conv.ok ? conv.reason : NOT_THICKNESS)
  return {reason: null, canonicalDate: date, mm: conv.mm, occurrence: {
    assetContext, pointLabel, measurementType: m.measurementType.normalize('NFC').trim(), observationDate: date, rawValue, rawUnit,
    normalizedMm: conv.mm, sourceRecordId: c.sourceRecordId ? cell(c.sourceRecordId) || null : null, physicalStartLine: rec.line, rawFields: rec.fields}}
}

function emptyDraft(bytes: Uint8Array, fileName: string, mapping: Mapping, over: Partial<Draft>): Draft {
  return {fileName, size: bytes.length, bytes, fileDigest: '', mapping, mappingDigest: '', headers: [], rowCount: 0, preview: [], occurrences: [],
    quarantine: [], assetContexts: [], fileErrors: [], dateAmbiguous: false, mappingErrors: [], parserSchemaVersion: PARSER_SCHEMA_VERSION, ...over}
}

/** The only way a draft exists. Pure: no DOM, no storage. */
export async function buildDraft(bytes: Uint8Array, fileName: string, mapping: Mapping): Promise<Draft> {
  const s = scan(bytes)
  if (!s.ok) return emptyDraft(bytes, fileName, mapping, {fileErrors: [s.error]})
  const {headers, rows} = s
  const fileDigest = await sha256Hex(bytes)
  const dup = headers.find((h, i) => headers.indexOf(h) !== i)
  if (dup !== undefined) {
    return emptyDraft(bytes, fileName, mapping, {fileDigest, headers, rowCount: rows.length, fileErrors: [`Duplicate column name "${dup}". Rename it in the source file.`]})
  }
  const mappingErrors = validateMapping(mapping, headers, rows)
  const dateAt = mapping.columns.measurementDate ? headers.indexOf(mapping.columns.measurementDate) : -1
  const dateAmbiguous = dateAt >= 0 && datesAreAmbiguous(rows.map(r => r.fields[dateAt] ?? ''))
  const base = {fileDigest, headers, rowCount: rows.length, mappingErrors, dateAmbiguous, mappingDigest: await mappingDigest(mapping)}
  const evaluated = rows.map(rec => ({rec, row: evaluate(rec, headers, mapping)}))
  const toPreview = ({rec, row}: {rec: CsvRecord; row: Row}, problem: string | null): PreviewRow =>
    ({line: rec.line, rawFields: rec.fields, canonicalDate: row.canonicalDate, normalizedMm: row.mm, problem})
  if (mappingErrors.length) return emptyDraft(bytes, fileName, mapping, {...base, preview: evaluated.slice(0, 10).map(e => toPreview(e, null))})

  const idKey = (o: {assetContext: string; sourceRecordId: string | null}) => `${o.assetContext}\u0000${o.sourceRecordId}`
  const idCount = new Map<string, number>()
  for (const {row} of evaluated) {
    const o = row.occurrence
    if (o?.sourceRecordId) idCount.set(idKey(o), (idCount.get(idKey(o)) ?? 0) + 1)
  }
  const occurrences: Occurrence[] = []
  const quarantine: QuarantineEntry[] = []
  const problems = new Map<number, string>()
  for (const {rec, row} of evaluated) {
    const o = row.occurrence
    const reason = !o ? (row.reason ?? 'unreadable row') : o.sourceRecordId && (idCount.get(idKey(o)) ?? 0) > 1 ? 'duplicate source record ID' : null
    if (reason !== null || !o) {
      quarantine.push({reason: reason ?? 'unreadable row', line: rec.line, rawFields: rec.fields})
      problems.set(rec.line, reason ?? 'unreadable row')
      continue
    }
    occurrences.push({...o,
      pointKey: await pointKey(o.assetContext, o.pointLabel),
      observationKey: await observationKey(o.assetContext, o.pointLabel, o.measurementType, o.observationDate),
      anchorKey: o.sourceRecordId && mapping.sourceSystem ? await anchorKey(o.assetContext, mapping.sourceSystem, o.sourceRecordId) : null})
  }
  // Preview: the first ten rows, plus the first MAX_LISTED_QUARANTINE quarantined rows wherever they sit, in file order.
  const listed = new Set(quarantine.slice(0, MAX_LISTED_QUARANTINE).map(q => q.line))
  const preview = evaluated.filter((e, i) => i < 10 || listed.has(e.rec.line)).map(e => toPreview(e, problems.get(e.rec.line) ?? null))
  return emptyDraft(bytes, fileName, mapping, {...base, preview, occurrences, quarantine, assetContexts: [...new Set(occurrences.map(o => o.assetContext))]})
}
