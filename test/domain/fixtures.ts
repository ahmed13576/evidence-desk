// Shared helpers for fixture-driven domain tests.
import {readFileSync} from 'node:fs'
import {buildDraft} from '../../src/domain/intake.ts'
import {emptyMapping} from '../../src/domain/mapping.ts'
import type {Draft, Mapping} from '../../src/domain/types.ts'

export const enc = (s: string) => new TextEncoder().encode(s)
export const fixture = (name: string) => new Uint8Array(readFileSync(new URL(`../../fixtures/csv/${name}`, import.meta.url)))

type Cols = Partial<Mapping['columns']>
/** Mapping for a fixture. Columns default to panel/date/value with a fixed mm unit and an entered asset context. */
export function mappingFor(cols: Cols = {}, over: Partial<Mapping> = {}): Mapping {
  const m = emptyMapping()
  return {...m, columns: {...m.columns, pointLabel: 'panel', measurementDate: 'date', value: 'value', ...cols},
    enteredAssetContext: cols.assetContext ? null : 'Synthetic panel set', measurementType: 'UT thickness', dateFormat: 'YYYY-MM-DD', valueUnit: 'mm', ...over}
}

export const draftOf = (name: string, m: Mapping): Promise<Draft> => buildDraft(fixture(name), name, m)
