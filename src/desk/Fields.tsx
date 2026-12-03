import type {ReactNode} from 'react'

interface SelectProps {
  id: string; label: string; value: string; onChange: (v: string) => void; onBlur?: () => void
  options: {value: string; label: string}[]; placeholder: string; error?: string | null; hint?: ReactNode
}

/** A labelled select. The error text sits beside the control it explains and is wired with aria-describedby. */
export function SelectField({id, label, value, onChange, onBlur, options, placeholder, error, hint}: SelectProps) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <select id={id} value={value} onChange={e => { onChange(e.target.value); onBlur?.() }} onBlur={onBlur} aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-err` : undefined}>
        <option value="">{placeholder}</option>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      {hint}
      {error && <p id={`${id}-err`} className="field-error">{error}</p>}
    </div>
  )
}

interface TextProps {
  id: string; label: string; value: string; onChange: (v: string) => void; onBlur?: () => void
  error?: string | null; hint?: string; maxLength?: number
}

export function TextField({id, label, value, onChange, onBlur, error, hint, maxLength = 200}: TextProps) {
  const described = [hint ? `${id}-hint` : '', error ? `${id}-err` : ''].filter(Boolean).join(' ') || undefined
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} type="text" value={value} maxLength={maxLength} onChange={e => onChange(e.target.value)} onBlur={onBlur}
        aria-invalid={error ? true : undefined} aria-describedby={described} autoComplete="off" />
      {hint && <p id={`${id}-hint`} className="hint">{hint}</p>}
      {error && <p id={`${id}-err`} className="field-error">{error}</p>}
    </div>
  )
}
