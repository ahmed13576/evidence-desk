import test from 'node:test'
import assert from 'node:assert/strict'
import {buildDraft} from '../../src/domain/intake.ts'
import {emptyMapping} from '../../src/domain/mapping.ts'
import type {Mapping} from '../../src/domain/types.ts'

const enc = (s: string) => new TextEncoder().encode(s)
const small: Mapping = {...emptyMapping(), columns: {assetContext: null, pointLabel: 'p', measurementDate: 'd', value: 'v', unit: null, sourceRecordId: null},
  enteredAssetContext: 'Synthetic panel set', measurementType: 'UT thickness', dateFormat: 'YYYY-MM-DD', valueUnit: 'mm'}

test('review m2: a lone surrogate typed into an entered text is a mapping error beside the field, and buildDraft does not throw', async () => {
  for (const [field, patch] of [['assetContext', {enteredAssetContext: 'Tank \uD800'}], ['measurementType', {measurementType: 'UT \uDC00'}]] as const) {
    const draft = await buildDraft(enc('p,d,v\nA,2026-03-15,7.6\n'), 'r.csv', {...small, ...patch})
    assert.ok(draft.mappingErrors.some(e => e.field === field && /not valid text/i.test(e.message)), field)
    assert.equal(draft.occurrences.length, 0)
  }
})
