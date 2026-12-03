NEEDS_CHANGES 2 3

# Phase 00 closeout review (packet C07)
Reviewer: gsd-verifier, dispatched under packet C07. Reviewed commit `ce2603156b79330b3b54bc1da43b12c7ab15dd07` against `0e87f50` (`git diff 0e87f50 ce26031`, 18 files). Branch `fix/phase00-local-reconciliation`, tree clean at review start. Scope: the six checks in C07 and nothing else. Settled decisions D25 to D28 and D31 to D33 were not reopened.

## Independent checks run by this reviewer
- `node --test` on Node v24.22.1: 14 tests, 14 pass, 0 fail. This matches `evidence/closeout/node24-suite.txt`.
- `python3` render of `matrix-source.py` compared with `00-EXIT-MATRIX.md`: identical. The generator and the committed matrix agree.
- The personal agents at `/projects/.kiro/cloud-cache/resolved/config/user/agents/` hold 35 files. js-yaml (`/opt/kiro-agent/node_modules/js-yaml`) parses all 35 frontmatters. `cmp` shows `gsd-verifier`, `gsd-code-reviewer` and `gsd-code-fixer` are byte-identical to `.kiro/agents/`, each with `tools: ["read", "write", "shell", "@mcp"]` on line 4.
- Both personal hooks (`Replay tests after source edits.json`, `replay-tests-after-task.json`) have `enabled: false`.
- My own file-read call on `/var/lib/docker/evidence-desk-canary-nonexistent.txt` was refused with "deny fs_read matching ... /var/lib/docker ... Source: /projects/.kiro/settings/permissions.yaml". That is the same refusal VER 7.3 reports for C01 to C03.
- `/projects/sandbox/.scratch-canary-2026-12-03/reviewer-canary.txt` contains `CANARY gsd-code-reviewer 2026-12-03`.
- The scratch repo `/projects/sandbox/.scratch-gsd-exec-2026-12-03` has HEAD `4132d48` with five commits after `adc0f90`, in test/feat pairs, which matches C05. `01-VERIFICATION.md` there says `status: passed`, `5/5`, which matches C06.
- Packet mtimes come before their effects: C04 at 14:30:09 and the canary at 14:30:21, C05 at 14:33:32 and the first executor commit at 14:34:20. This supports "saved before dispatch". Git cannot prove it, because all packets arrived in one commit.
- The workspace hook file is byte-identical to `evidence/closeout/hook-config-workspace-parent.json`.
- Refused by the session safety check, so not verified by me: reading `permissions.yaml` through the shell, and running `init execute-phase` / `init verify-work` in the scratch project. I did not retry either.

## 1. Changed rows against their cited evidence
| Row | New status | Cited evidence contains the claim? |
|---|---|---|
| A6 | MET | Yes. VER:40-41 and VER 7.2 show dispatch of gsd-planner and gsd-plan-checker, and of the verifier, reviewer, fixer and executor. docs/GSD-CLOUD-COMPATIBILITY.md:43 says "`validateCapability(runtimes.kiro)` returns four errors". |
| A10 | MET | Yes. `evidence/deadline-source.txt`:5 says "submit by December 4 at 2:00 PM PT" and line 6 gives "= 2026-12-04T22:00:00Z". The deadline file, line 2, marks the hours figures as historical. |
| A12 | MET | Yes. DECISIONS.md:47 (D31) and the deadline file, line 2. See MINOR m4 on wording. |
| B6 | N/A-P0 | The rationale holds, see section 2. See MINOR m3. |
| D2 | MET | The claim is true, and I verified it myself (above). The cited source is weak: the "PROBE-OK (packets C01 to C03)" results are not in the packets, which hold only the prompts. They appear only in the VER 7.2 table. MINOR m1. |
| D3 | ACCEPTED | Yes. delegation-packets/README.md:8-10 says "**Not saved and not recoverable.** ... I will not re-type it from memory". DECISIONS.md D33 matches. |
| D4 | MET | Partly. Launcher-reported `claude-opus-5.5` appears only in VER 7.2 prose. The statement "GSD returns empty model IDs" (VER 7.1) has no raw output in `evidence/closeout/gsd-checks.txt`, which records only compat, identity, roadmap and config. MINOR m2. |
| D6 | MET | Yes, with limits disclosed. VER 7.3 lists the parent and child read refusals, shell access to the denied path, and the reviewer canary write. My own refusal reproduces the read-deny half. The configured `fs_write` deny on permission files was not exercised on a child. Testing it would mean writing a permission file, so the omission is defensible, but the row does not say it was left untested. That gap is covered by m6. |
| E7 | MET | The trigger output exists on disk, but **it is not in the commit**. See BLOCKER B1. The config copy is committed and identical. The statement that the repo hook "fails closed" is an inference from "no observable run" (MINOR m7). |
| E9 | MET | The cited runs exist and I corroborated them in the scratch repo. The level of the claim is mislabelled. See MAJOR M3. |
| G3 | MET | Yes. gsd-checks.txt:4-7 shows `"version": "1.19.0"` with `identity exit=0`, and lines 8-128 list phases 1 to 7 with `roadmap exit=0`. The unsupported installation limit is carried by I2 and I3 (MET), which is a disclosed supported boundary, not a waiver. |
| G10 | MET | Yes. DECISIONS.md D32. |
| I5 | MET | Yes, as D2 (verified independently). |
| I6 | MET | **No.** The row requires "commit a redacted extract". The extract that VER 7.4 cites is ignored by Git and was not committed. BLOCKER B1. |
| I9 | MET | As E9. MAJOR M3. |
| I10 | MET | As D6. |
| I12 | ACCEPTED | As D3. |

## 2. B6 reclassification
The reclassification is sound and does not silently waive a Phase 00 duty. The Phase 00 part, the visual system table and its rule, exists at docs/DESIGN-CONTRACT.md:18-30, and line 30 says "Actual token values require rendered contrast verification." Tokens that no build has created cannot have their rendered contrast measured. The later duty has owners: the B6 row names P01 and P02, and row B12, the per-UI-phase finish gate (N/A-P0, P01 to P06), already lists contrast. Starter contrast was measured (VER:101, "text 10.82:1"). One defect remains: the Type column still says `P` (MINOR m3).

## 3. ACCEPTED rows
D3 and I12 disclose the gap narrowly. The matrix header defines ACCEPTED as "a disclosed gap the owner accepted in writing ... it is not evidence that the duty was done". D33 says the packets "are never re-typed or described as recovered". README:8-10 names the three missing packets, gives the reason, and points to the surviving reports. Nothing implies recovery. P01 to P03 are labelled "Reconstructed" at README:6-7.

## 4. Contradictions between files
- **STATE vs STATE Execution policy, about authorization (BLOCKER B2).** STATE.md:17-24 authorizes Phase 01 on `fix/phase00-local-reconciliation`. Other lines in the same file contradict that. Line 3: "Mode: PHASE 00 ONLY". Line 6: "Session branch: kiro/phase-00-planning". Line 85: "no Phase 01 authorization". Line 90: "no Phase 01 work is authorized".
- **STATE status sections vs matrix (MAJOR M1).** STATE.md:57-68 still lists as open gates rows that the matrix now marks MET or ACCEPTED: D2/I5, E7/I6, G10, A12, D6, and D3/I12 ("Owner accepts or waives"). Line 68 gives the closure rule as "MET or N/A-P0", but the matrix closure rule (H, last line) adds ACCEPTED. Line 74 "Not verified" still lists "dispatch of the three repaired agents, parent/child permission enforcement, ... which copy of a named agent definition the platform loads". VER 7.2 and 7.3 now record all three. Line 2 says "third Phase 00 run", and line 55 says "00-VERIFICATION (sections 1 to 6)". Line 77 describes `/projects/sandbox/.kiro/hooks/phase00-stdin-probe.json`, which no longer exists. STATE does not mention the new workspace hook at all, although it is a security-relevant setup change.
- **Matrix rows vs matrix row I8, about review status (MAJOR M2).** A3 (matrix:13) says "The round 8 repairs are **not rechecked**". I13 (matrix:128) says "recheck of round 8 repairs not run". E11 (matrix:83) says "closes with the next recheck after round 8". All three contradict I8 (matrix:123) and 00-LOCAL-POLICY-B-REVIEW.md:3: "This verdict covers the policy B amendment and round 8 findings V01 and V02".
- **DECISIONS vs the deadline file (MINOR m4).** DECISIONS.md:47 says "Options B and C ... are not applied". 00-DEADLINE-AND-RELEASE-CUT.md:2 says "none of options A, B or C below is applied". Option A, keeping the scope and not targeting the deadline, is not a cut, so the two texts differ on whether the contest deadline is still targeted.
- **tasks.md (MINOR m5).** tasks.md:10 says "End-to-end native planning not run", but VER:130 and VER 7.2 now record a scratch planning loop plus execute and verify.
- The requirements amendment record (requirements.md:107), D25 and matrix I8 agree with each other.

## 5. Workspace hook security
Hook: `/projects/sandbox/.kiro/hooks/evidence-desk-tests-after-save.json`. Helper: `scripts/run-tests-for-saved-file.sh`.
- **Tests for a file outside this checkout: no.** The matcher is anchored to `^/projects/sandbox/evidence-desk/(?:src|test|tests)/`. A path that matches the prefix but escapes it, such as `.../src/../../other/...`, a symlinked directory, or a nested repository, reaches helper lines 30-39. Those lines canonicalize both the saved file's Git root and the helper's own root with `pwd -P` and exit 2 when they differ, before any package, lock or npm step. The Linux test "a sibling repository save is refused without tests or lock writes" passes (node24-suite.txt:12).
- **Attacker-chosen helper: no, beyond trust in the checkout.** The helper path is absolute and fixed, with no discovery or glob. The remaining trust is inherent: anyone who can change this checkout's working tree (helper or `package.json` `test` script) controls what runs. The prepended PATH entry is a fixed root-owned Node directory.
- **Saved path interpolated into a shell command: no.** The command string contains no event data. The payload arrives on stdin, is parsed by `node -e` with `JSON.parse`, and is only used quoted (`"$file"`, `"$dir"`). The test "shell metacharacters in the saved path are data, not commands" passes (node24-suite.txt:11).
- Minor operational points are listed in m6 below.

## 6. Unsupported claims
I found no claim of security isolation (VER 7.3 says "No security isolation is claimed", and D6 says the same). I found no claim of upstream certification, installation support or artifact staging (VER 7.1 and 7.5), no owner UAT claim, and no native Windows claim (VER 7.5). VER 7.2 says the `(cloud)` catalog label means "the platform reports the personal definition as the source". That is stated as a platform report, and I could not observe the catalog. The two unsupported statements I did find are m7 (repo hook "fails closed") and the D4 empty-model claim (m2).

## Findings
| ID | Class | File:line | Finding | Fix (one sentence) |
|---|---|---|---|---|
| B1 | BLOCKER | 00-EXIT-MATRIX.md:121 (I6), :79 (E7); 00-VERIFICATION.md:166; .gitignore:6 | I6 is MET, but the PostFileSave trigger output it relies on (`evidence/closeout/hook-trigger-postfilesave.log`) matches `*.log` in `.gitignore` and is not in ce26031. The only committed trigger extract is the historical Node 22 shim run. | Commit the log as a non-ignored redacted extract (for example `hook-trigger-postfilesave.txt`), and cite that path from VER 7.4, E7 and I6. |
| B2 | BLOCKER | .planning/STATE.md:3, :6, :85, :90 | STATE contradicts its own Execution policy item 4 about what is authorized and which branch is the session branch. | Update the header lines 2-8 to item 4 and branch `fix/phase00-local-reconciliation`, and mark the 2026-12-03 local sections (lines 82-90) as historical, superseded by item 4. |
| M1 | MAJOR | .planning/STATE.md:2, :55, :57-68, :74, :77 | Open gates, the closure rule, "Not verified" and "Scope boundaries" are stale against the matrix and VER 7. The new workspace hook is not recorded. | Regenerate Open gates from matrix section H, use the closure rule that includes ACCEPTED, move the items VER 7.2 and 7.3 now verify out of "Not verified", and record the workspace hook and the scratch folders it and the canary use. |
| M2 | MAJOR | 00-EXIT-MATRIX.md:13 (A3), :83 (E11), :102 (G4), :128 (I13); matrix-source.py matching rows | These rows say the round-8 repairs were never rechecked, which contradicts I8 and 00-LOCAL-POLICY-B-REVIEW.md:3. | Edit these rows in matrix-source.py to cite 00-LOCAL-POLICY-B-REVIEW.md (V01, V02) and this closeout review as the recheck, then regenerate. |
| M3 | MAJOR | 00-EXIT-MATRIX.md:81 (E9), :124 (I9); 00-VERIFICATION.md 7.2 | I9 requires keeping "CLI init, named dispatch, end-to-end" separate. The new evidence is named dispatch with the orchestrator sequencing the executor and the verifier. The native execute-phase workflow (init, waves, state updates) did not run, and the executor reported that `advance-plan`, `update-progress` and `requirements.mark-complete` did not apply. | Label the E9/I9 evidence by level (named dispatch, orchestrator-sequenced, not the native execute-phase workflow), and record that Phase 01's first execute step must check those three state verbs on real plan files and stop if they fail. |
| m1 | MINOR | 00-EXIT-MATRIX.md:62 (D2) | The PROBE-OK results are attributed to "packets C01 to C03", but the packets hold only prompts, and no raw replies are committed. | Cite VER 7.2 and the run IDs instead of the packets, or commit the raw replies. |
| m2 | MINOR | 00-VERIFICATION.md:143; evidence/closeout/gsd-checks.txt | The empty `executor_model` and `verifier_model` claim has no raw output. | Append the raw `init execute-phase` / `init verify-work` model fields to gsd-checks.txt. |
| m3 | MINOR | 00-EXIT-MATRIX.md:32 (B6) | The Type is still `P` while the status is N/A-P0. | Set the Type to `F`, or cite B12 as the owning finish gate. |
| m4 | MINOR | .planning/DECISIONS.md:47; 00-DEADLINE-AND-RELEASE-CUT.md:2 | The two files differ on whether option A is "not applied". | Use one wording in both files, saying whether the 2026-12-04 deadline is still a target. |
| m5 | MINOR | .kiro/specs/inspection-replay-lab/tasks.md:10; .planning/DECISIONS.md:52-57 | The T00 note and "Open inputs" are stale. Design references and the next implementation scope are now decided. | Add dated notes that point to VER 7 and D31-D33. |
| m6 | MINOR | /projects/sandbox/.kiro/hooks/evidence-desk-tests-after-save.json:12, :11; 00-EXIT-MATRIX.md:66 | `timeout` sits inside `action`, while the repo and personal hooks put it at hook level. If the schema ignores it there, the helper's 120 s stale-lock assumption may not hold. All output goes to a scratch log, so a failed run is invisible in the session, and the hook breaks silently if that folder is removed. D6 does not say the configured `fs_write` deny was left untested on children. | Move `timeout` to hook level, consider `tee` so the result is visible, and add "write-deny not exercised on children" to D6's limits. |
| m7 | MINOR | 00-EXIT-MATRIX.md:79 (E7); 00-VERIFICATION.md:166 | "The repo hook's relative helper path fails closed" is an inference. What was observed is no run at all, and whether the repo hook loads in this layout is unknown. | Reword to "no run observed; whether the repository hook loads in a parent-rooted workspace is not observable". |
| m8 | MINOR | delegation-packets/README.md:16 | The explanatory paragraph sits inside the table, so the R06, R07 and C01-C07 rows render outside it. | Move the paragraph below the last table row. |

## Closure status (information only, not a verdict on T00)
Even after these fixes, matrix section H still has PENDING or PARTIAL rows: A3, A8, A9, E6, E10, E11, G4, G13, I13 and I14. Under the generator's closure rule T00 cannot be checked, and SUMMARY and LEARNINGS must not be written, until those rows are resolved with evidence.
