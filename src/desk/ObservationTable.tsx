import type {PointView} from '../domain/projection.ts'

interface Props {point: PointView; importNames: Map<string, string>}

/**
 * Three columns at every width. The candidate label and the source line sit under the date in the first cell,
 * so the evidence for an observation never depends on scrolling sideways.
 */
export function ObservationTable({point, importNames}: Props) {
  return (
    <div className="scroll" role="region" aria-label={`Observations at ${point.pointLabel} table`} tabIndex={0}>
      <table>
        <caption>Observations at {point.pointLabel}, {point.assetContext}</caption>
        <thead>
          <tr><th scope="col">Observation, candidate and source</th><th scope="col" className="num">As received</th><th scope="col" className="num">Normalized</th></tr>
        </thead>
        <tbody>
          {point.observations.flatMap(o => o.candidates.flatMap(c => c.occurrences.map((occ, i) => (
            <tr key={`${o.observationKey}:${c.normalizedMm}:${occ.physicalStartLine}:${i}`} className={o.conflict ? 'q' : undefined}>
              <td className="wrap stack">
                <span className="stack-date">{o.observationDate}</span>
                <span className="stack-cand">{o.conflict && <span className="marker" aria-hidden="true" />}
                  {o.conflict ? `Conflict: ${o.candidates.length} candidates` : c.occurrences.length > 1 ? `${c.occurrences.length} sources agree` : 'One candidate'}</span>
                <span className="stack-src">{importNames.get((occ as {importId?: string}).importId ?? '') ?? 'source'} · line {occ.physicalStartLine}</span>
              </td>
              <td className="num">{occ.rawValue} {occ.rawUnit}</td>
              <td className="num">{c.normalizedMm} mm</td>
            </tr>
          ))))}
        </tbody>
      </table>
    </div>
  )
}
