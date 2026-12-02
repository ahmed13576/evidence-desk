# Phase 00 review and dispositions
Three independent read-only reviews, each in a separate context. Raw reports are kept verbatim in this folder.
| Round | Reviewer | Revision | Report | Verdict |
|---|---|---|---|---|
| 1 | `gsd-plan-checker`, workflow wf_21c91a01271f2a4b; model "auto", not observable | working tree over 79e4271 | 00-REVIEW-RAW.md | NEEDS_CHANGES: 0 blocker, 9 major, 9 minor (F01–F18; counted from the report's table) |
| 2a | fresh `wf-design-reviewer`, wf_fd9022bd1ef18538; launcher reported `claude-sonnet-5.5`, effort high | e2182cb | 00-REVIEW-FINAL-DOCS-RAW.md | NEEDS_CHANGES: 0 blocker, 8 major, 8 minor (N01–N16); reopened 18: 14 resolved, 4 partial |
| 2b | fresh `wf-code-reviewer` on the Kiro adapter, wf_03a15bcfbcb38af1; same launcher report | e2182cb | 00-REVIEW-ADAPTER-RAW.md | PASS: 0 blocker, 0 major, 9 minor (A01–A09) |
| 3 | fresh `wf-design-reviewer`, wf_35e0490024bacbf9 | 25b10b4 | 00-REVIEW-ROUND3-RAW.md | NEEDS_CHANGES: 0 blocker, 4 major, 5 minor (R01–R09) |
Limit: the runbook caps review/repair at two loops. Here: one initial review, then fix loop 1 (checked by rounds 2a and 2b), then fix loop 2 (checked by round 3). Fix loop 2's own repairs are not re-reviewed; what remains is reported to the owner and not iterated.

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

## Round 3 (final loop; the runbook caps review/repair at two loops)
Reviewer: fresh `wf-design-reviewer` session, wf_35e0490024bacbf9, launcher-reported `claude-sonnet-5.5`, on commit `25b10b4`. Raw report: 00-REVIEW-ROUND3-RAW.md. **Verdict NEEDS_CHANGES: 0 blocker, 4 major (R01–R04), 5 minor (R05–R09)** (counts from the report's table). It confirmed N01, N03–N11, N13, N15, N16 and F14 resolved; N02, F07 and F10 partial. It recomputed my coverage numbers (397, 23, 17, 171, 226) and found them correct, and confirmed 9 of 10 sampled MET rows.
I checked the reviewer's claims before acting. R01, R08 (22 non-MET rows, 7 N/A-P0) and D3 (packets not committed) are accurate. I disagree with one detail: the descriptor assertions use `node:assert/strict`, where `equal` is strict, so they are not loose.
| ID | Sev. | Issue | Disposition |
|---|---|---|---|
| R01 | major | REQUIREMENTS R7 row kept the old per-point staleness rule | **Fixed** (row now matches LC §4) |
| R02 | major | `baseRevision` undefined relative to the export event; stale is routine; Accept-from-stale unspecified | **Fixed in LC §4.** `baseRevision` is the export event's resulting revision. Stale review is stated as a normal non-blocking state; Accept needs acknowledgement of the cause label. Making unrelated activity not stale would need an owner amendment of R7.4, which is **offered to the owner as a question, not applied** |
| R03 | major | Restored case revision numbering undefined | **Fixed.** Restored case continues the original's sequence; pre-export returns are labelled "case restored since the request" |
| R04 | major | Cross-case duplicate race, differing digests, re-imported conflicts, lookup order, cross-browser limit | **Fixed in LC §6/§4.** Unique-key index written in the same transaction; conflicts detected by packetId across cases; re-import of a noted conflict appends nothing; current case checked first; cross-browser duplicates declared undetectable |
| R05 | minor | Dead end after "already received in case A" | **Fixed.** The message names where the return lives |
| R06 | minor | Canonical JSON undefined; mismatch outcome; date edge cases | **Fixed.** RFC 8785 (checked at rfc-editor.org); recompute and reject on mismatch; every row must match the confirmed format; preview shows the canonical date |
| R07 | minor | `originalEvidenceRef` undefined; no digests on packets/returns in the bundle | **Fixed** |
| R08 | minor | §H omitted N/A rows; stale A3/E11 text; status vocabulary | **Fixed.** §H states which rows it excludes; statuses refreshed; D7 now MET |
| R09 | minor | VER named an uncommitted state; mutation claim unrecorded | **Fixed.** VER corrected; `evidence/mutation-check.sh` and its real output are committed |
Also: D3 downgraded to PARTIAL because the delegation packet text is not in the repo.
**These fixes are not independently re-reviewed.** The loop cap is reached. The owner can accept them or grant one more review pass.

## Final standing
No blocker in any round. Round 3 judged that none of its findings blocks closing Phase 00 *as described* (open, with owner gates). Phase 00 is still **not closed**, for the owner gates in STATE, not for review reasons.
