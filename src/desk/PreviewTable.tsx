import type {Draft} from '../domain/types.ts'

/** First rows as received, with the canonical date and millimetre value the mapping produces beside them. */
export function PreviewTable({draft}: {draft: Draft}) {
  return (
    <div className="scroll" role="region" aria-label="Preview of the first rows" tabIndex={0}>
      <table>
        <caption>First {draft.preview.length} of {draft.rowCount} rows, as received and as read</caption>
        <thead>
          <tr>
            <th scope="col" className="num">Line</th>
            {draft.headers.map((h, i) => <th scope="col" key={i}>{h}</th>)}
            <th scope="col">Date read as</th>
            <th scope="col" className="num">Value in mm</th>
            <th scope="col">Row status</th>
          </tr>
        </thead>
        <tbody>
          {draft.preview.map(r => (
            <tr key={r.line}>
              <td className="num">{r.line}</td>
              {r.rawFields.map((c, i) => <td key={i} className="wrap">{c}</td>)}
              <td>{r.canonicalDate ?? '—'}</td>
              <td className="num">{r.normalizedMm ?? '—'}</td>
              <td>{r.problem ? `Quarantined: ${r.problem}` : 'Read'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
