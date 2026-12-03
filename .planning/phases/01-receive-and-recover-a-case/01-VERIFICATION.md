# Phase 01 verification
Tested revision: code last changed at `e7fc18e`; the evidence stamp (`evidence/tested-revision.txt`) names the clean commit that follows it, which differs only in `.planning/`. Node v24.22.1, Chromium headless shell through Playwright 1.65.2 (viewport emulation in the cloud sandbox, not a native device). Agent-run checks. No owner acceptance testing has been done.

## Commands at the tested revision
| Command | Result |
|---|---|
| `node --test` (three consecutive runs) | 100 tests, 100 pass, 0 fail, each run |
| `npm run typecheck` | exit 0 |
| `npm run test:browser` (two consecutive runs, clean tree) | 33 passed, 0 failed, each run |
| `gsd-tools verify phase-completeness 1` | complete, 3 of 3 plans have summaries |
The starter's 14 tests are inside the 100 and pass, so the 24-order replay check, the 6.8 mm amendment check and both starter UI tests are preserved. `data/pudar-wbt-s6.csv` is untouched and still produces 420 observations at 40 points.

## Requirement evidence (Phase 01 parts)
| Requirement | Evidence | Limit |
|---|---|---|
| R1.1 preview, assignments, units, row validation before import | e2e/receive.spec.ts (real file input, Save disabled until each requirement), intake-errors.spec.ts, screenshots p01-*, p02-* | A 10-row preview plus up to 50 quarantined rows is shown |
| R1.2 blocked or quarantined, never counted | intake-quarantine tests (14), fixtures `fixtures/csv/SYNTHETIC-*`, p02 screenshots, 60-bad-row test | Quarantine beyond the preview cap is saved and listed on the case screen |
| R1.3 source, physical start line, raw fields, fingerprint, mapping version kept | repository.test.ts (bytes and SHA-256 read back through a fresh instance, quarantine round trip) | |
| R1.4 original value and unit kept, one normalization rule | units tests (0.7874 in = 20.00 = 20.00 mm, 0.787 in = 19.99, half-up at 0.005) | Units mm and in only |
| R2.1 same identity and value is one candidate with all occurrences | intake-projection tests, SYNTHETIC-units and duplicate-row fixtures | |
| R2.2 competing values shown with their evidence | p17 case at 320 and 1440 (conflict marker, both candidates, source lines 4 and 5) | Review actions on a conflict are Phase 03 |
| R2.3 identity not established is quarantined with reason and line | intake-quarantine tests | |
| R2.4 exact reimport adds nothing | reimport-remap tests, recovery.spec.ts, p03-already-imported screenshots | A re-map creates a new import, labelled `Reinterpreted by mapping vN`; only the latest interpretation per source counts |
| R2.5 24 orders, identity part | p17-invariant.test.ts: 3 observationKeys, 1 pointKey, 4 candidates, 1 conflict in 24 of 24 orders; source lines asserted separately | The 6.8 mm correction as a recorded event is Phase 03; the starter test keeps its check |
| R5.1 reload restores sources, projection, queue | receive.spec.ts and intake-errors.spec.ts reload then reopen: 420/40, P-17 conflict, quarantine list | The event history is stored (envelope with revision, actor label) but has no screen yet |
| R5.2 real file selection, preview, confirmation, reload | Playwright `setInputFiles` on the labelled input, click-through, reload | Review and export steps belong to later phases. Native file dialogs not exercised |
| R8.1 atomic save, Saved only after commit | repository.test.ts (revision check inside the strict transaction, thrown error leaves all stores unchanged), faults.test.ts, recovery.spec.ts | |
| R8.2 failure keeps the draft, recovery action | quota, generic write failure, open failure and newer-schema states, p03 screenshots | Recovery by export does not exist yet (Phase 05); no recovery control is shown |
| R8.3 stale write rejected visibly | two-tabs.spec.ts: same point and different point, both rejected with the draft kept; Reload and retry | The other-tab check also notices an out-of-date case screen when the tab regains focus |

## Design finish gate (cloud scope)
No page-level horizontal overflow at 320, 768, 1024 and 1440 on Cases, Intake and Case, including 120-character identifiers. Axe: 0 violations on 12 screen/width checks. Tab audit with a focus outline of at least 2 px; Up, Down, Home and End on the point list. Reduced motion: no transitions on list or rows. Contrast: 24 pairs reported, lowest focus ring 3.05:1 against a 3:1 target. All controls at least 44 px at 320 px on the screens the tests visit. After Save, focus moves to the new heading and a persistent live region announces the revision.
Response, headless Chromium in this sandbox, not a named device: selection feedback median 25 to 30 ms (worst 37.5 ms) on the published sample and on a generated 10,000-row register, against a 100 ms target.

## Not done, and why it matters
- **Save of 10,000 rows takes about 1.87 s** against the 200 ms common-interaction target (finding F7). Input is not blocked and the screen shows "Saving to this device". Not fixed in Phase 01; it is an owner decision.
- Native 200% browser zoom, native file dialogs, print, screen reader, touch and a named device were not tested.
- Whether the PostFileSave hook fired for the Phase 01 executors' writes is not shown: the hook log holds four entries, all from Phase 00 saves of `test/replay.test.mjs`. The executors' file changes did not produce hook output that the orchestrator could see.
- Superseded import occurrences are stored and counted per import but not itemized in the UI.
- `commitImport` checks digests but not `draft.size` or that occurrences were derived from the bytes; only the UI builds drafts.
- The fault-injection hook ships in the production bundle (review minor m4, accepted and disclosed).
- No owner acceptance test. No safety, compliance or FlawCheck claim is made anywhere in the product.

## Review
Independent reviews by `gsd-code-reviewer` (packets R1-01 to R1-03): R1-01 NEEDS_CHANGES 2 blockers 3 majors 4 minors; repaired; R1-02 NEEDS_CHANGES 0 blockers 1 major (a trailing quoted empty row dropped); repaired; R1-03 PASS, 3 minors, repaired. Plan checks by `gsd-plan-checker` (P1-01 to P1-03): 4 blockers 10 warnings, then 1 blocker 6 warnings, then PASS. Reports: 01-01-PLAN-CHECK.md, 01-PLAN-RECHECK.md, 01-PLAN-RECHECK-2.md, 01-REVIEW.md, 01-REVIEW-RECHECK.md, 01-REVIEW-FINAL.md. Defect log: 01-FINDINGS.md (F1 to F8, R1, R2). The reviewers could write files; their independence rests on bounded packets, not isolation.
