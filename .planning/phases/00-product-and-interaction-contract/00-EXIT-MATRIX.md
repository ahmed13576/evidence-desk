# Phase 00 exit matrix
Date 2026-12-02. Scope: every **Phase 00 duty** in ROADMAP, DESIGN-CONTRACT, FIELD-PRODUCT-PLAN, AGENT-ORCHESTRATION, KIRO-RUNBOOK, KIRO-AUTONOMY-PLAN and the Kiro spec (requirements, design, tasks). Nothing is waived or silently deferred.
Two kinds of rows are kept apart. **P** = preflight duty, which Phase 00 itself must complete. **F** = future implementation acceptance, where Phase 00's duty is only to have defined it with an example and an owning phase. An F row is met when the definition exists and is reviewed. It is **not** evidence that the feature works.
Status values (only these are used): **MET** (evidence cited), **PARTIAL** (what is missing is stated), **PENDING** (depends on a step not yet complete), **OWNER** (needs an owner decision or an owner-side action), **N/A-P0** (belongs to a later phase; its definition is cited). A row marked MET may carry a stated limit in its evidence cell. The **Owner of the remaining work** is the person or phase that closes the row: `Phase 00` means this run, `P01`..`P07` a product phase, `Owner` you.
Revised in the third run (2026-12-02). Earlier statuses were re-derived from the evidence below, not copied. New evidence this run: 00-VERIFICATION.md section 6, 00-PROTOTYPE-RESULTS.md, 00-DESIGN-REFERENCES.md, 00-DEADLINE-AND-RELEASE-CUT.md, OWNER-HANDOFF-agents-and-hook.md.
Evidence paths are relative to `.planning/phases/00-product-and-interaction-contract/` unless they start with `docs/`, `.kiro/` or `.planning/`. Abbreviations: PRE = 00-PREFLIGHT.md, VER = 00-VERIFICATION.md, LC = 00-LIFECYCLE-CONTRACT.md, LAY = 00-LAYOUT-ALTERNATIVES.md, REF = 00-DESIGN-REFERENCES.md, DC = docs/DESIGN-CONTRACT.md, REV = 00-REVIEW.md.

## A. ROADMAP.md, Phase 00 row and detail
| # | Type | Requirement | Status | Owner of remaining work | Evidence / gap |
|---|---|---|---|---|---|
| A1 | P | Exit evidence: spec traceability | MET | - | `.planning/REQUIREMENTS.md` maps R1 to R12 to a phase, an example and an LC section. Rounds 1 to 3 checked the R-number citations |
| A2 | P | Exit evidence: two evaluated layout alternatives (now with disposable interactive synthetic prototypes inside Phase 00, owner decision D27) | MET | - | 00-PROTOTYPE-RESULTS.md: 24 of 24 scripted runs plus 8 sensitivity runs, real browser and keyboard, Node 24 server. Chose revision-led by the pre-registered rule (93 vs 115 actions, 0 errors both). Limits stated there: synthetic, scripted driver, not a usability test, no motion exercised. ROADMAP, spec tasks, DESIGN-CONTRACT and D18 amended together |
| A3 | P | Exit evidence: adversarial plan review | PENDING | Phase 00 | Rounds 1, 2a, 2b, 3 to 8 are in 00-REVIEW.md. Docs/domain returned NEEDS_CHANGES in rounds 3 to 7 with fewer and narrower findings each time (8 major, 6, 2, 1, 2 in rounds 4 to 8); adapter/UI returned PASS in round 5. The round 8 repairs are **not rechecked**; no further round was run in this session. Row closes only on a fresh narrow recheck of LC §4 (next round) with no blocker or major with no blocker or major, and rechecked, recorded in 00-REVIEW.md as the round after round 8. A review cap is never a pass |
| A4 | P | Exit evidence: capability/version inventory | MET | - | 00-PREFLIGHT.md (first pass, historical) and 00-VERIFICATION.md sections 1 to 6; docs/GSD-CLOUD-COMPATIBILITY.md for the adapter |
| A5 | P | No unsupported platform claims | MET | - | 00-VERIFICATION.md section 5 and 6.5: each unobserved check is listed as untested. docs/KIRO-EVIDENCE.md separates Kiro work from Codex work. Windows, real zoom, screen reader, touch, headless kiro-cli, native end-to-end review and verify stay untested |
| A6 | P | Goal: chosen desk layout, domain cases and version-matched GSD setup | PARTIAL | Owner | Layout chosen (A2). Domain cases: LC sections 2 to 6. GSD setup works for planning metadata and two named agents (6.5) but is **not** upstream-certified, the descriptor fails the engine validator by design (installation unsupported), and three named agents cannot dispatch until the personal bundle is fixed (D2) |
| A7 | P | Success criterion 2: no prototype or native GSD run recorded (as originally worded) | MET | - | Criterion amended with the owner's D27: two disposable synthetic prototypes were built inside Phase 00 and a native planning loop ran in a **scratch** project. No product prototype, and no native GSD run on a real phase. Amendment in ROADMAP.md |
| A8 | P | Success criterion 3: matching verification and review evidence at the final tested revision | PENDING | Phase 00 | VER and REV must cite the reviewed baseline SHA. Later commits must be documentation-only, shown by `git diff --stat <sha>..HEAD`. The final SHA is in the final status message, since a commit cannot name itself. Not yet true: no pass recorded |
| A9 | P | Phase artifact convention: CONTEXT, PLAN, REVIEW, VERIFICATION, SUMMARY, LEARNINGS 'as those steps occur'; 'Do not prefill pass reports' | PARTIAL | Phase 00 | CONTEXT, PLAN, REVIEW, VERIFICATION exist and were not prefilled. SUMMARY and LEARNINGS are written only if the phase actually closes. They do not exist now, deliberately |
| A10 | P | Contest cut: evaluate remaining time after Phase 00 | MET | - | 00-DEADLINE-AND-RELEASE-CUT.md: deadline 2026-12-04 14:00 PT (kiro.dev/events text and retrieval time committed in `evidence/deadline-source.txt`; Devpost page blocked by Cloudflare, not read), 49 h 41 min left at 20:18 UTC 2026-12-02, options A/B/C with consequences. **No scope was reduced.** Choosing among them is the owner's (row A12) |
| A11 | P | Plan sizes '2 to 4 vertical tasks' | MET | - | Owner decision D28: Phase 00 may use document and research tasks. Implementation phases must use vertical workflows. Recorded in DECISIONS. Carried into the Phase 01 plan requirement below (F-row G12) |
| A12 | P | Release cut decision (new row from A10) | OWNER | Owner | Pick option A, B or C in 00-DEADLINE-AND-RELEASE-CUT.md, or another. Not a Phase 00 gate on its own: no cut is applied until the owner writes one |

## B. docs/DESIGN-CONTRACT.md
| # | Type | Requirement | Status | Owner of remaining work | Evidence / gap |
|---|---|---|---|---|---|
| B1 | P | Reference-led method step 1: inspect Folio/replay appearance and two permitted reference screens, recording source, screenshot and observation | MET | - | Owner accepted the pair as interaction research only (D26). Sources and licences verified from primary pages (CC BY-SA 4.0 for GitLab docs, OGL v3.0 for GOV.UK, see REF). Observations in REF. **Screenshot duty:** my screenshots of those pages are *not committed* (share-alike and an unchecked image exception). An original diagram, `evidence/reference-observations.svg`, illustrates the observations. Starter screenshots are committed. The owner's instruction allowed original diagrams |
| B2 | P | Step 2: record hierarchy, density, selection, navigation, empty/error states; separate observed from assumed | MET | - | REF 'Observations' and 'Not observed'; the two sources were documentation pages and are not described as live-product tests |
| B3 | P | Step 3: two layout alternatives with a recorded reason (owner decision D27 moved the comparison into Phase 00) | MET | - | LAY (method, rule fixed beforehand) and 00-PROTOTYPE-RESULTS.md (results). Phase 02 builds the product desk and re-measures |
| B4 | F | Step 4: test with long IDs, multiple candidates, missing context | MET | P02 | Done in the prototypes for long ID, ambiguous label and missing source row. Multiple candidates (>2) and the real component remain Phase 02 |
| B5 | F | Step 5: review screenshots and keyboard against the contract | N/A-P0 | P02 | Finish gate for each UI phase |
| B6 | P | Visual system table with rendered contrast verification | PARTIAL | P01/P02 | Starter contrast measured (VER 4, 6.2: loaded-state 10.82:1). New tokens do not exist yet, so their contrast is a Phase 01/02 duty. DC states the rule |
| B7 | P | Screen contracts: Cases, Intake, Changes, Evidence, Field request, Handoff | MET | - | DC tables plus 'Phase 00 interaction specification' |
| B8 | P | Each view answers where, which revision, what can I do, how do I return; Back restores selection, filter, scroll | MET | - | DC 'Narrow-screen states' and 'Linked selection model'. Implemented in `prototypes/desk.js` (drill-in, Back to list, list-scroll restore at 320 px). **Not exercised** by the measurement scripts and not screenshotted, so it is a design intent until Phase 02 tests it |
| B9 | P | Interaction specification table | MET | - | DC 'Motion by frequency', 'Easing and timing rules', 'Keyboard map' |
| B10 | P | Skills' tradeoffs resolved (Apple continuity vs Emil frequency) | MET | - | Skills loaded and applied (apple-design, emil-design-eng, frontend-ui-engineering). Closed three gaps in the first draft. Motion itself is untested because the prototypes use none |
| B11 | P | Component and state architecture | MET | - | DC 'Linked selection model'. Implemented: the prototype's single `Selection` drives identity bar, history, source and decision. Observed only indirectly (zero wrong-point selections in the runs); no test asserts that a pane keeps no private point of its own |
| B12 | F | Finish gate: 320/768/1024/1440 + actual 200% zoom; keyboard; screen reader; contrast; storage failure; response; interrupted drawer; Before/After/Why | N/A-P0 | P01 to P06 | Per UI phase. Starter-only checks done on Node 24 (VER 4, 6.2). Real 200% zoom, screen reader, touch, native print: **untested** |
| B13 | P | Reduced motion, transparency, contrast fallbacks | MET | - | DC sections; MDN: `prefers-reduced-transparency` is limited availability, so the opaque default is the real fallback |

## C. docs/FIELD-PRODUCT-PLAN.md
| # | Type | Requirement | Status | Owner of remaining work | Evidence / gap |
|---|---|---|---|---|---|
| C1 | P | Six capabilities as one lifecycle | MET | - | LC section 1 |
| C2 | P | Revision comparison: identity, mapping, scope, duplicates, absence is not deletion | MET | - | LC sections 2 and 3, including the campaign-only example with computed numbers (397, 23, 17, 171, 226) |
| C3 | P | Evidence workbench: immutable sources, append-only decisions, historical vs current | MET | - | LC sections 1 and 4 |
| C4 | P | Field request/return: packet IDs, schema validation, duplicates, stale replies, never auto-resolves | MET | - | LC section 4: validation order, packet and return v1, **R7.4 amended (D25)** with dependency snapshot, fingerprints, evaluation at render and commit, and 43 acceptance examples |
| C5 | P | Handoff readiness: explicit scope source, no safety claims | MET | - | LC section 5 |
| C6 | P | Portable case and recovery | MET | - | LC section 6, bundle v1, restore ID policy, cross-case return index |
| C7 | P | FlawCheck handoff only after the real receiver is verified | MET | - | LC section 5 (export disabled and labelled). Phase 07 only |
| C8 | P | Signature moments and 'one selection, four explanations' | MET | - | DC linked selection; prototypes showed identity, history, source and decision from one selection |
| C9 | P | Datasets: WBT-S6 420/40; synthetic pair and returns; label derivatives; P-17 explanatory; bounded permutations | MET | - | Counts and SHA-256 `8c26e56b...` confirmed in VER; re-derived by two reviewers. Synthetic prototype data labelled SYNTHETIC. LC sections 2 and 7 |
| C10 | P | No savings claims before measurement; zero wrong-point exports and complete recovery are release gates | MET | - | LC section 9 |
| C11 | P | Adversarial product decisions table | MET | - | Carried into LC and DC; DECISIONS D05, D06, D11, D12 |
| C12 | P | Scope with deadline: timebox check after Phase 00 | MET | - | See A10 |
| C13 | P | No fake UI controls for deferred features | MET | - | LC sections 5 and 9. The prototype's request button states 'Prototype: nothing is downloaded and nothing is sent' |

## D. docs/AGENT-ORCHESTRATION.md
| # | Type | Requirement | Status | Owner of remaining work | Evidence / gap |
|---|---|---|---|---|---|
| D1 | P | One orchestrator; at most two specialists; existing GSD agents | MET | - | Reviews used two specialists at a time. No second framework installed. Scratch probes used named GSD agents |
| D2 | P | Inspect each selected agent's frontmatter before dispatch | PARTIAL | Owner | 35 of 35 repo definitions parse (Ruby `YAML.safe_load`) and a test guards it. **The personal cloud copies of `gsd-verifier`, `gsd-code-reviewer`, `gsd-code-fixer` still have the invalid line**, are read-only to me, and this session's registry still refuses them ('not registered', re-observed this run). Exact handoff: OWNER-HANDOFF-agents-and-hook.md. Needs your fix plus a new session. **Blocker for any named-agent verify or review** |
| D3 | P | Delegation packet fields, saved | PARTIAL | Owner (accept or waive) | `delegation-packets/` holds N01 to N05 and R01 to R07 (R08 not issued) (review rounds 4 to 8), saved before dispatch. P01 to P03 are reconstructed from the transcript. **P04 to P06 (pass 2 and round 3 reviewers) are not saved and not recoverable**; the README says so and their reports survive. Owner decision needed: accept this gap, since re-typing them would be invented text |
| D4 | P | Record the selected model; do not invent IDs | MET | - | Launcher-reported `claude-sonnet-5.5` for dispatched steps; no agent confirmed its own model. First review's model unknown |
| D5 | P | Children cannot spawn children; only the orchestrator edits shared status | MET | - | Every packet prohibited it. STATE edited only by the orchestrator |
| D6 | P | Verify child permissions match the scoped parent policy | PARTIAL | Owner | Read-only inspection done (VER 6.5): no agent names a denied path, no trust-all flag, 23 of 35 agents declare write and shell (including gsd-code-reviewer and gsd-verifier). Whether the parent policy actually constrains a child's writes needs an attempted denied write. **Not made, not claimed**. Required before any unattended run, not before Phase 00 closes |
| D7 | P | Review/repair limited to two loops | MET | - | Owner authorized one additional cycle (round 4 in 00-REVIEW.md). Rounds 5 to 8 were rechecks of its repairs. The cap is not a verdict |
| D8 | P | No competing framework; no installer; no patch-agents | MET | - | No installer, no permission change, runtime never set to claude |

## E. docs/KIRO-RUNBOOK.md
| # | Type | Requirement | Status | Owner of remaining work | Evidence / gap |
|---|---|---|---|---|---|
| E1 | P | Planning prompt coverage | MET | - | LC, DC, REF, LAY, PROTOTYPE-RESULTS |
| E2 | P | Challenge scope, identity, missing data, stale decisions, false readiness, recovery | MET | - | LC sections 2 to 6 and reviewer counterexamples (REV) |
| E3 | P | Smallest coherent slice, later pilot scope, inputs, reviewable plan | MET | - | LC section 9; 00-01-PLAN; 00-DEADLINE-AND-RELEASE-CUT |
| E4 | P | Reconcile PROJECT/REQUIREMENTS/ROADMAP/STATE with installed templates; verify discovery | MET | - | PROJECT has template headings; `roadmap.analyze` lists phases 1 to 7. The conflicting 'PLAN ONLY' statements are reconciled into one Execution policy section in STATE (D30) |
| E5 | P | Report a missing runtime; do not call a manual imitation native | MET | - | Original blocker reported; Codex patch merged; the scratch probe is labelled a planning loop only |
| E6 | P | Per-phase procedure artifacts | PARTIAL | Phase 00 | As A9 |
| E7 | P | Hooks: inspect scope; observe a real invocation with captured output | PARTIAL | Owner | **Real successful trigger captured** (`evidence/hook-trigger-extract.txt`): timestamps, exit 0, 5 of 5 tests, real stdin payload. **Limits:** it ran on Node 22.23.4; it ran through a temporary workspace-root `package.json` shim because the live hook is the *personal* copy, which I cannot edit; In one marker experiment (output not kept) the repo's own hook file did not run in this nested layout, so the repaired repo hook file is *not* verified as loaded. Closes when you replace the personal hook and a new session shows a trigger |
| E8 | P | KIRO-EVIDENCE record, Codex and Kiro separated | MET | - | docs/KIRO-EVIDENCE.md, updated this run, with commit SHAs per contribution; Kiro Web version stated as not observable |
| E9 | P | Native GSD invocation map | PARTIAL | P01 (needs authorization) | 13 skills and their references exist. Scratch probe: three init entry points, two named agents and a plan, check, revise, re-check loop all worked. **Not run:** execute, agent-based verify, code review, because their named agents are unregistered or the stage needs real implementation. Running them on a real phase is not authorized |
| E10 | P | Stop/resume discipline: STATE records revision, files, tests, blocker, next action | PENDING | Phase 00 | STATE updated at the final commit |
| E11 | P | Adversarial review prompt coverage | PENDING | Phase 00 | Rounds 4 and 5 in 00-REVIEW.md cover most of these; closes with the next recheck after round 8. Required coverage: wrong asset, changed mapping, stale correction, absent-vs-deleted, duplicate return, partial write, corrupt restore, inaccessible control, misleading readiness |
| E12 | F | Future execution authorization and master prompt | N/A-P0 | Owner | Not given. Execution policy in STATE |

## F. docs/KIRO-AUTONOMY-PLAN.md (proposal only)
| # | Type | Requirement | Status | Owner of remaining work | Evidence / gap |
|---|---|---|---|---|---|
| F1 | P | No unattended-mode claim, no permission edits, no trust-all | MET | - | No permission file changed. Descriptor omits the trust-all command; a test asserts it |
| F2 | P | Capture one representative prompt's rule/scope | N/A-P0 | Owner | Setup-session duty |
| F3 | P | Distinguish editor launcher from headless CLI | MET | - | `kiro` and `kiro-cli` not on PATH; no headless claim |
| F4 | P | Configuration alone is not proof of active protection | MET | - | No protection claim beyond the observed bubblewrap sandbox |
| F5 | P | Protect originals; no hard-delete guarantee claimed | MET | - | Nothing deleted. Temporary files I created under `/projects/sandbox/.scratch-gsd` were left. A temporary `/projects/sandbox/package.json` was **removed** (my own file, not an original) |
| F6 | F | Acceptance matrix with canary files | N/A-P0 | Owner | Setup session |

## G. Kiro spec: requirements.md, design.md, tasks.md
| # | Type | Requirement | Status | Owner of remaining work | Evidence / gap |
|---|---|---|---|---|---|
| G1 | P | T00 bullet 1: read design skills; inspect two permitted reference screens | MET | - | As B1, B10 |
| G2 | P | T00 bullet 2: evaluate two desk layouts (owner D27: interactive prototypes in Phase 00) | MET | - | As A2. tasks.md T00 notes updated. **T00 is not checked**: see row G13 |
| G3 | P | T00 bullet 3: native GSD runtime/phase discovery and version-matched tools; preserve Kiro storage layout | PARTIAL | Owner | Phase discovery and metadata work (VER 6.5); phase 0 reserved (D15). Not met: upstream certification and a validator-clean descriptor, both declared unsupported (installation is out of scope). Windows layout not touched or inspected |
| G4 | P | T00 bullet 4: adversarial plan review, locked decisions, bounded release scope | PENDING | Phase 00 | Pending the fresh review (A3). Decisions D15 to D30 and LC section 9 exist |
| G5 | F | R1 to R12 acceptance statements | N/A-P0 | P01 to P06 | Each has an owning phase and example in REQUIREMENTS.md and LC. R7.4 amended |
| G6 | P | design.md identity rules | MET | - | LC section 2 refines; design.md points to LC; requirements.md wins on conflict |
| G7 | P | Four-row case: 3 identities, 4 values, 1 conflict, 6.8 mm in 24 orders | MET | - | LC section 2; `node --test` 5 of 5 on Node 24; browser run: 6.8 mm in all 24 orders after the repair |
| G8 | P | design.md adversarial examples list | MET | - | LC sections 2 to 6 |
| G9 | P | Phase 07 receiving-contract rules | MET | - | LC sections 5 and 8 |
| G10 | P | Toolchain: spec says TypeScript/React/IndexedDB/Playwright; repo has none | OWNER | Owner at P01 start | LC section 8. Not a Phase 00 gate. Needed before any Phase 01 plan |
| G11 | P | Do not maintain divergent completion states | MET | - | T00 unchecked; ROADMAP, STATE and tasks agree |
| G12 | F | Implementation phases must use vertical user workflows (owner D28) | N/A-P0 | P01 to P06 | Every implementation PLAN must be organised by end-to-end user workflow with the check that proves it. Added to REQUIREMENTS convention |
| G13 | P | Check T00 only when all Phase 00 gates pass | PENDING | Phase 00 | Closure rule, section H |

## I. Owner-added Phase 00 repairs (third run)
| # | Type | Requirement | Status | Owner of remaining work | Evidence / gap |
|---|---|---|---|---|---|
| I1 | P | Corrected Linux compatibility test kept; clean environment with no personal `~/.kiro/agents`; config mutations; unknown-runtime refusal; empty model IDs | MET | - | Test extended and run on Node 24 (VER 6.1); nine adapter mutations (M1–M8, M10) fail as intended |
| I2 | P | Validate descriptor against the engine schema; exercise the affected artifact-layout path; inspect converter semantics | MET | - | Validator: exactly 4 converter-name errors. Layout path: resolves, staging throws. Three converter variants tested (A, B, C). **No substitution is correct**; installation declared unsupported and pinned in the test. docs/GSD-CLOUD-COMPATIBILITY.md |
| I3 | P | Certify only supported planning/dispatch behavior; installation and isolation unsupported; record provenance and maintenance | MET | - | Boundary table and maintenance list in docs/GSD-CLOUD-COMPATIBILITY.md. Fork provenance could **not** be verified from the repository (stated) |
| I4 | P | All 35 repo agent definitions parse | MET | - | Ruby YAML parse; test guard |
| I5 | P | Fix the three invalid `@mcp` declarations in personal cloud definitions; verify named agents in a fresh session | OWNER | Owner | Cloud-cache is read-only. Exact handoff prepared. Cannot be verified until you fix and start a new session. **Open gate** |
| I6 | P | Fix hook working directory without hard-coding a transient path or a recursive scan; capture a real successful trigger; commit a redacted extract; avoid duplicate runs | PARTIAL | Owner | Helper and hook command done and unit-tested; real successful trigger captured and committed (see E7). Remaining: live personal hook still `npm test`; verify the repo hook in a new session after you install it |
| I7 | P | Repair correction-button focus loss and missing glyph; regression checks; rerun browser flows on Node 24; preserve 24-order invariant and 420-row sample | MET | - | VER 6.2; `test/starter-ui.test.mjs`; mutation checks U1, U2 |
| I8 | P | R7.4 explicit amendment with acceptance examples; independent domain review | MET | - | Policy B selected under owner delegation on 2026-12-03. R7.4, D25, design, requirement index and LC section 4 agree. Independent local review PASS for amended clauses and round-8 V01/V02; see 00-LOCAL-POLICY-B-REVIEW.md. This is contract verification, not Phase 04 implementation testing |
| I9 | P | Demonstrate native GSD entry points in a scratch project; separate CLI init, named dispatch, end-to-end | PARTIAL | Owner (personal agent fix, new session) | VER 6.5. CLI init, named dispatch of gsd-planner and gsd-plan-checker, and a plan, check, revise, re-check loop all ran. **Execution, agent-based verification and code review were not demonstrated** because gsd-verifier, gsd-code-reviewer and gsd-code-fixer are unregistered in this session (see D2, E9). A generic reviewer is not native dispatch |
| I10 | P | Check parent/child permissions read-only where possible | PARTIAL | Owner | D6 |
| I11 | P | Verify official deadline and record a realistic release cut without silently reducing scope | MET | - | A10 |
| I12 | P | Save actual delegation packets | PARTIAL | Owner (accept or waive) | See D3. Every packet from the third run is saved verbatim; earlier ones are reconstructed or lost |
| I13 | P | Fresh reviewer rechecks all previous findings and final artifacts; blockers repaired and rechecked | PENDING | Phase 00 | Rounds 4 to 8 in 00-REVIEW.md; recheck of round 8 repairs not run |
| I14 | P | Use the humanizer skill on final prose | PARTIAL | Phase 00 | Full skill and MIT license saved in cloud configuration; owner-downloaded HANDOFF reports successful loading. Local reconciliation uses the skill. Closure prose must use it when written; no claim of retroactive rewriting of earlier documents |

## H. Gates that decide whether Phase 00 may close (generated from the rows above)
Counts: MET 59, N/A-P0 7, OWNER 3, PARTIAL 15, PENDING 7, total 91. Rows that are neither MET nor N/A-P0:
| Row | Status | Owner | What closes it |
|---|---|---|---|
| A3 | PENDING | Phase 00 | Rounds 1, 2a, 2b, 3 to 8 are in 00-REVIEW.md |
| A6 | PARTIAL | Owner | Layout chosen (A2) |
| A8 | PENDING | Phase 00 | VER and REV must cite the reviewed baseline SHA |
| A9 | PARTIAL | Phase 00 | CONTEXT, PLAN, REVIEW, VERIFICATION exist and were not prefilled |
| A12 | OWNER | Owner | Pick option A, B or C in 00-DEADLINE-AND-RELEASE-CUT.md, or another |
| B6 | PARTIAL | P01/P02 | Starter contrast measured (VER 4, 6.2: loaded-state 10.82:1) |
| D2 | PARTIAL | Owner | 35 of 35 repo definitions parse (Ruby `YAML.safe_load`) and a test guards it |
| D3 | PARTIAL | Owner (accept or waive) | `delegation-packets/` holds N01 to N05 and R01 to R07 (R08 not issued) (review rounds 4 to 8), saved before dispatch |
| D6 | PARTIAL | Owner | Read-only inspection done (VER 6.5): no agent names a denied path, no trust-all flag, 23 of 35 agents declare write and shell (including gsd-code-reviewer and gsd-verifier) |
| E6 | PARTIAL | Phase 00 | As A9 |
| E7 | PARTIAL | Owner | **Real successful trigger captured** (`evidence/hook-trigger-extract.txt`): timestamps, exit 0, 5 of 5 tests, real stdin payload |
| E9 | PARTIAL | P01 (needs authorization) | 13 skills and their references exist |
| E10 | PENDING | Phase 00 | STATE updated at the final commit |
| E11 | PENDING | Phase 00 | Rounds 4 and 5 in 00-REVIEW.md cover most of these; closes with the next recheck after round 8 |
| G3 | PARTIAL | Owner | Phase discovery and metadata work (VER 6.5); phase 0 reserved (D15) |
| G4 | PENDING | Phase 00 | Pending the fresh review (A3) |
| G10 | OWNER | Owner at P01 start | LC section 8 |
| G13 | PENDING | Phase 00 | Closure rule, section H |
| I5 | OWNER | Owner | Cloud-cache is read-only |
| I6 | PARTIAL | Owner | Helper and hook command done and unit-tested; real successful trigger captured and committed (see E7) |
| I9 | PARTIAL | Owner (personal agent fix, new session) | VER 6.5 |
| I10 | PARTIAL | Owner | D6 |
| I12 | PARTIAL | Owner (accept or waive) | See D3 |
| I13 | PENDING | Phase 00 | Rounds 4 to 8 in 00-REVIEW.md; recheck of round 8 repairs not run |
| I14 | PARTIAL | Phase 00 | Full skill and MIT license saved in cloud configuration; owner-downloaded HANDOFF reports successful loading |

**Closure rule applied by the generator:** Phase 00 may close only when every row above is MET or N/A-P0. Any other status keeps T00 unchecked and writes no SUMMARY or LEARNINGS. This file never rewrites a status to make it pass.
