# Phase 00 review and dispositions
Reviewer: gsd-plan-checker agent, Kiro Web workflow `wf_21c91a01271f2a4b`, separate context, read-only, model "auto" (exact model not observable). Raw report: `.agents/tasks/phase-00-plan-check.md`, copied verbatim to `00-REVIEW-RAW.md`.
Reviewed: working tree on `kiro/phase-00-planning` over 79e4271, before the fixes below. **Verdict: NEEDS_CHANGES.** The reviewer found no blocker to stopping at a status report.
The fixes below were made by the orchestrator. **They have not been independently re-reviewed.**

| ID | Sev. | Finding (short) | Disposition | Where |
|---|---|---|---|---|
| F01 | major | Artifacts claimed a recorded review before 00-REVIEW.md existed | Fixed: this file now exists; PREFLIGHT row cites the workflow and raw report; KIRO-EVIDENCE wording made exact | 00-PREFLIGHT, KIRO-EVIDENCE |
| F02 | major | Exit gates self-graded "Met" before review | Fixed: gates restated as evidence + status; open gates explicit; "not re-reviewed" stated | 00-01-PLAN |
| F03 | major | Identity tuple includes date, but Selection/History/requests need a point unit | Fixed: `pointKey`, `observationKey`, evidence anchor defined; Selection uses pointKey; counts name units; returns match on pointKey | LC §2, §3, §4; DESIGN-CONTRACT |
| F04 | major | P-17 mapping into tuple unstated; test coverage overstated; post-amendment conflict state unstated | Fixed: P-17 mapping row; exact list of what replay.test.mjs asserts and what it does not; conflict "resolved by recorded correction" | LC §2 |
| F05 | major | Reading_ID anchor unscoped; renumbering/swap/in-file duplicates create false items | Fixed: anchor scoped to (assetContext, sourceSystem); "identity changed" needs value+unit corroboration; in-file duplicate anchor quarantined; P-17 has no anchor | LC §2 |
| F06 | major | "Full" coverage covers points but not dates, so a campaign-only file shows absences | Fixed: coverage declared per point set and date range; campaign-only acceptance example added | LC §3 |
| F07 | major | Restore gets new case ID, so pre-export returns are rejected; collisions | Fixed: new case ID + `restoredFrom`; returns accepted via ancestor link; UUID event IDs; two-case-in-one-browser rule | LC §4, §6 |
| F08 | major | F6 is browser-reserved; no alternative pane route | Fixed: landmarks + skip links + visible "Go to Source/Decision", "Back to list"; no reserved keys captured; browser-chrome keys listed as not cloud-testable | DESIGN-CONTRACT keyboard map |
| F09 | minor | `prefers-reduced-transparency` support uncited | Accepted: opaque default; translucency is progressive enhancement; support check against MDN/Context7 required in UI phase | DESIGN-CONTRACT motion |
| F10 | major | Case-level revision makes every return stale and rejects unrelated two-tab edits | Fixed: case revision is only the write token; same-point conflict rejects, unrelated edits rebase; point effective revision drives stale review; example added | LC §4, §6 |
| F11 | minor | "Issued" events overstate delivery | Fixed: `RequestExportRequested`, `HandoffExportRequested` | LC §1 |
| F12 | minor | Conflicting return leaves no trail | Fixed: `ReturnConflictNoted` retains the file | LC §1, §4 |
| F13 | minor | Blocker list incomplete | Fixed: identity changed, mapping reinterpreted, out-of-scope added; summary only after full evaluation | LC §5 |
| F14 | minor | R4, R1.3–4, R5.3, R11.4, R12.4 lacked rules | Fixed/deferred: handoff package and exclusion rules in LC §5 (examples → Phase 05 plan); R1.3/R1.4 examples in LC §2; R5.3 and R12.4 deferred with reason | LC §2, §5, §7; REQUIREMENTS |
| F15 | minor | 5 horizontal tasks; flat must_haves | Fixed: 4 tasks, deviation stated; must_haves as truths/artifacts/key_links | 00-01-PLAN |
| F16 | minor | Prototype rule one-sided for B | Fixed: symmetric measures over tasks 1–4 from page load; D18 provisional | 00-LAYOUT-ALTERNATIVES |
| F17 | minor | Browser evidence on Node 22, not documented Node 24 | Fixed in part: core click-through re-run on Node 24.22.1 with screenshots; 320 px not re-run (stated) | 00-PREFLIGHT |
| F18 | minor | "Equivalent units" example was not equivalent | Fixed: 0.7874 in = 20.00 mm shown as equivalent; 0.787 in as distinct | LC §2 |

Reviewer note on toolchain: spec design.md/T01 assume TypeScript/React/IndexedDB while the repo has zero dependencies. Recorded in LC §8 as an owner decision at Phase 01 start.

## Residual risks
- The fixes to F03–F08 and F10 change core rules and have not had a second independent pass. A focused re-review is recommended before Phase 01 planning starts.
- The two-tab rebase rule (F10) is more complex than reject-all. Phase 01/03 tests must cover same-point and different-point races.
- Corroborating anchor moves by value+unit misses a moved reading that was also re-measured. That case falls back to unmatched added/absent, which is safe but noisier.
