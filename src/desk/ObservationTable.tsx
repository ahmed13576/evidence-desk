import type {PointView} from '../domain/projection.ts'

interface Props {point: PointView; importNames: Map<string, string>}

export function ObservationTable({point, importNames}: Props) {
  return (
    <div className="scroll" role="region" aria-label={`Observations at ${point.pointLabel} table`} tabIndex={0}>
      <table>
        <caption>Observations at {point.pointLabel}, {point.assetContext}</caption>
        <thead>
          <tr>
            <th scope="col">Date</th><th scope="col" className="num">As received</th><th scope="col" className="num">Normalized</th>
            <th scope="col">Source</th><th scope="col">Candidates</th>
          </tr>
        </thead>
        <tbody>
          {point.observations.flatMap(o => o.candidates.flatMap(c => c.occurrences.map((occ, i) => (
            <tr key={`${o.observationKey}:${c.normalizedMm}:${occ.physicalStartLine}:${i}`}>
              <td>{o.observationDate}</td>
              <td className="num">{occ.rawValue} {occ.rawUnit}</td>
              <td className="num">{c.normalizedMm} mm</td>
              <td className="wrap">{importNames.get((occ as {importId?: string}).importId ?? '') ?? 'source'} · line {occ.physicalStartLine}</td>
              <td>{o.conflict ? `Conflict: ${o.candidates.length} candidates` : c.occurrences.length > 1 ? `${c.occurrences.length} sources agree` : 'One candidate'}</td>
            </tr>
          ))))}
        </tbody>
      </table>
    </div>
  )
}
