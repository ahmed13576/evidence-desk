VERDICT: NEEDS_CHANGES

Round 7, fresh, very narrow, read-only. Repo /projects/sandbox/evidence-desk, branch kiro/phase-00-planning, HEAD a8af756 (the V01-V09 repair commit). Judged on the current text; 00-REVIEW.md dispositions were not trusted. Used git, grep, python3 (matrix tally) and `node --test` on Node 24.22.1 (13 of 13 pass). Only this report was written.
Tally: 0 blocker, 1 major (W01), 3 minor (W02 to W04). V01 to V09 hold in substance.

## (a) Round 6 findings V01 to V09
| ID | Verdict | Current text checked |
|---|---|---|
| V01 | RESOLVED | LC §4 `candidateSetFingerprint` = SHA-256 of RFC 8785 JSON of sorted, unique `normalizedValue` strings, mm, fixed decimal at 0.01, numeric sort; raw value and unit excluded. Example 36 (`0.7874 in` vs `20.00 mm` current, `0.787 in` stale). Example 18 narrowed |
| V02 | RESOLVED (residual W02) | `identityItems` in the snapshot; item 6 compares sets; "every confirmed comparison counts"; example 37 |
| V03 | RESOLVED | LC §1 says eventId is unique within a lineage and `(caseId, eventId)` is only the storage key; §4 and §6 agree; §6 bundle reader rejects a duplicate `eventId`; example 38 |
| V04 | RESOLVED | requirements.md R7.4, D25, REQUIREMENTS.md R7 row and design.md line 74 each list candidate values, mapping slice, decisions and identity items |
| V05 | RESOLVED | LC §4 item 4: only the effective interpretation's rows yield candidates; re-selecting an earlier mapping is a Phase 01/02 decision |
| V06 | RESOLVED | LC §5 first bullet says `ReturnReviewed` (reject or accept) clears "return conflicts noted"; example 39 |
| V07 | RESOLVED | A3 cell no longer says "round 4"; D3 and §H say "R01 to R06"; no `R0x` in the matrix or `matrix-source.py` |
| V08 | RESOLVED | 00-01-PLAN task 00-01-3 and the exit-gate row say the recheck is round 7 (packet R06) |
| V09 | RESOLVED | Deadline doc heading, table and matrix A10 all use 20:18 UTC and 49 h 41 min |

## (b) New findings
| ID | Sev. | File and section | Counterexample or reasoning | Expected fix |
|---|---|---|---|---|
| W01 | major | LC §4 "Evaluation" ("recomputed on import, on every render of the return"); §5 first bullet ("stale-review returns"); example 17 | No text ends evaluation when a return is reviewed. Packet P1 at A5 is exported, then return R1 arrives with a new 19.50 mm observation. The reviewer accepts R1. R1 now adds a candidate to A5 (item 2) or a key (item 1), and R1's own snapshot does not hold it. On the next render R1 is "stale: candidate set at A5 changed" because of its own acceptance. §5 lists "stale-review returns" as a blocker without "awaiting", so after accepting any return that adds evidence the "No blockers in N selected records" sentence can never appear (R11.1, R11.5). Example 17 says R2 goes stale when R1 is accepted and is silent on R1. Example 39 clears the conflict blocker only. Accepted and rejected returns are never defined as final | State that evaluation applies only to a return in `received` or `stale-review` state. `ReturnReviewed` (accept or reject) ends it and stores the causes shown and acknowledged in the event, so later changes never relabel a reviewed return. Say a return's own acceptance is not a change to itself. Change §5 to "returns awaiting review (current or stale)" only, and delete the separate "stale-review returns" entry or add "unreviewed". Add example 40: accept R1 adding 19.50 mm → R1 shows Reviewed and no cause, R2 stale, handoff readiness lists only R2 |
| W02 | minor | LC §4 snapshot `identityItems` and item 6; §3 "Identity changed" row | The text never defines an item's ID or "confirmed". Two `ComparisonConfirmed` events over the same pair (the lifecycle table allows more than one) both yield "Reading_ID 920 moved A5 to A6". If the ID includes the comparison event, the second adds an item and every return at A5 goes stale with no new evidence, against R7.4 "SHALL NOT". "Confirmed" may mean "from a confirmed comparison" or "resolved by a reviewer". Under the second reading a reviewer resolving the item after export makes it "disappear" and stales every outstanding return | Define `identityItemId` = SHA-256 of RFC 8785 JSON of `{anchor, fromObservationKey, toObservationKey}`, independent of the comparison event. Define the set as every item produced by any confirmed comparison, whatever its review state. A reviewer's resolution is not a change. Add an example: same pair compared twice, and an item resolved after export → **current** |
| W03 | minor | 00-EXIT-MATRIX A3, E11, I8, I13; STATE.md header; requirements.md amendment record; 00-01-PLAN task 00-01-3 | Round 6 is recorded (NEEDS_CHANGES, 00-REVIEW.md) but these cells still say "round 6 pending", "closes with the round 6 recheck" or "rounds 4 and 5 NEEDS_CHANGES ... pass not yet recorded", and the plan says "Rounds 1 to 5 run". The packet is now round 7 | Rewrite the cells and STATE to "round 6 NEEDS_CHANGES (V01-V09 repaired); round 7 recheck of LC §4" and regenerate §H from `matrix-source.py` |
| W04 | minor | LC §4 fingerprint paragraph; examples 22 and 24 | "Rows the return cites are covered separately by comparison item 5": the packet's `sourceRefs` are the cited rows. Return v1 has no cited rows. Example 22 says "different digest" and example 24 says "`packetDigest` not matching". The validation order separates the content digest (raw file bytes) from `packetDigest` | Say "rows the request cites". Write "different content digest" in 22 |

Attack lines. (1) Value-only fingerprint: `19.994 mm` and `19.99 mm` both normalize to 19.99 and give one candidate. That matches LC §2 and R2.1 and is not new. A key added or a different normalized value changes it, and a set that changes and changes back is current. No contradiction found with R3.5. (2) eventId: a restore copies events, so a lineage holds one event per ID. A duplicate inside one `events[]` is rejected (§6, example 38). No conflict with §1 or "namespaced by case". (3) Noted conflicts: the clear path matches the "Not relevant" list. A noted file adds no candidate until accepted, and accepting it then fires items 1 or 2 for other packets. (4) Examples 1 to 39 are contiguous. Apart from W01, none contradicts R3.3, R7.2 to R7.6, R8.3, R8.6, R10, R11.1 or R11.5. Examples 16 and 33 to 35 and the "Not relevant" list agree.

## (c) Matrix check
- Recounted by script from the rows before §H: 91 rows, 91 unique IDs. MET 58, PARTIAL 15, PENDING 7, N/A-P0 7, OWNER 4. The 26 non-MET, non-N/A rows match §H in order and in status. §H header counts match.
- A3, A8, E10, E11, G4, I13 are PENDING and I8 is PARTIAL, as required.
- C4 is MET on "39 acceptance examples". W01 is a gap in that text, so C4 should read PARTIAL until W01 is repaired and rechecked.
- Matrix prose is stale on round 6 (W03).

## (d) Can a PASS here let A3, E11, G4, I8, I13 be marked met?
This report is NEEDS_CHANGES, so no row closes on it. W01 needs a text repair in LC §4 and §5 plus one example, and W02 needs a one-sentence definition. Neither needs an owner decision. After they are repaired, a fresh recheck of those clauses with no blocker or major would let A3, G4, I8, I13 and E11 be marked met, and C4 stay met. A8 and E10 close only at the final commit. The owner-side gates stay open whatever the verdict. A review cap is not a pass.

RESULT: NEEDS_CHANGES
