---
phase: 01-receive-and-recover-a-case
plan: 03
status: complete
requirements: [R2, R5, R8]
commits: 5
plan_head_before: 68ea9b6
tested_revision: 793fbb31c1a010c2eebcb07458b27b34fa7d0504
---
# Phase 01 Plan 03: Recoverable saves and the finish gate

Saves are recoverable and honest: exact reimport, re-mapping with one effective interpretation, failed writes that keep the draft, stale-tab rejection, unsupported storage, and a finish gate run at a clean commit (793fbb3). Node v24.22.1.

## Commits
- Task 1: `20b46e5` feat(01-03) reimport, re-map, failed writes, stale tabs, unsupported storage
- Task 2 repairs: `67de030` fix(01-03) F2 stacked evidence cells, F5 quarantine "not shown" wording
- Task 2 specs: `953ccdf` finish-gate specs; `793fbb3` development-run evidence (the tested revision)
- Final evidence regeneration and this summary: the commit that follows 793fbb3 (docs only; code is identical to 793fbb3)

## Results (all at 793fbb3, clean tree)
- npm test: 92 pass, 0 fail, three consecutive runs, exit 0,0,0 (81 before + 6 reimport-remap + 5 faults)
- npm run typecheck: exit 0
- npm run test:browser: 27 passed, two consecutive runs, exit 0,0 (9 earlier + 7 recovery + 3 two-tabs + 2 narrow-evidence + 4 finish-gate + 2 gate-measure)
- Mutation checks (each restored): projection not filtering superseded imports, disabled exact-reimport return, quota fault made a no-op: each fails 2 unit tests.
- Finish gate: no page overflow at 320/768/1024/1440 on Cases, Intake, Case (WBT-S6, P-17 conflict, quarantine, long IDs); axe 0 violations (12 screen/width checks); tab audit 6/12/12/6 stops all with outline >= 2 px, Up/Down/Home/End verified; reduced motion: no transition on points or rows, press scale 0.97 vs none; contrast all pass, lowest focus ring vs panel 3.05:1 (target 3:1), 24 pairs in `evidence/finish-gate-contrast.txt`.
- Response (headless Chromium, this sandbox, not a named device): selection feedback median 26-30 ms, worst 37.5 ms on WBT-S6 and on a generated 10,000-row register (target 100 ms). Longest long task while mapping 10,000 rows 190 ms (target 200 ms, margin 10 ms). 

## Findings
- **F7 (missed target):** saving the 10,000-row register takes about 1.86 s wall (strict durability, 10,000 occurrence writes). The 200 ms common-interaction target is missed for this one-off action. Input is not blocked (no long task) and the screen shows "Saving to this device". Not hidden, not fixed here.
- F2 repaired: observation and import tables use stacked cells; the candidate label, source line and SHA-256 are visible at 320 and 768 px with no sideways scroll (asserted per region). F5 repaired: the preview says "N more quarantined rows are not shown here; all are saved and listed on the case"; the Case lists all 60 of a 60-bad-row test.
- During the gate the A1 observation table overflowed its region by 3 px at 320; cell padding reduced at <= 48rem.

| Before | After | Why |
| --- | --- | --- |
| Observation table: Date, As received, Normalized, Source, Candidates (last two off-screen at 320) | Three columns; date, candidate label and source line stacked in the first cell | No evidence behind a sideways scroll (F2) |
| Imports table: separate SHA-256 column | SHA-256 and mapping stacked under the file name | Same (F2) |
| "N more are not listed here" | "N more quarantined rows are not shown here; all are saved and listed on the case" | Says where the rest are (F5) |
| Cell padding .6rem at all widths | .4rem at <= 48rem | 3 px overflow at 320 |

## Deviations
- Extra files beyond the plan list: `e2e/support.ts` (shared helpers), `e2e/narrow-evidence.spec.ts` (F2/F5 regression), `e2e/gate-measure.spec.ts` (contrast and response, keeps finish-gate.spec.ts under 300 lines), `src/desk/saveMessages.ts` (failure and storage wording, keeps IntakeScreen small), `test/node-shims.d.ts` (child_process, fs writers for the specs).
- [Rule 1] `writes` was only counted when a `beforeWrite` hook existed; fixed so fault thresholds work.
- The Observation table now has 3 columns at every width (not a width-dependent duplicate DOM); "Candidates" and "Source" are no longer separate columns.
- Reload and retry reloads the revision and moves focus to Save; the user presses Save (no silent auto-retry).
- Query-string URLs 404 on the starter server (exact route list), so the "no URL switch" test uses the hash.
- Recovery control not offered: the only recovery path is an exported case, which does not exist yet; owning phase is portable export and restore (Phase 05).
- Import number equals the case revision it created (one import per commit).
- Not strictly red-first for the finish-gate specs (they are measurements); F2 and F5 regression ran red against the 20b46e5 UI first.

## Not performed (cloud sandbox)
Native 200% browser zoom, native file dialogs (files were set through the input), print, screen reader, touch, a named device for timing. Screenshots are viewport emulation in headless Chromium. Superseded occurrences are stored and counted per import but not itemized in the UI. Preview of a 10,000-row mapping shows the first 10 rows plus up to 50 quarantined rows only. No owner UAT.

## Stubs / threats
No known stubs. Threat flags: fault injection reads a page global that the app never sets (T-03-02: asserted absent from UI, URL and hash); no new network surface.

## Reproduce
export PATH=/root/.nvm/versions/node/v24.22.1/bin:$PATH; npm test; npm run typecheck; npm run test:browser
Evidence: `evidence/tested-revision.txt`, `p03-*.png`, `finish-gate-*.txt`, `commands.txt`.

## Self-Check: PASSED
Commits 20b46e5, 67de030, 953ccdf, 793fbb3 exist; summary files and screenshots listed above exist.
