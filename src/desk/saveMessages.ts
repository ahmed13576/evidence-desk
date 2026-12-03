import {RevisionConflictError, StorageFailureError} from '../storage/repository.ts'

/** What the save row shows after a failed commit. `retry` and `conflict` keep the draft and offer a next step; `blocked` cannot be retried here. */
export type SaveProblem =
  | {kind: 'conflict'; text: string; actual: number}
  | {kind: 'retry'; text: string}
  | {kind: 'blocked'; text: string}

const KEPT = 'Your draft is kept.'

const joinPoints = (labels: string[]) => (labels.length <= 5 ? labels.join(', ') : `${labels.slice(0, 5).join(', ')} and ${labels.length - 5} more`)

export function describeSaveFailure(e: unknown): SaveProblem {
  if (e instanceof RevisionConflictError) {
    const other = e.sharedPoints.length > 0
      ? `The other tab changed ${joinPoints(e.sharedPoints)}, which your draft also contains.`
      : 'The other tab did not change any point in your draft.'
    return {kind: 'conflict', actual: e.actual, text: `Not saved: this case changed in another tab (revision ${e.expected} is now ${e.actual}). ${other} ${KEPT}`}
  }
  if (e instanceof StorageFailureError) {
    if (e.kind === 'quota') return {kind: 'retry', text: `Not saved: browser storage is full. ${KEPT} Free space in this browser, then retry.`}
    if (e.kind === 'aborted') return {kind: 'retry', text: `Not saved: the browser refused the write. ${KEPT}`}
    return {kind: 'blocked', text: `Not saved: ${e.message} ${KEPT}`}
  }
  return {kind: 'retry', text: `Not saved: ${e instanceof Error ? e.message : 'the write failed.'} ${KEPT}`}
}

export const storageReason = (s: {kind: 'unavailable'; message: string} | {kind: 'newer-schema'; found: number; supported: number}) =>
  s.kind === 'unavailable'
    ? 'Storage unavailable: nothing can be saved in this browser'
    : `This browser holds data from a newer version of the app (found v${s.found}, this app supports v${s.supported}). Nothing was opened or changed.`
