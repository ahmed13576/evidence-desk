import {IDENTITY_SCHEMA_VERSION, MAPPING_SCHEMA_VERSION} from './types.ts'
import type {Mapping, MappingError} from './types.ts'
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

export function validateMapping(m: Mapping, headers: string[]): MappingError[] {
  const errs: MappingError[] = []
  const c = m.columns
  const has = (h: string | null) => h !== null && headers.includes(h)
  const need = (field: string, h: string | null, label: string) => {
    if (!h) errs.push({field, message: `Choose the ${label} column.`})
    else if (!has(h)) errs.push({field, message: `Column "${h}" is not in this file.`})
  }
  need('pointLabel', c.pointLabel, 'point label')
  need('measurementDate', c.measurementDate, 'date')
  need('value', c.value, 'value')
  if (c.assetContext) { if (!has(c.assetContext)) errs.push({field: 'assetContext', message: `Column "${c.assetContext}" is not in this file.`}) }
  else if (!clean(m.enteredAssetContext)) errs.push({field: 'assetContext', message: 'Choose the asset context column or enter an asset context.'})
  if (m.valueUnit === 'column') {
    if (!c.unit) errs.push({field: 'unit', message: 'Choose the unit column.'})
    else if (!has(c.unit)) errs.push({field: 'unit', message: `Column "${c.unit}" is not in this file.`})
  } else if (m.valueUnit !== 'mm' && m.valueUnit !== 'in') errs.push({field: 'unit', message: 'Choose how units are read: a fixed unit or a unit column.'})
  if (c.sourceRecordId) {
    if (!has(c.sourceRecordId)) errs.push({field: 'sourceRecordId', message: `Column "${c.sourceRecordId}" is not in this file.`})
    else if (!clean(m.sourceSystem)) errs.push({field: 'sourceSystem', message: 'Name the source system for these record IDs.'})
  }
  if (!clean(m.measurementType)) errs.push({field: 'measurementType', message: 'Enter the measurement type.'})
  if (!m.dateFormat) errs.push({field: 'dateFormat', message: 'Confirm the date format.'})
  return errs
}
