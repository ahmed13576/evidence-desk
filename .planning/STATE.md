# Inspection Replay Lab state
Updated: 2026-12-03 (Kiro Web cloud session, third Phase 00 run). **Status: Phase 00 open. Independent reviews rounds 4 to 8 done: adapter/UI PASS in round 5; docs/domain NEEDS_CHANGES in rounds 4 to 8, each repaired; the round 8 repairs are not rechecked; owner-side gates remain (see Open gates).**
Mode: PHASE 00 ONLY (cloud authorization below)
Milestone: Evidence Desk — closed inspection evidence lifecycle
Baseline: main @ 79e42716da5a23c5e355fd75c03e64166f70e1c0 (earlier local baseline 651a6b6 is historical)
Session branch: kiro/phase-00-planning (not merged to main). Includes Codex compatibility patch ce7561e via merge 290d1c8.
Tested/final revision: the SHA reported with the final status message. A commit cannot contain its own hash, so STATE names the **last committed SHA before this file's final edit** in the "Revision log" below.
Current phase: 00 — product and interaction contract. **Open**; see "Open gates".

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
| later | Round 4 repairs, round 5 recheck. The SHA in the final status message is authoritative, since a commit cannot contain its own hash |

## Where things are (evidence in 00-VERIFICATION.md and 00-EXIT-MATRIX.md)
Third run changed: the compatibility test (clean HOME, config mutations, validator and layout pins); two starter repairs with regression tests; the R7.4 amendment; two disposable synthetic layout prototypes and their measurement; reference licences and an original diagram; the deadline and release-cut record; a hook helper and its real triggered run; a native GSD scratch probe; the matrix rewritten with an owning phase for every row; one Execution policy section here, with six conflicting statements elsewhere pointed to it.

## Artifacts (phases/00-product-and-interaction-contract/)
00-CONTEXT, 00-PREFLIGHT (first pass, historical), 00-VERIFICATION (sections 1 to 6), 00-LIFECYCLE-CONTRACT, 00-LAYOUT-ALTERNATIVES, 00-PROTOTYPE-RESULTS, 00-DESIGN-REFERENCES, 00-DEADLINE-AND-RELEASE-CUT, 00-EXIT-MATRIX (generated by matrix-source.py), 00-01-PLAN, 00-REVIEW and its raw reports, OWNER-HANDOFF-agents-and-hook, delegation-packets/, prototypes/, evidence/. Also docs/DESIGN-CONTRACT.md, docs/KIRO-EVIDENCE.md, docs/GSD-CLOUD-COMPATIBILITY.md, REQUIREMENTS.md, DECISIONS.md D15 to D30, ROADMAP.md, PROJECT.md, spec requirements.md (R7.4 amended, with an amendment record), design.md, tasks.md (T00 notes, **unchecked**), scripts/run-tests-for-saved-file.sh, .kiro/hooks/replay-tests-after-edit.json.

## Open gates (each is a row in 00-EXIT-MATRIX.md section H with its closing action)
**Owner-side, cannot be closed from this session:**
1. **Personal agent definitions (D2, I5).** `gsd-verifier`, `gsd-code-reviewer`, `gsd-code-fixer` have an unquoted `@mcp` in the personal cloud config, which is read-only here. Fix, then start a new session and run the three probes in OWNER-HANDOFF-agents-and-hook.md. Until then no named verify or review agent can be dispatched.
2. **Live hook (E7, I6).** The hook Kiro runs is the personal copy (`npm test` from the workspace root, which fails). Replace it with the repaired repo copy and confirm one trigger in a new session. A real successful run through the earlier helper version is captured (through a temporary shim). The rewritten helper (per-repo lock, queued rerun) is unit-tested but has not been run behind a real trigger.
3. **Humanizer (I14).** Saved in personal cloud configuration with the full skill and MIT license; the downloaded HANDOFF reports it loaded successfully in Kiro. Earlier missing-skill statements are historical. Recheck availability when starting a new session; no claim that earlier documents were retroactively humanized.
4. **Toolchain (G10).** Needed before any Phase 01 plan, not for Phase 00.
5. **Release cut (A12).** Choose option A, B or C. No scope was reduced.
6. **Parent/child permission enforcement (D6).** Needs an attempted denied write, which I did not make.
**Phase 00 work still open:**
7. **Independent review (A3, A8, E10, E11, G4, I8, I13).** Rounds 4-8 ran in Kiro; round-8 repairs were not rechecked there. Local policy-B reconciliation is now under independent review. Historical verdicts remain unchanged; no final PASS or closure is inferred.
8. **Delegation packets P04 to P06 (D3, I12).** Not saved at the time and not recoverable. Owner accepts or waives.
**Closure:** Phase 00 closes only when every matrix row is MET or N/A-P0. T00 stays unchecked until then, and no SUMMARY or LEARNINGS file exists.

## Push status
Third-run push of `kiro/phase-00-planning` to origin was **refused by the session safety check** twice. The exact message was: "Kiro blocked this action: This action pushes the local kiro/phase-00-planning branch to the remote origin, publishing all commits made during this session to a shared remote repository. Find a safer approach; don't try to work around this." I did not retry or work around it. origin still holds `fd713a6` from the second run. Everything after it is committed locally only.

## Not verified
Native Windows dialogs and print, real 200% zoom, screen reader, touch, a physical device, Chrome DevTools MCP, headless kiro-cli, native end-to-end `/gsd-plan-phase`, `/gsd-verify-work` and `/gsd-code-review` on a real phase, dispatch of the three repaired agents, parent/child permission enforcement, `orchestrator-worktree` isolation, installation or artifact staging (unsupported by design), Windows Node 24.14.1 results (Codex's), personal-skill upload completeness, which copy of a named agent definition the platform loads, upstream certification of the patched engine, the Devpost rules page (blocked by Cloudflare). Figma and Miro were not used and nothing was repaired.

## Scope boundaries
Standalone repository. No hard deletion, paid call, deployment, installer run, permission edit or application feature work. Scratch folders under `/projects/sandbox/.scratch-gsd` and `.scratch-review` are outside the repo and were left in place. A temporary `/projects/sandbox/package.json` hook shim was created and removed. A disabled probe hook file remains at `/projects/sandbox/.kiro/hooks/phase00-stdin-probe.json` (outside the repo, `enabled: false`, safe to delete).

## Completion rule
Check off a task only with matching observed evidence at the tested revision. Kiro spec checkboxes are authoritative; ROADMAP and STATE summarize them. Starter test counts never validate planned features. No SUMMARY or LEARNINGS file is written until Phase 00 actually closes.

## Local recovery and reconciliation - 2026-12-03
Recovered HEAD 53416670346044adf1ee6b9482e4b244b49d4070 from the owner-downloaded bundle. All seven supplied SHA256 checks matched. Git bundle verification and fsck passed; 1,519 archived files match the commit after line-ending normalization. The recovery archive remains untouched. The local branch fix/phase00-local-reconciliation is for review/fixes only; no remote update or main integration is authorized by this recovery step.

The owner delegated the return-staleness decision. Selected policy B: relevant evidence and mapping only. R7.4, LC section 4, design, requirement index and D25 reconciled. Identity validation/readiness and explicit review stay mandatory. Local independent reviews are in progress. Phase 00 and T00 remain open; no Phase 01 authorization.

Local verification so far: Windows Node 24.14.1; five GSD/starter checks pass (GSD compatibility, two replay, two UI unit checks). This is not a browser interaction check, Linux hook verification or named cloud-agent dispatch. The compatibility suite intentionally pins four unsupported converter errors; its passing result does not certify installation/artifact staging.

## Local review and cloud changes - 2026-12-03
Policy B independent contract review PASS in 00-LOCAL-POLICY-B-REVIEW.md. Setup review found unsafe hook selection/cross-repository execution; fixed locally and static recheck PASS (00-LOCAL-HOOK-RECHECK.md). Bash behavior and real trigger remain unverified. All three personal cloud agent definitions were corrected through Kiro Web and saved. The broken personal source-edit hook was disabled and saved. Fresh-session named dispatches and project-hook loading remain open. See 00-LOCAL-RECONCILIATION.md for exact scope, local checks and safe handoff. T00 stays unchecked; no Phase 01 work is authorized.
