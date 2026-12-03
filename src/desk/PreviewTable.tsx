import type {Draft} from '../domain/types.ts'

/** Cells line up with the headers: a short row leaves its missing cells empty, a long row keeps its extra text in the last cell. */
const cellAt = (f: string[], i: number, n: number) => (i === n - 1 && f.length > n ? f.slice(i).join(',') : (f[i] ?? ''))

/** The first rows and every quarantined row (up to the listing cap), as received, with the date and millimetre value the mapping produces. */
export function PreviewTable({draft}: {draft: Draft}) {
  const flagged = draft.preview.filter(r => r.problem).length
  return (
    <div className="scroll" role="region" aria-label="Preview of the first rows" tabIndex={0}>
      <table>
        <caption>
          {flagged > 0 ? `${draft.preview.length} of ${draft.rowCount} rows: the first 10 and the quarantined rows` : `First ${draft.preview.length} of ${draft.rowCount} rows`}, as received and as read
        </caption>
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
            <tr key={r.line} id={`prev-row-${r.line}`} tabIndex={-1} className={r.problem ? 'q' : undefined}>
              <td className="num">{r.line}</td>
              {draft.headers.map((_, i) => <td key={i} className="wrap">{cellAt(r.rawFields, i, draft.headers.length)}</td>)}
              <td>{r.canonicalDate ?? '—'}</td>
              <td className="num">{r.normalizedMm ?? '—'}</td>
              <td className="wrap">{r.problem ? <><span className="marker" aria-hidden="true" />Quarantined: {r.problem}</> : 'Read'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
