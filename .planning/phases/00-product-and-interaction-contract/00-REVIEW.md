# Phase 00 review and dispositions
Three independent read-only reviews, each in a separate context. Raw reports are kept verbatim in this folder.
| Round | Reviewer | Revision | Report | Verdict |
|---|---|---|---|---|
| 1 | `gsd-plan-checker`, workflow wf_21c91a01271f2a4b; model "auto", not observable | working tree over 79e4271 | 00-REVIEW-RAW.md | NEEDS_CHANGES: 0 blocker, 9 major, 9 minor (F01–F18; counted from the report's table) |
| 2a | fresh `wf-design-reviewer`, wf_fd9022bd1ef18538; launcher reported `claude-sonnet-5.5`, effort high | e2182cb | 00-REVIEW-FINAL-DOCS-RAW.md | NEEDS_CHANGES: 0 blocker, 8 major, 8 minor (N01–N16); reopened 18: 14 resolved, 4 partial |
| 2b | fresh `wf-code-reviewer` on the Kiro adapter, wf_03a15bcfbcb38af1; same launcher report | e2182cb | 00-REVIEW-ADAPTER-RAW.md | PASS: 0 blocker, 0 major, 9 minor (A01–A09) |
| 3 | recheck of the fixes below | see "Round 3" at the end | pending when this file was last written | — |
Limit: the runbook caps review/repair at two loops. Round 3 is the second loop. Anything it leaves open is reported to the owner and not iterated.

## Round 1 findings F01–F18, reopened by round 2a
| ID | Round 1 issue | Round 2a verdict | Final disposition |
|---|---|---|---|
| F01 | Review claimed before it existed | RESOLVED | Closed |
| F02 | Gates self-graded "Met" | RESOLVED | Closed. Exit matrix rows A3, A8, D7, E11 stay PENDING until round 3 |
| F03 | No point-level key | RESOLVED | Closed (pointKey, observationKey, anchor). Follow-on defects N05–N07 fixed below |
| F04 | P-17 mapping and test coverage overstated | RESOLVED | Closed |
| F05 | Reading_ID anchor unscoped | RESOLVED | Closed |
| F06 | Coverage ignored dates | RESOLVED | Closed. Its example's numbers were wrong (N08), now computed |
| F07 | Restore broke pre-export returns | PARTIALLY | Reopened by N02, N03. Fixed below, **awaiting round 3** |
| F08 | F6 browser-reserved | RESOLVED | Closed |
| F09 | Reduced-transparency uncited | RESOLVED | Closed (MDN: limited availability, experimental) |
| F10 | Case-wide staleness | PARTIALLY | Reopened by N01. Fixed below, **awaiting round 3** |
| F11 | "Issued" events overstate | RESOLVED | Closed |
| F12 | Conflicting return untraced | RESOLVED | Closed. Its absence from the bundle was N03, fixed |
| F13 | Blocker list incomplete | RESOLVED | Closed |
| F14 | R4/R1.3–4/R5.3/R11.4/R12.4 rules | PARTIALLY | Reopened by N04. Fixed below, **awaiting round 3** |
| F15 | Plan structure | PARTIALLY | Document tasks remain non-vertical. Moved to an owner decision (matrix A11) |
| F16 | One-sided prototype rule | RESOLVED | Closed |
| F17 | Browser evidence not on Node 24 | RESOLVED | Closed (VER §4). The stale "320 px not re-run" note in the first draft of this file is gone |
| F18 | "Equivalent units" example | RESOLVED | Closed |

## Round 2a new findings N01–N16
| ID | Sev. | Issue | Disposition | Where |
|---|---|---|---|---|
| N01 | major | "Rebase" rule conflicts with R3.3/R8.3; requirements win per design.md | **Fixed.** Every revision mismatch is rejected visibly with the draft kept and a one-step retry. Per-point information only explains what changed. A rebase would need an owner amendment | LC §4, §6; D22 |
| N02 | major | Same return accepted into the original and the restored case | **Fixed.** Cross-case (packetId, digest) index; "already received in case X"; nothing appended | LC §6 |
| N03 | major | Bundle lacks packets, returns, scope, handoffs | **Fixed.** Bundle v1 carries `requestPackets[]`, `returns[]`, `expectedScope?`, `issuedHandoffs[]` and the full ancestor chain | LC §6 |
| N04 | major | Handoff omits decisions | **Fixed.** Decisions and corrections are in the package, with a reconstruction acceptance test | LC §5 |
| N05 | major | Packet/return cannot determine measurementType | **Fixed.** `allowedMeasurementTypes[]` in the packet, `measurementType` required in each observation | LC §4 |
| N06 | major | Date canonicalization unspecified | **Fixed.** Canonical `YYYY-MM-DD` from the confirmed format; raw text is evidence only; cross-format example | LC §2 |
| N07 | minor | Packet carries only a hashed pointKey | **Fixed.** Clear-text `assetContext/pointLabel/measurementType/identitySchemaVersion` travel with every key | LC §2, §4 |
| N08 | minor | "380" pre-2025 observations was wrong | **Fixed and verified by my own computation:** 397 before 2025, 23 in 2025, at 17 of 40 points; 171 and 226 for the listed-points variant | LC §3 |
| N09 | major | Stale runtime/config status across files | **Fixed.** LC §8, PLAN, CONTEXT, tasks.md, ROADMAP, DECISIONS (D07, D20), PREFLIGHT labelled historical | listed files |
| N10 | major | KIRO-EVIDENCE contradicted VER (hook, Node 24) | **Fixed.** Record rewritten by pass, with the hook logs and the full Node 24 evidence | docs/KIRO-EVIDENCE.md |
| N11 | minor | LAY said "reference study not performed" | **Fixed.** Cites REF and says the pair is unapproved | LAY header |
| N12 | minor | VER points to a final SHA STATE lacks | **Open until the final commit.** STATE and VER carry the final SHA then | STATE, VER |
| N13 | minor | §H omitted non-MET rows; vocabulary drift | **Fixed.** §H lists every non-MET row; statuses normalised | EXIT-MATRIX |
| N14 | minor | No durable reference screenshot | **Not closed, stated.** No reference screenshot is committed (licences unverified). B1/G1 now say owner selection alone cannot close it | EXIT-MATRIX B1, G1 |
| N15 | minor | No numeric intake/return bounds | **Fixed.** Proposed bounds and rejection style, all "to be measured" | LC §6 |
| N16 | minor | Non-vertical tasks "waived" by the author | **Fixed.** Moved to OWNER (A11) | EXIT-MATRIX A11 |

## Round 2b adapter findings A01–A09 (reviewer verdict PASS)
| ID | Sev. | Issue | Disposition |
|---|---|---|---|
| A01 | minor | Descriptor fails the engine's own validator (4 converter names); doc said no validator exists | **Reproduced by me, doc corrected.** The descriptor is Codex's patch, so I did **not** edit it. Setting the four `converter` fields to `null` is the suggested fix. Owner/Codex decision |
| A02 | minor | Test hides that default `init` reports 35 agents missing | **Accepted, documented.** Owner chooses `GSD_AGENTS_DIR` in sessions or a committed project manifest. A no-override test case would fail on the Windows machine, so it was not added |
| A03 | minor | `config.json` keys are load-bearing; `inherit` alone emits the literal "inherit" | **Fixed in test and doc.** Test now asserts the three keys. Mutation checks confirmed it fails when they change |
| A04 | minor | Test does not parse agent frontmatter | **Fixed.** Test asserts every `tools:` flow-list element is quoted. Mutation check confirmed |
| A05 | minor | Test leaves temp fixtures | **Accepted.** The test says "retained" by design and recursive cleanup is forbidden here |
| A06 | minor | `orchestrator-worktree` with no `orchestratorExec` may be fatal in execute-phase | **Recorded.** `dispatch-isolation` returned a value without error; no wave was run. Check before Phase 01+ execution |
| A07 | minor | Descriptor version/provenance do not describe the fork | **Recorded** in the compatibility doc |
| A08 | minor | Hook command runs from the wrong directory | **Observed to fail (ENOENT) in VER §3.** Not edited |
| A09 | minor | Overwrite paths overstated | **Corrected** in the doc. Test now also asserts the registry, model-catalog and alias layers exist |
Also added at the reviewer's suggestion: a test assertion that the descriptor has no `orchestratorExec`, a null `permissionWriter` and `writesSharedSettings: false`.

## Residual risks (honest)
- The rule defects N01–N07 were fixed by the orchestrator. Without round 3 they would be unreviewed.
- The reviewers' model identity is the launcher's report, not the agents' own confirmation.
- The reviews read documents; none exercised an implementation, because none exists.
- The coverage example mixes a real baseline with a synthetic incoming file. It is labelled that way.

## Round 3
Written after round 3 returns. If this heading has no content below it, round 3 has not been recorded.
