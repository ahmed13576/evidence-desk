// Shared domain types. Pure data shapes only: no DOM, no storage.
export type DateFormat = 'YYYY-MM-DD' | 'DD/MM/YYYY' | 'MM/DD/YYYY'
export type ValueUnit = 'mm' | 'in' | 'column'

export const MAPPING_SCHEMA_VERSION = 1
export const IDENTITY_SCHEMA_VERSION = 'idv1'
export const PARSER_SCHEMA_VERSION = 1
export const MAX_FILE_BYTES = 5 * 1024 * 1024
export const MAX_DATA_ROWS = 10_000
/** Quarantined rows shown in the intake preview and error list; all are saved with the case. */
export const MAX_LISTED_QUARANTINE = 50

export interface Columns {
  assetContext: string | null
  pointLabel: string
  measurementDate: string
  value: string
  unit: string | null
  sourceRecordId: string | null
}

/** The object that is digested and versioned. Column references are header names. */
export interface Mapping {
  mappingSchemaVersion: number
  columns: Columns
  enteredAssetContext: string | null
  measurementType: string
  sourceSystem: string | null
  dateFormat: DateFormat | null
  valueUnit: ValueUnit | null
  identitySchemaVersion: string
}

export interface MappingError {field: string; message: string}

export interface CsvRecord {fields: string[]; line: number}

export interface Occurrence {
  pointKey: string
  observationKey: string
  anchorKey: string | null
  assetContext: string
  pointLabel: string
  measurementType: string
  observationDate: string
  rawValue: string
  rawUnit: string
  normalizedMm: string
  sourceRecordId: string | null
  physicalStartLine: number
  rawFields: string[]
}

export interface QuarantineEntry {reason: string; line: number; rawFields: string[]}

export interface PreviewRow {
  line: number
  rawFields: string[]
  canonicalDate: string | null
  normalizedMm: string | null
  problem: string | null
}

export interface Draft {
  fileName: string
  size: number
  bytes: Uint8Array
  fileDigest: string
  mapping: Mapping
  mappingDigest: string
  headers: string[]
  rowCount: number
  preview: PreviewRow[]
  occurrences: Occurrence[]
  quarantine: QuarantineEntry[]
  assetContexts: string[]
  fileErrors: string[]
  /** True when every date in the chosen date column reads validly as day-first and as month-first. */
  dateAmbiguous: boolean
  mappingErrors: MappingError[]
  parserSchemaVersion: number
}
