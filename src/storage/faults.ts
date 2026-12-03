// Test-only fault injection. It reads `globalThis.__EVIDENCE_DESK_FAULTS__`, which only tests set
// (Playwright `addInitScript`, unit tests). The app never sets it: there is no URL parameter, no UI control, and
// nothing read from an imported file reaches it. Anything that can set a page global can already run script in the
// page, so this adds no capability. Setting it back to null clears the fault; it is read again on every write.
//
// Modes:
//   quota               after `afterWrites` record writes the commit fails as QuotaExceededError (classified as "storage full")
//   abort-after-writes  after `afterWrites` record writes the commit aborts (classified as "the browser refused the write")
//   open-fails          opening the database fails (storage unavailable)
//   stall-commit        after `afterWrites` record writes the transaction is held open so a test can close the page mid-write
// A database newer than the app is not injected; tests create one for real and the repository detects it.
export type FaultMode = 'quota' | 'abort-after-writes' | 'open-fails' | 'stall-commit'
export interface Faults {mode: FaultMode; afterWrites?: number}

const MODES: readonly string[] = ['quota', 'abort-after-writes', 'open-fails', 'stall-commit']

export function readFaults(): Faults | null {
  const raw = (globalThis as unknown as {__EVIDENCE_DESK_FAULTS__?: unknown}).__EVIDENCE_DESK_FAULTS__
  if (typeof raw !== 'object' || raw === null) return null
  const {mode, afterWrites} = raw as {mode?: unknown; afterWrites?: unknown}
  if (typeof mode !== 'string' || !MODES.includes(mode)) return null
  if (afterWrites !== undefined && !(typeof afterWrites === 'number' && Number.isInteger(afterWrites) && afterWrites >= 0)) return null
  return afterWrites === undefined ? {mode: mode as FaultMode} : {mode: mode as FaultMode, afterWrites}
}

/** Marks the page as stalled so a test knows when to close it. */
export function announceStall(): void {
  (globalThis as unknown as {__EVIDENCE_DESK_STALLED__?: boolean}).__EVIDENCE_DESK_STALLED__ = true
}
