import {MAX_LISTED_QUARANTINE} from '../domain/types.ts'
import type {Draft} from '../domain/types.ts'

/** Rows that will be kept out of every count. Each entry moves focus to its row in the preview. */
export function QuarantineList({draft}: {draft: Draft}) {
  const total = draft.quarantine.length
  if (total === 0) return null
  const shown = draft.quarantine.slice(0, MAX_LISTED_QUARANTINE)
  const go = (line: number) => document.getElementById(`prev-row-${line}`)?.focus()
  return (
    <div className="status bad" role="group" aria-labelledby="q-count">
      <p id="q-count"><strong>{total} {total === 1 ? 'row' : 'rows'} will be quarantined</strong>. They are saved with the case, listed, and left out of every count.</p>
      <ul className="q-list">
        {shown.map(q => (
          <li key={q.line}><button type="button" className="linkish" onClick={() => go(q.line)}>Line {q.line}: {q.reason}</button></li>
        ))}
      </ul>
      {total > shown.length && <p className="hint">{total - shown.length} more quarantined {total - shown.length === 1 ? 'row is' : 'rows are'} not shown here; all are saved and listed on the case.</p>}
    </div>
  )
}
