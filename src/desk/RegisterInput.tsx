import {useState} from 'react'
import type {ChangeEvent} from 'react'
import {receiveFile} from './files.ts'
import type {ReceivedFile} from './types.ts'

interface Props {id: string; label: string; onReceive: (file: ReceivedFile) => void}

/** A CSV file input. A refused file leaves the screen as it was and says why beside the input. */
export function RegisterInput({id, label, onReceive}: Props) {
  const [reading, setReading] = useState<string | null>(null)
  const [refused, setRefused] = useState<{name: string; error: string} | null>(null)
  const choose = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setRefused(null); setReading(file.name)
    const r = await receiveFile(file)
    setReading(null)
    if (r.ok) onReceive(r.file)
    else setRefused({name: file.name, error: r.error})
  }
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} type="file" accept=".csv,text/csv" onChange={choose} aria-invalid={refused ? true : undefined} aria-describedby={refused ? `${id}-err` : undefined} />
      {reading && <p role="status" className="status">Reading {reading}</p>}
      {refused && (
        <p id={`${id}-err`} role="alert" className="field-error">
          {refused.error}. {refused.name} was not opened and nothing was changed.
        </p>
      )}
    </div>
  )
}
