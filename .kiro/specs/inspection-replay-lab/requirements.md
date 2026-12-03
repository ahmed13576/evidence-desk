# Inspection Replay Lab requirements

## Introduction

A field data lead needs to replay inspection spreadsheet inputs, identify conflicting claims, and hand off unresolved items with their source evidence. Build a fresh browser application. Processing and storage take place on the user's device.

## R1. Import with explicit mapping and units

**User story** As a data lead, I want to inspect how field CSV columns and units are interpreted, so I can trust the rows that enter review.

1. WHEN the user selects a supported CSV, THE SYSTEM SHALL show headers, a row preview, column assignments, applicable units, and row-level validation results before import.
2. WHEN a required field lacks an unambiguous mapping or a value lacks a supported unit, THE SYSTEM SHALL identify the issue and keep the affected batch or row in the appropriate blocked or quarantined state.
3. WHEN a batch is confirmed, THE SYSTEM SHALL retain the source content, physical starting line per row, raw fields, source fingerprint, and mapping version on-device.
4. WHEN a supported measurement is provided, THE SYSTEM SHALL retain its original value and unit and normalize it using the same documented conversion and precision rules across imports.

## R2. Replay and resolve identity

**User story** As a data lead, I want repeated and reordered evidence to produce the same interpretation, so accidental import order cannot choose a winner.

1. WHEN rows describe the same normalized inspection identity and assert the same value, THE SYSTEM SHALL present one candidate and retain each distinct source occurrence.
2. WHEN rows share a normalized inspection identity and assert different values, THE SYSTEM SHALL expose the candidate values and evidence in a conflict item for review.
3. WHEN normalized identity cannot be established, THE SYSTEM SHALL quarantine the row with a reason and its source location.
4. WHEN identical source bytes are reimported with the same mapping version and assignments, THE SYSTEM SHALL avoid creating additional occurrences or queue items.
5. WHEN the four-row synthetic case is replayed in each of its 24 possible row orders, THE SYSTEM SHALL yield equivalent normalized identities, candidates, conflict states, and counts. Physical source positions may differ across replays. After applying the cited synthetic amendment, the projected March 15 reading shall be 6.8 mm in every replay.

## R3. Review with append-only corrections

**User story** As a reviewer, I want to resolve field discrepancies with a cited source and a reason, so the decision can be audited or reversed.

1. WHEN a reviewer opens a queue item, THE SYSTEM SHALL show the reason, affected identity or source row, raw and normalized values, and source locations.
2. WHEN a reviewer records a correction, THE SYSTEM SHALL validate its intended field and value, record actor label, reason, source reference, prior state and timestamp, and append the correction as a new event.
3. IF the source reference is missing, the input fails validation, or the reviewed version has changed, THEN THE SYSTEM SHALL preserve the existing state and explain how to retry.
4. WHEN a correction is superseded or reverted, THE SYSTEM SHALL preserve the full earlier history and replay the new event into the current projection.
5. WHEN new evidence introduces a candidate outside the set reviewed by a decision, THE SYSTEM SHALL reopen the conflict and retain that earlier decision in the history.

## R4. Field handoff and interoperability

**User story** As a field lead, I want to send a review handoff and, when verified, a compatible data export, so field actions and downstream transfers are reproducible.

1. WHEN the user exports a field handoff, THE SYSTEM SHALL include the manifest, unresolved review items, source row references, and decisions needed to understand the current projection.
2. WHEN the receiving FlawCheck field contract is configured and an eligible projection is selected, THE SYSTEM SHALL export records using that contract and provide a validation report.
3. IF the receiving contract is missing or unresolved rows are selected, THEN THE SYSTEM SHALL identify which rows or inputs prevent compatibility export and keep those rows available in the field handoff.

## R5. Local verification

1. WHEN the user reloads the application after a successful import or correction, THE SYSTEM SHALL restore the source batches, projection, queue, and history from local storage.
2. WHEN the browser verification suite runs, THE SYSTEM SHALL be exercised through file selection, preview, confirmation, review, reload, and export using the supported browser entry points.
3. WHEN an approved real ballast sample is available, THE SYSTEM SHALL process it through the same import workflow and produce a report of observed mappings, counts, missing fields, and unresolved review items.

## Planning revision — Evidence Desk (2026-12-01)
R1–R5 remain binding. R6–R12 expand the product; none is claimed implemented. Task/phase mapping lives in .planning/REQUIREMENTS.md.

## R6. Compare register revisions
1. WHEN a user selects two imports for comparison, THE SYSTEM SHALL show and require confirmation of their asset/context, mapping versions and comparison scope.
2. WHEN a comparison is valid, THE SYSTEM SHALL distinguish added claims, changed claims, claims absent from the incoming file and records whose identity is unresolved.
3. IF scope or identity cannot be aligned, THEN THE SYSTEM SHALL explain the mismatch rather than report missing rows as deleted measurements.
4. WHEN a change is selected, THE SYSTEM SHALL synchronize point history, raw source rows, normalized values and affected review/handoff state around one point and revision.
5. WHEN a mapping changes, THE SYSTEM SHALL distinguish reinterpretation of the same source from a new measurement and invalidate dependent review where necessary.

## R7. Field request and return
1. WHEN a reviewer exports a request, THE SYSTEM SHALL include packet ID, case ID, base revision, asset/point identity, question, requested evidence and source references.
2. WHEN a return is imported, THE SYSTEM SHALL validate schema, bounds, case/point identity and packet relationship before creating any case event.
3. WHEN the same return is reimported, THE SYSTEM SHALL avoid duplicate evidence/events and explain that it was already received.
4. IF, after request creation, relevant evidence or mapping that the return depends on has changed, THEN THE SYSTEM SHALL retain the response in an explicit stale-review state that names each changed dependency, without overwriting later work. Events that change none of the return's dependencies SHALL NOT make it stale. (Amended 2026-12-03; see "Amendment record".)
5. WHEN a technician supplies a new observation, THE SYSTEM SHALL preserve its stated measurement context and original evidence, and require reviewer action before changing a reviewed projection.
6. WHEN displaying actor names or delivery state, THE SYSTEM SHALL distinguish entered labels from authenticated identities, and local download from confirmed receipt.

## R8. Durable case and portable recovery
1. WHEN storing an import or review event, THE SYSTEM SHALL commit its dependent records atomically and show Saved only after success.
2. IF storage fails, THEN THE SYSTEM SHALL retain the visible unsaved draft and provide a recovery action without claiming success.
3. WHEN two tabs submit against the same prior revision, THE SYSTEM SHALL reject stale writes visibly rather than silently replace evidence.
4. WHEN exporting a portable case, THE SYSTEM SHALL include schema versions, original source bytes, mappings, evidence events and references needed to reconstruct the current projection.
5. WHEN restoring a case, THE SYSTEM SHALL validate size/schema/references/digests before writing, offer a non-overwriting new-case path, and leave current data intact on failure.
6. WHEN restoring in a clean browser, THE SYSTEM SHALL reproduce source bytes, candidate sets, decisions and unresolved work. A digest detects consistency; the UI SHALL NOT represent it as proof of author identity.

## R9. Design, direct manipulation and accessibility
1. WHEN the desk changes selection or view, THE SYSTEM SHALL preserve consistent case/point/revision context and appropriate keyboard focus.
2. WHEN a gesture is offered, THE SYSTEM SHALL provide equivalent named keyboard controls and allow interruption without input lockout.
3. WHEN keyboard actions or repeated issue navigation occur, THE SYSTEM SHALL update without decorative motion delays.
4. WHEN reduced motion/transparency or increased contrast is requested, THE SYSTEM SHALL retain equivalent readable states using the DESIGN-CONTRACT fallbacks.
5. WHEN tested at 320, 768, 1024 and 1440 CSS px and actual 200% browser zoom, THE SYSTEM SHALL keep required controls and content reachable without page-level clipping.
6. WHEN status is communicated, THE SYSTEM SHALL use text/shape as well as color, semantic controls and accessible errors; the phase SHALL retain finish-gate evidence.

## R10. Recorded evidence history
1. WHEN a recorded revision is selected, THE SYSTEM SHALL reconstruct only the evidence and decisions known at that revision and label the view Historical.
2. WHEN returning to current work, THE SYSTEM SHALL clearly identify the current revision before accepting changes.
3. WHEN showing history, THE SYSTEM SHALL preserve raw evidence and expose transformations; it SHALL NOT interpolate unmeasured values or silently bridge conflicting candidates.
4. WHEN reverting a decision, THE SYSTEM SHALL append a new event and retain the earlier event.

## R11. Readiness and scope
1. WHEN a handoff selection contains blocking issues, THE SYSTEM SHALL list each blocker and link to its evidence before permitting assessed-data export.
2. WHEN no approved expected-point scope exists, THE SYSTEM SHALL report coverage as unknown and limit counts to observed records.
3. WHEN new evidence or a mapping change affects an issued handoff, THE SYSTEM SHALL retain that artifact's revision and mark it outdated.
4. WHEN a user exports only an eligible subset, THE SYSTEM SHALL identify all excluded records and reasons in the accompanying review report.
5. WHEN reporting readiness, THE SYSTEM SHALL describe evidence/data preparation only and SHALL NOT imply asset fitness, code compliance or an engineering sign-off.

## R12. Verifiable release and Kiro contribution
1. WHEN a task is marked complete, THE PROJECT SHALL link observed acceptance evidence to the tested revision and retain unresolved limitations.
2. WHEN Kiro contribution is described, THE PROJECT SHALL identify actual Kiro spec/task/hook/review outputs rather than attribute the Codex starter or plans to Kiro.
3. WHEN a release candidate is prepared, THE PROJECT SHALL complete the end-to-end case lifecycle and relevant design/security/adversarial reviews, and repair blocking defects before claiming readiness.
4. WHEN field impact is claimed, THE PROJECT SHALL distinguish measured pilot outcomes from proposed targets and published-data exercises.

## Amendment record
| Date | Clause | Change | Authority |
|---|---|---|---|
| 2026-12-02 | R7.4 | Original: "IF the case changed after request creation, THEN THE SYSTEM SHALL retain the response in an explicit stale-review state without overwriting later work." Read literally this made every outstanding return stale after any later event, including an unrelated decision at another point. Replaced by a dependency-based rule (above). R8.3 (stale **writes** are rejected) is unchanged. Source immutability and the data-readiness-only wording of R11.5 are unchanged | Owner instruction, Phase 00 completion run, 2026-12-02. Dependency definition and acceptance examples: .planning/phases/00-product-and-interaction-contract/00-LIFECYCLE-CONTRACT.md §4. Independent domain review: 00-REVIEW.md rounds 4 to 8 (all NEEDS_CHANGES; repairs applied; the round 8 repairs are not rechecked and no pass is recorded). Round 5 also widened the clause to name decisions and identity changes, which LC §4 and design.md already treated as dependencies |
| 2026-12-03 | R7.4 | Policy B: only relevant evidence and mapping changes make a return stale. Review decisions and identity items alone do not. Wrong-case/point rejection, identity readiness blockers and explicit return review remain mandatory | Owner delegated the choice to the local reviewer; D25 and LC section 4 reconciled. Independent local review passed (00-LOCAL-POLICY-B-REVIEW.md); owner accepted policy B on 2026-12-03 |
