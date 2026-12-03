# Evidence Desk tasks — planning revision
T00 and T01 are checked (2026-12-03); the others are unchecked. The existing starter is a baseline, not completion evidence for these expanded tasks. What is authorized is stated only in the Execution policy section of .planning/STATE.md. Reconcile task IDs with native GSD phase plans before execution; do not maintain divergent completion states.

- [x] T00. Confirm product, interaction and execution contracts (Phase 00)
  - 2026-12-03: closed. Evidence: .planning/phases/00-product-and-interaction-contract/00-SUMMARY.md, 00-EXIT-MATRIX.md section H (none open), 00-CLOSEOUT-RECHECK.md PASS.
  - Read supplied design skills through DESIGN-CONTRACT; inspect two permitted reference screens.
    - 2026-12-02: interaction specification added to DESIGN-CONTRACT. Reference pair accepted by the owner as interaction research only (D26); observations and verified licences in 00-DESIGN-REFERENCES.md.
  - Evaluate two desk layouts against find-change, inspect-source and issue-request tasks with disposable interactive synthetic prototypes inside Phase 00 (owner authorization D27; not Phase 01 code).
    - 2026-12-02: method in 00-LAYOUT-ALTERNATIVES.md; results and choice (revision-led) in 00-PROTOTYPE-RESULTS.md. T02 builds the real desk on this layout and re-measures; it does not repeat the layout comparison.
  - Confirm native GSD runtime/phase discovery and version-matched tools; preserve Kiro storage layout.
    - 2026-12-02: runtime-identity 1.19.0 OK; phases 1–7 discovered, phase 0 reserved (D15). First pass: `init.*` blocked (runtime `kiro` unregistered). Codex patch ce7561e fixes it; `init plan-phase 1..7` returns metadata on Linux Node 24 (00-VERIFICATION.md). End-to-end native planning not run; patch not upstream-certified.
    - 2026-12-03 closeout: named dispatch of gsd-verifier, gsd-code-reviewer, gsd-code-fixer and gsd-executor, and an orchestrator-sequenced execute-then-verify loop on synthetic scratch scope (00-VERIFICATION.md section 7). The native execute-phase workflow is first run in Phase 01. Owner decisions D31 to D33 recorded.
  - Produce adversarial plan review, locked decisions and bounded release scope.
    - 2026-12-02: 00-REVIEW.md, D15–D30, release slice in 00-LIFECYCLE-CONTRACT §9.
  - _Requirements: R9, R12_

- [x] T01. Receive and recover a case (Phase 1; depends T00)
  - 2026-12-03: closed. Evidence: .planning/phases/01-receive-and-recover-a-case/01-VERIFICATION.md, 01-SUMMARY.md (100 unit tests, 33 browser tests, three independent plan checks and three code reviews, all repaired). Open for the owner: F7 (10,000-row save about 1.87 s against the 200 ms target) and the native checks the cloud sandbox cannot do.
  - Build supported CSV preview, explicit units/identity mapping, deterministic grouping and immutable source storage.
  - Establish TypeScript domain/React presentation boundaries while preserving baseline fixtures.
  - Implement atomic saves, visible save failures and reload.
  - Exercise quoted/multiline/BOM CSV, ambiguous dates, unknown units, same grid in different tanks, exact reimport and failed writes.
  - _Requirements: R1, R2, R5, R8_

- [ ] T02. Compare revisions in a linked desk (Phase 2; depends T01)
  - Confirm comparison scope and mapping versions; classify added/changed/absent/unmappable.
  - Link change list, point history, source comparison and handoff impact.
  - Preserve selection, focus and scroll; provide keyboard equivalents for all gestures.
  - Verify source positions, no invented geometry/history, four viewports and repeated navigation.
  - _Requirements: R6, R9_

- [ ] T03. Review evidence and recorded history (Phase 3; depends T02)
  - Append cited corrections bound to the reviewed candidate set.
  - Provide historical/current revision views and reopen review on new candidates.
  - Preserve all 24-order proof cases in an explanatory view.
  - Verify missing evidence, supersession, wrong target, stale writes and no lost originals.
  - _Requirements: R2, R3, R10_

- [ ] T04. Complete a field request/return loop (Phase 4; depends T03)
  - Draft and export point-specific request; import a schema-validated return.
  - Treat returned observation as new evidence requiring reviewer action.
  - Preserve draft and received states, person-entered identity labels and packet references.
  - Exercise duplicate, wrong-case, wrong-point, dependency-changed (stale-review with cause), unrelated-event-then-return (current) and malformed responses using actual controls. The 43 acceptance examples are in the Phase 00 lifecycle contract §4.
  - _Requirements: R7, R11_

- [ ] T05. Issue and restore a handoff (Phase 5; depends T04)
  - Show selection blockers/exclusions and scope-dependent completeness.
  - Export portable case plus readable issue list; validate and restore without overwriting current work.
  - Reproduce exact sources, decisions and open work in a clean browser.
  - Verify corrupt/oversized/unsupported bundles, two-tab conflicts, quota failure, native 200% zoom and print.
  - Keep FlawCheck export disabled/unclaimed until the receiving contract is verified in T07.
  - _Requirements: R4, R8, R11_

- [ ] T06. Complete release reviews and observed evidence (Phase 6; depends T05)
  - Run full lifecycle tests, appropriate installed GSD code/security/UI workflows and independent adversarial review.
  - Fix blockers and reverify final revision; retain actual errors/skips and their dispositions.
  - Capture desktop/narrow-screen screenshots, accessibility checks, performance measurements and clean-clone run.
  - Record genuine Kiro spec/task/hook contribution, truthful dataset attribution and feature claims.
  - Prepare deployment/submission artifacts; publish only with applicable authorization.
  - _Requirements: R5, R9, R12_

- [ ] T07. Verify FlawCheck integration and field pilot (Phase 7; depends T06 and external inputs)
  - Confirm permitted receiver contract and implement independent adapter.
  - Verify accepted/rejected fixtures through actual receiving import.
  - Add a permitted second vendor layout and observe supervised shift tasks/recovery.
  - Record measured outcomes; do not claim uptake or reliability beyond observations.
  - _Requirements: R4, R5, R12_
