VERDICT: NEEDS_CHANGES

Round 3 recheck of `git diff e2182cb 25b10b4`. Read-only. Baseline: branch kiro/phase-00-planning, commit 25b10b4, clean tree. I ran only git/grep/python3 and the two permitted Node 24.22.1 commands. Earlier reports are not trusted. Each verdict is from the current text.
Result in one line: 0 blocker, 4 major (R01–R04), 5 minor (R05–R09). All are contract-text defects. The author's N01–N16 fixes are mostly in place. The majors are gaps in or around the new rules.

## (a) Items from task 1
| ID | Verdict | File and section checked |
|---|---|---|
| N01 | RESOLVED | LC §4 "Write-conflict token", LC §6 two-tab row, D22, REQUIREMENTS R8 row, 00-REVIEW. Every mismatch is rejected and no rebase exists anywhere. `grep -i rebase` finds only these explanatory mentions. The sibling R7 row still carries the old staleness rule (R01). |
| N02 | PARTIALLY | LC §6 "Restore ID policy", §4. The cross-case (packetId, digest) index exists and "already received in case X" is specified. Atomicity, conflict handling and lookup order are unspecified (R04). |
| N03 | RESOLVED | LC §6 "Portable case bundle v1". `requestPackets[]`, `returns[]` (including conflict and unreviewed files), `expectedScope?`, `issuedHandoffs[]` and the ancestor chain are all listed. Gaps in revision numbering after restore and in per-item digests are R03 and R07. |
| N04 | RESOLVED | LC §5 handoff package lists decisions and corrections with fields. Acceptance test: manifest plus decisions reproduces the current value. Examples deferred to Phase 05, which the text states. |
| N05 | RESOLVED | LC §4 packet `allowedMeasurementTypes[]`; return observation requires `measurementType` from that set; a disallowed type is rejected with a report. |
| N06 | RESOLVED | LC §2 canonical `YYYY-MM-DD` from the format confirmed at intake, with the `2026-03-15` / `15/03/2026` example. Residual edge cases are R06. |
| N07 | RESOLVED | LC §2 "Display identity travels with the hash"; LC §4 packet and return fields. What happens when the clear text and the hash disagree is R06. |
| N08 | RESOLVED | LC §3 acceptance example. My recomputation matches every number (section c). |
| N09 | RESOLVED | LC §8, 00-01-PLAN intro and gates, 00-CONTEXT table, tasks.md T00, ROADMAP Phase 00 status, D07, D20. PREFLIGHT is labelled historical. No file still says config.json is absent. |
| N10 | RESOLVED | docs/KIRO-EVIDENCE.md pass 1 and pass 2. It records the hook (3 firings, ENOENT action, logs uncommitted) and the Node 24 set. I count 12 `n24-*` and 2 `p00n24-*` PNGs, which matches. Codex and Kiro work are separated. |
| N11 | RESOLVED | LAY header now cites REF and the unapproved pair, and says no prototype was built. |
| N13 | RESOLVED | EXIT-MATRIX §H, counted both ways in section (c). A3, A8, D7, E11, E10 are listed. "MET with deviation" and "See §H" are gone. Nit in R08. |
| N15 | RESOLVED | LC §6 "Proposed bounds": 5 MiB / 10,000 rows, 256 KiB / 200 observations / 2,000 characters, 20 MiB, with rejection wording and "to be measured". The CSV figures agree with design.md. |
| N16 | RESOLVED | EXIT-MATRIX A11 is OWNER, §H and STATE gate 4. |
| F07 | PARTIALLY | Restore-as-new-case and ancestor acceptance work for the clean-browser case through the bundle. Revision numbering of the restored case (R03) and the cross-case duplicate guard (R04) are open. |
| F10 | PARTIALLY | The write path is now fixed (N01). The return path is literal R7.4 ("case revision later than baseRevision"). It has no defined exit from stale-review and no rule for the export event's own revision bump (R02). REQUIREMENTS R7 row contradicts it (R01). |
| F14 | RESOLVED | R4.1 decisions: LC §5. R1.3 quarantine with physical line: LC §2. R5.3 and R12.4: LC §7. R11.4 exclusions: LC §5. REQUIREMENTS rows R1, R4 and R12 cite them. |
| N12 | Honest | Open and not closed. STATE says a commit cannot contain its own hash and shows a "next commit" placeholder. VER line 3 still says the SHA is "recorded in STATE", which only becomes true after the final commit. VER also still describes the tested state as "290d1c8 plus uncommitted fixes", but those fixes are now committed (R09). |
| N14 | Honest | Open and not closed. REF says no screenshot is committed. EXIT-MATRIX B1, G1 and STATE gate 1 say owner selection alone does not close it. `evidence/` holds no reference image. |

## (b) New findings
| ID | Sev. | File and section | Counterexample or reasoning | Expected fix |
|---|---|---|---|---|
| R01 | major | .planning/REQUIREMENTS.md, R7 row | The row still says "stale only on point effective revision". LC §4 says stale whenever the case revision is later than `baseRevision`. N01 fixed the R8 row but left this one. A Phase 04 plan built from the index would test the opposite rule. | Reword: "stale when case revision > baseRevision; point effective revision only labels the cause". |
| R02 | major | LC §4 "Stale returns"; §1 Request row | (1) `RequestExportRequested` is an event, so it raises the revision. If `baseRevision` is the revision when the packet was drafted, every return is stale on arrival. If it is the revision after the export event, the packet file is written before that revision exists. Neither is specified. (2) After any unrelated edit, or after any other return is received (`ReturnReceived` is an event), every outstanding return is stale. That follows R7.4 literally, so the F10 complaint now stands as a labelling rule. (3) No rule says whether a reviewer may Accept from stale-review. §1 offers accept, reject or leave open without a stale exception. As written the state may be a dead end. | Define `baseRevision` as the resulting revision of the export event, assigned inside the same transaction. State that stale-review returns can be accepted only after the reviewer acknowledges the "this point changed" or "elsewhere only" label. Add a test: unrelated edit, then return, which is stale-labelled and acceptable. |
| R03 | major | LC §4 stale rule vs §6 restore; bundle v1 | Restore appends `CaseRestored` and keeps event IDs. The revision numbering of the restored case is not defined. If numbering restarts, A@5 packet P has `baseRevision` 5 and B is at revision 1 or 2. "Case revision later than baseRevision" is false, so a return to a case that has since changed looks fresh. That contradicts R7.4. If numbering continues from A, B's first revision after restore already exceeds every pre-export `baseRevision`, so every pre-export return is stale, with no point-level explanation. | Specify that the restored case continues A's revision sequence. `CaseRestored` takes the next number. State the resulting stale labelling for pre-export packets, and add the test to Phase 05. |
| R04 | major | LC §4 duplicate rule; §6 "Restore ID policy" | (a) Race: tab 1 imports return R into case A and tab 2 imports R into case B. The commits go against different case revisions, so neither is rejected, and R lands in both. §6 gives the index no atomicity or uniqueness. (b) The check keys on (packetId, digest). The same packet with a different digest imported into B, when A already holds R, finds no match in B's index, so two contradicting returns exist across cases with no `ReturnConflictNoted`. (c) Re-importing a file that was already noted as a conflict has no stated outcome, so it can append a second `ReturnConflictNoted`. (d) Restoring a bundle that contains R puts R in a second case. The lookup order (current case first) is not stated. (e) The index is per browser origin. Cross-browser duplicates cannot be detected and the text does not say so. | Make the index a unique-key store written in the same transaction as the event. Conflict detection is by packetId across cases. The index also records conflict files. The lookup reports the current case first. Add "different browser: not detectable" to the limits. Test: two tabs, two cases, same file. |
| R05 | minor | LC §4 vs §6 recovery path | After N02, return R held by A is refused in restored case B with "already received in case A". The user has no way to get R into B, which still needs the evidence. | State the path ("restore a newer bundle of A" or "open case A") in the message. |
| R06 | minor | LC §2 key canonicalization | (1) "Canonical JSON" is not defined (key order, escaping, separators). Two implementations hash differently. (2) For the "clear text must agree with the hash" check, the recomputation rule (NFC and trim applied to the clear text) and the failure outcome (reject, or warn) are not stated. (3) A mixed-format date column, two-digit years, and date-times present in the source are not covered. "Ambiguous" has no meaning once the format is confirmed. `03/04/2026` is deterministic only if the confirmed format applies to every row. (4) The intake preview is not required to show the parsed canonical date, so a wrongly confirmed format is easy to miss. | Pick RFC 8785 or an exact serialization. State "recompute from clear text; mismatch is a rejection report". Quarantine any row that does not match the confirmed format. Require the preview to show the canonical date. |
| R07 | minor | LC §4 Return v1 and §9; bundle v1 | R7.5 requires original evidence preserved verbatim. The schema has only `originalEvidenceRef?` with no definition, and §9 puts attachments first on the cut list. The 256 KiB file bound has no stated relation to attachments. The bundle lists no digests for `requestPackets[]` or `returns[]`, though the reader rejects "any digest that does not match". | Define `originalEvidenceRef` (text reference or embedded bytes, with a limit). Add a digest field to each packet and return entry. |
| R08 | minor | EXIT-MATRIX §H | §H says "Rows that are not MET ... none is hidden". It lists 22 rows. Seven N/A-P0 rows (B4, B5, B12, E12, F2, F6, G5) are not listed, and B12/F2/G5 carry compound status text outside the stated vocabulary. A3 and E11 still say the final review "has not run" although rounds 2a and 2b ran. | Say "not MET and not N/A-P0", or list those rows. Normalize the status cells. Refresh A3 and E11 to name the rounds. |
| R09 | minor | 00-VERIFICATION line 3; 00-REVIEW A03/A04 | VER still says "290d1c8 plus the uncommitted test-environment fix", which is committed in e2182cb. 00-REVIEW says mutation checks confirmed the new guards fail, but no log or command is in the repo. I did not re-run them, because that needs edits. | Update VER's tested-state line. Commit the mutation commands and outputs, or mark the claim as unrecorded. |

## (c) Numbers, spot checks and test results
Recomputed from data/pudar-wbt-s6.csv with python3 (csv module, `Measurement_Date` year):
- 420 rows; 40 distinct `Grid_Position`; SHA-256 prefix `8c26e56b4063` matches C9.
- Before 2025: **397**. In 2025: **23** (latest date 2025-05-26). The 23 fall at **17** of the 40 points.
- For "listed points: the 17": earlier observations at those points **171**, at the other 23 points **226**. 171 + 226 = 397.
- Result: the LC §3 numbers 397, 23, 17, 171 and 226 are all CONFIRMED.

MET-row spot checks (10 sampled with seed 7, evidence opened):
| Row | Result | Evidence |
|---|---|---|
| C9 | CONFIRMED | Digest and counts match. LC §2 and §7 hold the bounded-permutation rule. |
| B10 | CONFIRMED | DC has "Motion by frequency", "Easing and timing rules", "Reduced motion is gentler, not absent". |
| D3 | NOT CONFIRMED (weaker than stated) | The packets are said to be "recorded in the workflow runs". None is committed in the repo. The claim cannot be checked from the repo. |
| G7 | CONFIRMED | LC §2 "P-17 invariant"; design.md lines 40 and 55. |
| A7 | CONFIRMED | No prototype exists; VER says `init` is metadata only. |
| B2 | CONFIRMED | REF has "Observations" and "Not observed" sections for both references. |
| E8 | CONFIRMED | docs/KIRO-EVIDENCE.md separates the Codex starter from the Kiro passes. |
| B7 | CONFIRMED | DC screen-contract tables and the "Phase 00 interaction specification" section exist. |
| C13 | CONFIRMED | LC §5 (FlawCheck export disabled and labelled) and §9 (cut list). |
| G6 | CONFIRMED | design.md line 55 points to LC. |
Section H count: the tables hold 74 rows: 45 MET, 22 PARTIAL/PENDING/OWNER and 7 N/A-P0. §H lists exactly the 22 non-MET, non-N/A rows (no extras). The 7 N/A-P0 rows are the gap noted in R08.

Tests, run in fresh Node 24.22.1 processes:
- `node test/gsd-kiro-compatibility.cjs`: exit 0, PASS line printed.
- `node --test`: exit 0, 3 tests, 3 pass, 0 fail (the compatibility test, the 24-order replay and the register test).
- The new guards assert what the comments claim, with one limit. The agent check covers only flow-list `tools: [...]` lines. All 35 agents use that form, so every element is checked, but a block-list agent would pass unchecked. The descriptor checks use loose `assert.equal`, so an absent `permissionWriter` also passes `== null`. The registry, model-catalog and alias existence checks are real. I confirmed that `runtime.orchestratorExec` is absent, `permissionWriter` is null and `writesSharedSettings` is false.

Other checks: no "per-point staleness" or "rebase" wording remains outside R01. No pass claim for anything unrun. Codex and Kiro attribution is clear in KIRO-EVIDENCE, 00-REVIEW and the compatibility doc. Reviewer models are reported as "launcher-reported", not confirmed. The 2a tallies (8 major, 8 minor, 14 resolved, 4 partial) match the raw report. The 2b "0 major, 9 minor" matches its raw report. I found no invented number.

## Does any remaining finding block closing Phase 00 as the author describes it (open, with owner gates)?
No. R01–R04 are text defects in a proposed contract that nothing implements. Phase 00 is already described as open with owner gates. R01 contradicts the record's own claim of consistency, so fix it before the final commit. R02–R04 should be fixed, or listed in 00-REVIEW as known open rule defects, before Phase 04/05 plan from LC. The round cap is reached, so they should be reported to the owner rather than looped again.

RESULT: NEEDS_CHANGES
