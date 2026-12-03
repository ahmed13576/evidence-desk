# Planning decisions — 2026-12-01
| ID | Decision | Reason and consequence |
|---|---|---|
| D01 | Evidence Desk is the product direction; Inspection Replay Lab remains project name | Builds a daily revision/request/handoff lifecycle around the replay insight |
| D02 | No application code in this pass | User explicitly reserved implementation for Kiro. Still true for product code. Narrowed exceptions for Phase 00: disposable prototypes and two starter repairs (D27), adapter/hook/agent-definition repairs (D29), R7.4 amendment (D25, D30). Authoritative scope: STATE.md Execution policy |
| D03 | One case selection links changes, history, source and decisions | Distinctive interaction with practical value; prevents disconnected dashboard panels |
| D04 | Portfolio of six capabilities, one vertical lifecycle | Depth comes from reliable transitions and recovery, not unrelated features |
| D05 | No safety score, geometric tank map or implied campaign schedule from absent data | Published sample does not establish these facts |
| D06 | Instant repeated/keyboard actions; physical motion only when useful | Reconciles Apple's directness with Emil's frequency rule |
| D07 | Existing Kiro GSD runtime + native Kiro specs/tasks | Uses the installed skills/agents. 2026-12-02: `init` metadata works after patch ce7561e; end-to-end native planning remains unverified |
| D08 | One orchestrator, up to two useful specialists, single shared-state owner | Reduces duplicate work and integration races |
| D09 | Permissions proposal only, no active settings edits | Still in force: no permission or sandbox settings were edited in any run. ("PLAN ONLY" in the original wording is superseded by the Execution policy section of STATE.md, D30) |
| D10 | Full access cannot guarantee no hard deletion | Protect originals outside writable workspace; do not advertise command patterns as a security boundary |
| D11 | Readiness describes data/handoff state only | Measurement completeness and asset fitness are different questions |
| D12 | Field response is new evidence pending review | A reply or downloaded packet is not authenticated acceptance or confirmed delivery |
| D13 | Source-compatible file adapter before deeper FlawCheck coupling | Keeps standalone usefulness and later architectural fit |
| D14 | New capability claims require new observations | Starter tests/screenshots do not verify planned features |


## Phase 00 decisions — 2026-12-02 (Kiro Web cloud session; proposed until owner accepts Phase 00)
| ID | Decision | Reason and consequence |
|---|---|---|
| D15 | Keep Phase 00 as a recorded preflight; do not renumber phases | gsd-core 1.19.0 reserves phase 0 (`SENTINEL_RANGES=[0,999]`); native discovery covers 1–7 = Kiro T01–T07 unchanged |
| D16 | Separate `pointKey [asset, point]`, `observationKey [+type, date]` and scoped evidence anchor; anchor moves need value+unit corroboration | Prevents cross-tank merges and false "identity changed" from renumbering (review F03/F05) |
| D17 | "Absent from incoming" only inside declared point set **and** date range; otherwise "not covered"; never "deleted" | Campaign-only files must not look like data loss (review F06) |
| D22 | Case revision is the write token and every mismatch is rejected visibly with a one-step retry (R3.3, R8.3). It is **not** the staleness test for returns (see D25) | Corrected after the final review (N01). An earlier draft rebased unrelated edits, which conflicted with the spec. Any rebase needs an explicit owner amendment |
| D23 | Restore always creates a new case ID with `restoredFrom`; returns accepted through the ancestor link | Keeps outstanding field packets usable after recovery (review F07) |
| D24 | No browser-reserved keys; pane movement via landmarks, skip links and visible buttons | F6 and Alt+arrows belong to the browser (review F08, D19) |
| D18 | **Revision-led desk chosen**, confirmed by interactive prototypes in Phase 00 (00-PROTOTYPE-RESULTS.md: 93 vs 115 actions over T1–T4 (revision-led vs register-led; an earlier 148 was a driver fault, corrected in round 4), 0 wrong-point selections and 0 orientation losses in both). Register mode remains the single-import fallback and "Show full register" is kept | Originally chosen on paper (provisional). Confirmed under D27 on synthetic data with a scripted driver, so it is not a usability result. Phase 02 builds the product desk on this layout and repeats a smaller measurement on the real component |
| D19 | No global revision shortcut; revision radio group uses ←/→ | Alt+←/→ is browser Back/Forward; avoids hijacking navigation |
| D20 | `.planning/config.json` created only together with the runtime-id decision | **Superseded 2026-12-02:** Codex's patch ce7561e supplies config.json with runtime kiro, resolve_model_ids omit, model_profile inherit, commit_docs true. Those keys are load-bearing (docs/GSD-CLOUD-COMPATIBILITY.md) |
| D21 | Release slice = Phases 01–05 + Phase 06 evidence; Phase 07 pilot needs external inputs | Smallest complete lifecycle; cut list in 00-LIFECYCLE-CONTRACT §9 |

## Phase 00 completion decisions — 2026-12-02 (owner instructions of the completion run)
| ID | Decision | Reason and consequence |
|---|---|---|
| D25 | **Policy B, confirmed 2026-12-03:** only relevant evidence or mapping changes make a return stale. Decisions and identity-review items alone do not. Snapshot contains evidence and mapping dependencies only | Owner delegated the decision to the local reviewer, and accepted the result in the 2026-12-03 closeout instruction. Supersedes the unapproved widening from rounds 5-8. Wrong-case/point rejection, identity readiness blockers, stale-write rejection and explicit review remain mandatory. R7.4, design and LC section 4 reconciled; independent local review passed (00-LOCAL-POLICY-B-REVIEW.md, including V01 and V02) |
| D26 | GitLab merge-request changes docs and GOV.UK question-page guidance are **interaction-research references only**, not infrastructure or branding. Folio character and the Apple/Emil/frontend contract stay | Owner decision. Licences and URLs verified in 00-DESIGN-REFERENCES.md |
| D27 | Two disposable synthetic layout prototypes are authorized **inside the Phase 00 evidence area only**, plus confirmed starter accessibility repairs. This does not authorize Phase 01 product code | Owner decision. Result and choice in 00-PROTOTYPE-RESULTS.md |
| D28 | Phase 00 may use document and research tasks. Implementation phases must use vertical user workflows | Owner decision; supersedes the open question A11 |
| D29 | Focused repairs to the GSD adapter/config, project hook and cloud agent definitions are authorized, without installing a competing framework, weakening permissions, bypassing protection or setting runtime claude. The local Windows installation is untouched | Owner decision |
| D30 | One execution-policy section in STATE.md is the only statement of what is authorized. Other documents point to it | Removes conflicting copies (runbook header, CLOUD-START, PROJECT constraints) |

## Closeout decisions — 2026-12-03 (owner instruction of the cloud closeout run)
| ID | Decision | Reason and consequence |
|---|---|---|
| D31 | Keep the complete agreed product scope (Phases 01 to 06 plus the Phase 07 pilot boundary). Do not cut the product to meet the contest deadline, and do not describe an unfinished product as complete. Phase 01 is the first bounded implementation slice, not a reduction of release scope | Closes the release-cut question (matrix A12). For 00-DEADLINE-AND-RELEASE-CUT.md options A to C: No option below is applied. The full scope is kept and is not cut to fit the deadline; Phase 01 is the first bounded slice. The deadline is recorded as a date, 2026-12-04 2:00 pm Pacific (22:00 UTC). Whether and what to submit by then is the owner's choice, and nothing unfinished is described as complete. Hours-remaining figures in older notes are historical |
| D32 | Keep the documented TypeScript/React direction with browser IndexedDB storage. Phase 01 adds only the tooling it needs and preserves the starter replay and data behavior | Closes the toolchain question (matrix G10). No stack switch to save effort |
| D33 | Historical delegation packets P04 to P06 are unavailable. This is a disclosed evidence gap, not a functional blocker. They are never re-typed or described as recovered. Every new packet is saved before dispatch | Closes matrix D3 and I12 as an accepted gap |

## Open inputs for later work
- IDE 1.4.154 confirmed; separate headless CLI availability, harness, available models and version-matched tool schemas remain to establish.
- Current repeated-prompt operation and policy scope.
- Two permitted design references and alternative-layout evaluation.
- Pilot's expected-point scope and supported vendor fields.
- Actual FlawCheck receiving-contract revision and authorized test workspace.
- Owner's next implementation scope and, separately, any publication/setup authorization. (2026-12-03: answered by STATE execution policy item 4 and D31 to D33. Design references were settled by D26.)

These do not prevent a planning revision. They constrain implementation claims and release gates.
