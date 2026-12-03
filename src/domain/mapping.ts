import {IDENTITY_SCHEMA_VERSION, MAPPING_SCHEMA_VERSION} from './types.ts'
import type {CsvRecord, Mapping, MappingError} from './types.ts'
import {isDecimal} from './units.ts'
import {sha256Hex} from './keys.ts'

export function emptyMapping(): Mapping {
  return {
    mappingSchemaVersion: MAPPING_SCHEMA_VERSION,
    columns: {assetContext: null, pointLabel: '', measurementDate: '', value: '', unit: null, sourceRecordId: null},
    enteredAssetContext: null, measurementType: '', sourceSystem: null, dateFormat: null, valueUnit: null,
    identitySchemaVersion: IDENTITY_SCHEMA_VERSION
  }
}

const clean = (s: string | null) => (s === null ? null : s.normalize('NFC').trim() || null)

/** Fixed key order. Two imports are the same interpretation only when this array is equal. */
export function mappingJson(m: Mapping): string {
  const c = m.columns
  return JSON.stringify([m.mappingSchemaVersion, c.assetContext, c.pointLabel, c.measurementDate, c.value, c.unit, c.sourceRecordId,
    clean(m.enteredAssetContext), clean(m.measurementType), clean(m.sourceSystem), m.dateFormat, m.valueUnit, m.identitySchemaVersion])
}

export const mappingDigest = (m: Mapping) => sha256Hex(mappingJson(m))

const SAMPLE_ROWS = 200

/** Mapping problems that stop a draft. `rows` (data records) lets the value column be sampled for numbers. */
export function validateMapping(m: Mapping, headers: string[], rows: CsvRecord[] = []): MappingError[] {
  const errs: MappingError[] = []
  const c = m.columns
  const has = (h: string | null) => h !== null && headers.includes(h)
  const need = (field: string, h: string | null, label: string) => {
    if (!h) errs.push({field, message: `Choose the ${label} column.`})
    else if (!has(h)) errs.push({field, message: `Column "${h}" is not in this file.`})
  }
  const lone = /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/
  for (const [field, text, label] of [['assetContext', m.enteredAssetContext, 'asset context'], ['measurementType', m.measurementType, 'measurement type'], ['sourceSystem', m.sourceSystem, 'source system']] as const) {
    if (text && lone.test(text)) errs.push({field, message: `The ${label} contains characters that are not valid text. Retype it.`})
  }
  need('pointLabel', c.pointLabel, 'point label')
  need('measurementDate', c.measurementDate, 'date')
  need('value', c.value, 'value')
  if (c.assetContext) { if (!has(c.assetContext)) errs.push({field: 'assetContext', message: `Column "${c.assetContext}" is not in this file.`}) }
  else if (!clean(m.enteredAssetContext)) errs.push({field: 'assetContext', message: 'Asset context is required for this file. Enter the asset or batch this register describes.'})
  if (m.valueUnit === 'column') {
    if (!c.unit) errs.push({field: 'unit', message: 'Choose the unit column.'})
    else if (!has(c.unit)) errs.push({field: 'unit', message: `Column "${c.unit}" is not in this file.`})
  } else if (m.valueUnit !== 'mm' && m.valueUnit !== 'in') errs.push({field: 'unit', message: 'Choose how units are read: a fixed unit or a unit column.'})
  else if (c.unit && !has(c.unit)) errs.push({field: 'unit', message: `Column "${c.unit}" is not in this file.`})
  if (c.sourceRecordId) {
    if (!has(c.sourceRecordId)) errs.push({field: 'sourceRecordId', message: `Column "${c.sourceRecordId}" is not in this file.`})
    else if (!clean(m.sourceSystem)) errs.push({field: 'sourceSystem', message: 'Name the source system for these record IDs.'})
  }
  const used = new Map<string, string>()
  const fields: [string, string | null, string][] = [['pointLabel', c.pointLabel, 'point label'], ['measurementDate', c.measurementDate, 'date'],
    ['value', c.value, 'value'], ['assetContext', c.assetContext, 'asset context'], ['unit', c.unit, 'unit'], ['sourceRecordId', c.sourceRecordId, 'source record ID']]
  for (const [field, h, label] of fields) {
    if (!h) continue
    const other = used.get(h)
    if (other) errs.push({field, message: `Column "${h}" is already used for ${other}. Choose a different column for ${label}.`})
    else used.set(h, label)
  }
  if (c.value && has(c.value)) {
    const at = headers.indexOf(c.value)
    const cells = rows.slice(0, SAMPLE_ROWS).map(r => (r.fields[at] ?? '').trim()).filter(x => x !== '')
    const bad = cells.filter(x => !isDecimal(x)).length
    if (cells.length > 0 && bad * 2 > cells.length) errs.push({field: 'value', message: `Column "${c.value}" does not look like numbers (${bad} of ${cells.length} sampled cells are not). Choose the thickness column.`})
  }
  if (!clean(m.measurementType)) errs.push({field: 'measurementType', message: 'Enter the measurement type.'})
  if (!m.dateFormat) errs.push({field: 'dateFormat', message: 'Confirm the date format.'})
  return errs
}
