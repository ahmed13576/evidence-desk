# Inspection Replay Lab state
Updated: 2026-12-03 (Kiro Web cloud session, closeout run; execution policy item 4). **Status: Phase 00 closed (00-SUMMARY.md). Phase 01 closed 2026-12-03 (01-SUMMARY.md, 01-VERIFICATION.md). Stopped before Phase 02, as the execution policy requires. Next: owner decisions listed under "Next owner decisions".**
Mode: Phase 00 closeout, then Phase 01 if the closeout gates pass (item 4 below)
Milestone: Evidence Desk — closed inspection evidence lifecycle
Baseline: main @ 79e42716da5a23c5e355fd75c03e64166f70e1c0. This run started from `0e87f50` on `fix/phase00-local-reconciliation`.
Session branch: `fix/phase00-local-reconciliation` (not merged to main). The earlier session branch `kiro/phase-00-planning` is historical.
Tested/final revision: the SHA reported with the final status message. A commit cannot contain its own hash, so STATE names the **last committed SHA before this file's final edit** in the "Revision log" below.
Current phase: none open. Phases 00 and 01 closed 2026-12-03. Phase 02 needs a new owner instruction.

## Execution policy (single source of truth)
This section is the only statement of what is authorized in this repository. Other documents point here and must not restate it. If this section and another file disagree, this section wins and the other file is a defect to fix.

**Authorization log** (owner instructions, newest last; each line is the owner's scope, not mine):
1. 2026-12-02, first run: execute only Phase 00 (cloud readiness, design and planning preflight). Planning and design artifacts only. Commit on a session feature branch. No merge, no local-fallback change.
2. 2026-12-02, second run: complete and verify all Phase 00 gates; publish only `kiro/phase-00-planning`; incorporate ce7561e; never set runtime claude.
3. 2026-12-02, third run: finish Phase 00 only, do not start Phase 01. Added: (a) GitLab MR-changes docs and GOV.UK question-page guidance accepted as interaction-research references only (D26); (b) two disposable non-production synthetic interactive layout prototypes inside the Phase 00 evidence area, plus the confirmed starter accessibility repairs only (D27); (c) document and research tasks allowed in Phase 00, vertical user workflows required in implementation phases (D28); (d) focused repairs to the GSD adapter and config, the project hook and cloud-agent definitions (D29); (e) one more focused independent review cycle with repair and recheck of its blockers; (f) the R7.4 amendment (D25); (g) push only the session branch.
4. 2026-12-03, cloud closeout run (current): get the project operational for Phase 01. First the bounded setup and Phase 00 closeout; then, only if its gates pass, execute Phase 01 and stop before Phase 02. This supersedes the earlier PHASE 00 ONLY and PLAN ONLY restrictions for that scope. Owner decisions in the same instruction: keep the full product scope and do not cut it for the contest (D31); keep TypeScript/React and browser IndexedDB and choose only the tooling Phase 01 needs (D32); policy B for R7.4 accepted, with no new broad review rounds (D25); historical packets P04 to P06 accepted as a disclosed evidence gap (D33). Session branch: `fix/phase00-local-reconciliation`.

**Currently authorized (item 4)**
- Phase 00 closeout: setup repairs that are ordinary and reversible, readiness probes, a scratch canary inside a named disposable folder, one focused closeout review, SUMMARY and LEARNINGS when the gates pass.
- Phase 01 (receive and recover a case) end to end: context, research, plan, plan check, implementation, real browser verification, review, repair and recheck, summary and learnings.
- The dependencies Phase 01 needs, installed into this repository (`package.json` and lockfile).
- Commits on `fix/phase00-local-reconciliation` and a plain push of that branch. A pull request from it is allowed; merging is not.
- Scratch GSD probes with synthetic scope under `/projects/sandbox/.scratch-*`.

**Not authorized** (each needs a new, explicit owner instruction)
- Phase 02 or any later phase, Phase 07, and milestone cleanup.
- A competing GSD framework, an installer run, or runtime claude.
- Editing permissions, sandbox settings or `permissions.*`, or bypassing a protection failure.
- Merging into `main`, force-pushing, deleting user files or branches, history rewrites, deployment, publication of private inspection records, or paid provider calls.
- Treating an `init` success as end-to-end orchestration.
- Any safety, compliance or FlawCheck integration claim.

**Cloud-only persistence rule.** Planning artifacts are committed on the session branch (`commit_docs: true`). The local Windows fallback keeps its own no-planning-commits preference and is not changed.

**Stop conditions.** A missing owner decision, a failed protection boundary, an unavailable required input, or a safety check that refuses an action. Record the exact refusal and stop that action. A review cap is never a passing verdict.
## Revision log
| SHA | What |
|---|---|
| 79e4271 | Baseline (main). Unchanged on origin at the start of the third run |
| d7ba4c5, 93df03f | Pass 1: preflight, contracts, first review |
| ce7561e, 290d1c8 | Codex compatibility patch, merged |
| e2182cb, 25b10b4, fd713a6 | Pass 2: verification, fixes N01 to N16 and A01 to A09, round 3 fixes. fd713a6 was pushed |
| b7200ed | Merged `docs/neutral-starter-provenance` (82ede59, wording only) |
| 1f18b24 | Third run main commit: prototypes, R7.4 amendment, adapter, hook and starter repairs, matrix, execution policy |
| 1acbd4f, 2244316 | Round 4 delegation packets saved before dispatch |
| 9bb337e | Round 4 partial repairs: X01 driver fault, lifecycle section §4 rewrite |
| 5341667 | Kiro: round 8 record and refused push (third run, last Kiro commit before the local recovery) |
| 0e87f50 | Imported local repair by the owner's local reviewer (author ahmed13576): policy B reconciliation, hook helper restricted to its own checkout, sibling-save test. Not a Kiro contribution |
| ce26031 | Kiro closeout: D31 to D33, readiness probes C01 to C06, hook trigger, matrix update |
| 87fe1c5 | Kiro closeout review repairs (B1, B2, M1 to M3, m1 to m8); recheck C08 PASS |
| b12ed7a | Phase 00 closed and pushed |
| 40cbb02 to 433b726 | Phase 01: research, three plans and checks, three executed plans, reviews and repairs, verification, summary and learnings |
| (next) | Closure records (this file, ROADMAP, tasks.md, REQUIREMENTS, KIRO-EVIDENCE). The SHA in the final status message is authoritative |

## Where things are
Phase 00 evidence: `phases/00-product-and-interaction-contract/`. Closeout results are in 00-VERIFICATION.md section 7 and `evidence/closeout/`; the generated gate list is 00-EXIT-MATRIX.md section H; the closeout review is 00-CLOSEOUT-REVIEW.md. Packets C01 to C07 are in `delegation-packets/`, saved before dispatch. Kiro contributions: docs/KIRO-EVIDENCE.md.

## Next owner decisions
1. **F7:** accept the 1.87 s save for a 10,000-row register, or ask for batched writes in a later phase.
2. **Native acceptance** of Phase 01: file dialog, real 200% zoom, print, screen reader, touch, a named device. The cloud run cannot do these.
3. **Phase 02** (compare revisions): an explicit instruction is needed. Nothing past Phase 01 was started.
4. Whether to open a pull request from this branch (merging is not authorized).

## Open gates (generated list: 00-EXIT-MATRIX.md section H)
Owner-side gates from earlier runs are closed: personal agent definitions (D2, I5) and named dispatch, hook trigger (E7, I6), toolchain (G10, D32), release cut (A12, D31), permission probe (D6, I10), packets P04 to P06 (D3, I12, accepted gap D33), Humanizer availability (loaded this run). Phase 00: section H lists no open rows (81 MET, 8 N/A-P0, 2 ACCEPTED). Phase 01: its gates are in 01-VERIFICATION.md; open items are F7 and the native checks.
**Closure rule:** Phase 00 closes only when every matrix row is MET, N/A-P0 or ACCEPTED. T00 stays unchecked until then, and no SUMMARY or LEARNINGS file exists before that.

## Setup changes outside the repository (this run)
- `/projects/sandbox/.kiro/hooks/evidence-desk-tests-after-save.json`: workspace-scoped PostFileSave hook for this nested checkout. Fixed absolute helper path, Node 24, matcher limited to this checkout's src/test paths; the helper refuses any other Git root. Security review in 00-CLOSEOUT-REVIEW.md section 5. It logs to `/projects/sandbox/.scratch-hook-2026-12-03/` (recreated if missing). Copy in `evidence/closeout/`. Whether `/projects/sandbox/.kiro` persists into a later session is not observable.
- Scratch folders created and left in place: `.scratch-canary-2026-12-03` (reviewer canary), `.scratch-gsd-exec-2026-12-03` (synthetic executor/verifier project), `.scratch-hook-2026-12-03` (hook log), `.scratch-pw-2026-12-03` (Playwright launch probe), `.scratch-closeout-2026-12-03` (STATE backup, patch scripts). All under `/projects/sandbox`, outside the repository.
- No permission or sandbox setting was changed. The personal hooks stay disabled.

## Not verified
Native Windows dialogs and print, real 200% zoom, screen reader, touch, a physical device, Chrome DevTools MCP, headless kiro-cli, the native `/gsd-execute-phase` workflow with waves and state updates (Phase 01 was executed by dispatching `gsd-executor` per plan, sequenced by the orchestrator, not by that workflow), `orchestrator-worktree` isolation, installation or artifact staging (unsupported by design), Windows Node 24.14.1 results (owner-reported), upstream certification of the patched engine, the Devpost rules page (blocked by Cloudflare), whether the repository hook loads in a parent-rooted workspace, the configured write deny on permission files (not exercised by design). Figma and Miro were not used.

## Push status
The third-run push of `kiro/phase-00-planning` was refused by the session safety check twice; that branch and its message are historical. This run publishes only `fix/phase00-local-reconciliation`, when authorized steps are complete. Any refusal will be recorded here verbatim.

## Phase 01 notes
The app lives under `src/domain`, `src/storage`, `src/desk`; build with `npm run build`, serve with `npm start`, open `/desk`. The workspace-scoped hook did not produce output for Phase 01 file writes that the orchestrator could see (its log holds only Phase 00 entries). Scratch folders added: none beyond those listed above. Reviewers and executors could write files; independence rests on bounded packets and serialized ownership.

## Completion rule
Check off a task only with matching observed evidence at the tested revision. Kiro spec checkboxes are authoritative; ROADMAP and STATE summarize them. Starter test counts never validate planned features.

## History (superseded by item 4; kept for the record)
- 2026-12-03 local recovery: HEAD 53416670346044adf1ee6b9482e4b244b49d4070 recovered from the owner-downloaded bundle; seven SHA256 checks, bundle verification and fsck passed. The local branch `fix/phase00-local-reconciliation` was created for review and fixes.
- 2026-12-03 local review: policy B selected under owner delegation and passed independent review (00-LOCAL-POLICY-B-REVIEW.md); unsafe hook selection found and fixed (00-LOCAL-SETUP-REVIEW.md, 00-LOCAL-HOOK-RECHECK.md); the three personal agent definitions corrected and the personal source-edit hook disabled through Kiro Web settings. At that time no Phase 01 work was authorized; item 4 has since authorized it.
- Third run (2026-12-02): prototypes, R7.4 amendment, adapter, hook and starter repairs, matrix, single execution policy; review rounds 4 to 8.
