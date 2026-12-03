import type {Occurrence} from './types.ts'

export interface Candidate {normalizedMm: string; occurrences: Occurrence[]}
export interface ObservationView {observationKey: string; observationDate: string; measurementType: string; candidates: Candidate[]; conflict: boolean}
export interface PointView {pointKey: string; assetContext: string; pointLabel: string; observations: ObservationView[]}
export interface Projection {observationCount: number; pointCount: number; conflictCount: number; points: PointView[]}

/** A pure function of occurrences. Identical normalized values are one candidate; two or more candidates are an open conflict. */
export function project(occurrences: Occurrence[]): Projection {
  const byObs = new Map<string, ObservationView & {pointKey: string; assetContext: string; pointLabel: string}>()
  for (const o of occurrences) {
    let ob = byObs.get(o.observationKey)
    if (!ob) {
      ob = {observationKey: o.observationKey, observationDate: o.observationDate, measurementType: o.measurementType, candidates: [], conflict: false,
        pointKey: o.pointKey, assetContext: o.assetContext, pointLabel: o.pointLabel}
      byObs.set(o.observationKey, ob)
    }
    const cand = ob.candidates.find(c => c.normalizedMm === o.normalizedMm)
    if (cand) cand.occurrences.push(o)
    else ob.candidates.push({normalizedMm: o.normalizedMm, occurrences: [o]})
  }
  const points = new Map<string, PointView>()
  let conflictCount = 0
  for (const ob of byObs.values()) {
    ob.conflict = ob.candidates.length > 1
    if (ob.conflict) conflictCount++
    let p = points.get(ob.pointKey)
    if (!p) { p = {pointKey: ob.pointKey, assetContext: ob.assetContext, pointLabel: ob.pointLabel, observations: []}; points.set(ob.pointKey, p) }
    const {pointKey: _k, assetContext: _a, pointLabel: _l, ...view} = ob
    p.observations.push(view)
  }
  const list = [...points.values()].sort((a, b) => a.assetContext.localeCompare(b.assetContext) || a.pointLabel.localeCompare(b.pointLabel, 'en', {numeric: true}))
  for (const p of list) p.observations.sort((a, b) => a.observationDate.localeCompare(b.observationDate))
  return {observationCount: byObs.size, pointCount: list.length, conflictCount, points: list}
}
