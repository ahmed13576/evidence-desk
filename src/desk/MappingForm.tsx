import {SelectField, TextField} from './Fields.tsx'
import type {DateFormat, Mapping, ValueUnit} from '../domain/types.ts'

interface Props {
  headers: string[]
  mapping: Mapping
  onChange: (m: Mapping) => void
  errors: Record<string, string>
  touch: (field: string) => void
  /** Shown beside the date format until one is confirmed. */
  dateNote?: string | null
}

const FORMATS: {value: DateFormat; label: string; example: string}[] = [
  {value: 'YYYY-MM-DD', label: 'Year-month-day', example: '2026-03-15'},
  {value: 'DD/MM/YYYY', label: 'Day/month/year', example: '15/03/2026'},
  {value: 'MM/DD/YYYY', label: 'Month/day/year', example: '03/15/2026'}
]

export function MappingForm({headers, mapping: m, onChange, errors, touch, dateNote}: Props) {
  const opts = headers.map(h => ({value: h, label: h}))
  const col = (patch: Partial<Mapping['columns']>) => onChange({...m, columns: {...m.columns, ...patch}})
  const blur = (f: string) => () => touch(f)
  const unitChoice = m.valueUnit ?? ''
  return (
    <div className="mapping">
      <SelectField id="f-pointLabel" label="Point label column" value={m.columns.pointLabel} options={opts} placeholder="Choose a column"
        onChange={v => col({pointLabel: v})} onBlur={blur('pointLabel')} error={errors.pointLabel} />
      <SelectField id="f-date" label="Measurement date column" value={m.columns.measurementDate} options={opts} placeholder="Choose a column"
        onChange={v => col({measurementDate: v})} onBlur={blur('measurementDate')} error={errors.measurementDate} />
      <SelectField id="f-value" label="Value column" value={m.columns.value} options={opts} placeholder="Choose a column"
        onChange={v => col({value: v})} onBlur={blur('value')} error={errors.value} />
      <SelectField id="f-asset" label="Asset context column" value={m.columns.assetContext ?? ''} options={opts} placeholder="No column (I will enter it)"
        onChange={v => onChange({...m, columns: {...m.columns, assetContext: v || null}, enteredAssetContext: v ? null : m.enteredAssetContext})}
        onBlur={blur('assetContext')} error={m.columns.assetContext ? null : errors.assetContext} />
      {!m.columns.assetContext && (
        <TextField id="f-asset-text" label="Or enter the asset context for every row" value={m.enteredAssetContext ?? ''}
          onChange={v => onChange({...m, enteredAssetContext: v})} onBlur={blur('assetContext')} hint="For example a tank, panel set or vessel name." />
      )}
      <SelectField id="f-unit" label="How units are read" value={unitChoice} placeholder="Choose how units are read"
        options={[{value: 'mm', label: 'Every value is in millimetres (mm)'}, {value: 'in', label: 'Every value is in inches (in)'}, {value: 'column', label: 'Read the unit from a column'}]}
        onChange={v => onChange({...m, valueUnit: (v || null) as ValueUnit | null})}
        onBlur={blur('unit')} error={m.valueUnit ? null : errors.unit} />
      {m.valueUnit && (
        <SelectField id="f-unit-col" label={m.valueUnit === 'column' ? 'Unit column' : 'Unit column to check against (optional)'} value={m.columns.unit ?? ''} options={opts}
          placeholder={m.valueUnit === 'column' ? 'Choose a column' : 'None'} onChange={v => col({unit: v || null})} onBlur={blur('unit')} error={errors.unit}
          hint={m.valueUnit === 'column' ? undefined : <p className="hint">A row whose unit cell differs from the unit above is quarantined.</p>} />
      )}
      <SelectField id="f-record" label="Source record ID column (optional)" value={m.columns.sourceRecordId ?? ''} options={opts} placeholder="None"
        onChange={v => onChange({...m, columns: {...m.columns, sourceRecordId: v || null}, sourceSystem: v ? m.sourceSystem : null})}
        onBlur={blur('sourceRecordId')} error={errors.sourceRecordId} />
      {m.columns.sourceRecordId && (
        <TextField id="f-system" label="Source system for these record IDs" value={m.sourceSystem ?? ''} onChange={v => onChange({...m, sourceSystem: v})}
          onBlur={blur('sourceSystem')} error={errors.sourceSystem} hint="Record IDs are a hint for later review. They are never identity." />
      )}
      <TextField id="f-type" label="Measurement type" value={m.measurementType} onChange={v => onChange({...m, measurementType: v})}
        onBlur={blur('measurementType')} error={errors.measurementType} hint="One type for the whole file, for example UT thickness." />
      <fieldset className="field" aria-describedby={[dateNote ? 'f-format-note' : '', errors.dateFormat ? 'f-format-err' : ''].filter(Boolean).join(' ') || undefined}>
        <legend>Date format used in this file</legend>
        {FORMATS.map(f => (
          <label key={f.value} className="radio">
            <input type="radio" name="dateFormat" value={f.value} checked={m.dateFormat === f.value}
              onChange={() => { onChange({...m, dateFormat: f.value}); touch('dateFormat') }} />
            <span>{f.label} <span className="hint">({f.example})</span></span>
          </label>
        ))}
        {dateNote && <p id="f-format-note" role="status" className="warn">{dateNote}</p>}
        {errors.dateFormat && <p id="f-format-err" className="field-error">{errors.dateFormat}</p>}
      </fieldset>
    </div>
  )
}
