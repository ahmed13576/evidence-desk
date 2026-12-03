import {parseCsv} from './csv.ts'
import {parseDate} from './dates.ts'
import {toMillimetres, NOT_THICKNESS} from './units.ts'
import {anchorKey, observationKey, pointKey, sha256Hex} from './keys.ts'
import {mappingDigest, validateMapping} from './mapping.ts'
import {MAX_DATA_ROWS, MAX_FILE_BYTES, PARSER_SCHEMA_VERSION} from './types.ts'
import type {CsvRecord, Draft, Mapping, Occurrence, PreviewRow, QuarantineEntry} from './types.ts'

export type HeadersResult = {ok: true; headers: string[]; rowCount: number} | {ok: false; error: string}

const mib = (n: number) => (n / 1048576).toFixed(1)

function scan(bytes: Uint8Array): {ok: true; headers: string[]; rows: CsvRecord[]} | {ok: false; error: string} {
  if (bytes.length > MAX_FILE_BYTES) return {ok: false, error: `File too large (${mib(bytes.length)} MiB; limit ${mib(MAX_FILE_BYTES)} MiB)`}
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
  if (!conv || !conv.ok) return bad(conv && !conv.ok ? conv.reason : NOT_THICKNESS)
  return {reason: null, canonicalDate: date, mm: conv.mm, occurrence: {
    assetContext, pointLabel, measurementType: m.measurementType.normalize('NFC').trim(), observationDate: date, rawValue, rawUnit,
    normalizedMm: conv.mm, sourceRecordId: c.sourceRecordId ? cell(c.sourceRecordId) || null : null, physicalStartLine: rec.line, rawFields: rec.fields}}
}

function emptyDraft(bytes: Uint8Array, fileName: string, mapping: Mapping, over: Partial<Draft>): Draft {
  return {fileName, size: bytes.length, bytes, fileDigest: '', mapping, mappingDigest: '', headers: [], rowCount: 0, preview: [], occurrences: [],
    quarantine: [], assetContexts: [], fileErrors: [], mappingErrors: [], parserSchemaVersion: PARSER_SCHEMA_VERSION, ...over}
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
  const mappingErrors = validateMapping(mapping, headers)
  const base = {fileDigest, headers, rowCount: rows.length, mappingErrors, mappingDigest: await mappingDigest(mapping)}
  const evaluated = rows.map(rec => ({rec, row: evaluate(rec, headers, mapping)}))
  const toPreview = ({rec, row}: {rec: CsvRecord; row: Row}): PreviewRow =>
    ({line: rec.line, rawFields: rec.fields, canonicalDate: row.canonicalDate, normalizedMm: row.mm, problem: mappingErrors.length ? null : row.reason})
  const preview = evaluated.slice(0, 10).map(toPreview)
  if (mappingErrors.length) return emptyDraft(bytes, fileName, mapping, {...base, preview})

  const idCount = new Map<string, number>()
  for (const {row} of evaluated) {
    const o = row.occurrence
    if (o?.sourceRecordId) idCount.set(`${o.assetContext}\u0000${o.sourceRecordId}`, (idCount.get(`${o.assetContext}\u0000${o.sourceRecordId}`) ?? 0) + 1)
  }
  const occurrences: Occurrence[] = []
  const quarantine: QuarantineEntry[] = []
  for (const {rec, row} of evaluated) {
    const o = row.occurrence
    if (!o) { quarantine.push({reason: row.reason ?? 'unreadable row', line: rec.line, rawFields: rec.fields}); continue }
    if (o.sourceRecordId && (idCount.get(`${o.assetContext}\u0000${o.sourceRecordId}`) ?? 0) > 1) {
      const reason = 'duplicate source record ID'
      quarantine.push({reason, line: rec.line, rawFields: rec.fields})
      const p = preview.find(x => x.line === rec.line)
      if (p) p.problem = reason
      continue
    }
    occurrences.push({...o,
      pointKey: await pointKey(o.assetContext, o.pointLabel),
      observationKey: await observationKey(o.assetContext, o.pointLabel, o.measurementType, o.observationDate),
      anchorKey: o.sourceRecordId && mapping.sourceSystem ? await anchorKey(o.assetContext, mapping.sourceSystem, o.sourceRecordId) : null})
  }
  return emptyDraft(bytes, fileName, mapping, {...base, preview, occurrences, quarantine, assetContexts: [...new Set(occurrences.map(o => o.assetContext))]})
}
