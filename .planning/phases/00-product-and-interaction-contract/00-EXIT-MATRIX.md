# Phase 00 exit matrix
Date 2026-12-02. Scope: every **Phase 00 duty** in ROADMAP, DESIGN-CONTRACT, FIELD-PRODUCT-PLAN, AGENT-ORCHESTRATION, KIRO-RUNBOOK, KIRO-AUTONOMY-PLAN and the Kiro spec (requirements, design, tasks). Nothing is waived or silently deferred.
Two kinds of rows are kept apart. **P** = preflight duty, which Phase 00 itself must complete. **F** = future implementation acceptance, where Phase 00's duty is only to have defined it with an example and an owning phase. An F row is met when the definition exists and is reviewed. It is **not** evidence that the feature works.
Status values: **MET** (evidence cited), **PARTIAL** (what is missing is stated), **OWNER** (needs an owner decision), **N/A-P0** (belongs to a later phase; its definition is cited).
Evidence paths are relative to `.planning/phases/00-product-and-interaction-contract/` unless they start with `docs/`, `.kiro/` or `.planning/`. Abbreviations: PRE = 00-PREFLIGHT.md, VER = 00-VERIFICATION.md, LC = 00-LIFECYCLE-CONTRACT.md, LAY = 00-LAYOUT-ALTERNATIVES.md, REF = 00-DESIGN-REFERENCES.md, DC = docs/DESIGN-CONTRACT.md, REV = 00-REVIEW.md.

## A. ROADMAP.md, Phase 00 row and "Phase 00" detail
| # | Type | Requirement (source text) | Status | Evidence / gap |
|---|---|---|---|---|
| A1 | P | Exit evidence: spec traceability | MET | .planning/REQUIREMENTS.md index (R1–R12 → phase, example, LC section). REV records that the reviewer checked R-number citations |
| A2 | P | Exit evidence: two evaluated layout alternatives "after authorization" | PARTIAL | LAY compares register-led and revision-led on four named tasks, informed by REF. **Written only.** The rendered prototype is DC step 3's "future implementation phase" duty and is assigned to Phase 02. This row is not claimed as the interactive prototype gate |
| A3 | P | Exit evidence: adversarial plan review | PENDING final review | First review (18 findings, NEEDS_CHANGES) is in REV. The fresh review of the final revision has not run when this row was written |
| A4 | P | Exit evidence: capability/version inventory | MET | PRE "Capability and version inventory"; VER §1–§3 |
| A5 | P | No unsupported platform claims | MET | VER §5 "Not tested"; docs/KIRO-EVIDENCE.md separates Kiro from Codex work |
| A6 | P | Goal: "chosen desk layout, domain cases and version-matched GSD setup" | PARTIAL / OWNER | Domain cases: LC §2–§6. GSD setup: compatibility patch merged and verified (VER §1) with disclosed limits. Layout: **provisional**, confirmed only by the Phase 02 prototype (D18). Owner must also select the reference pair |
| A7 | P | Success criterion 2: "Proposed only; no prototype or native GSD run recorded" | MET | No prototype built, no native GSD workflow run, `init` is metadata only (VER §1) |
| A8 | P | Success criterion 3: matching verification and review evidence at the final tested revision | PENDING | Becomes MET only when VER, REV and STATE cite the same final SHA and the final review's verdict is recorded |
| A9 | P | Phase artifact convention: CONTEXT, PLAN, REVIEW, VERIFICATION, SUMMARY, LEARNINGS "as those steps occur"; "Do not prefill pass reports" | See §H | SUMMARY and LEARNINGS exist only if the phase closes |
| A10 | P | Contest cut: "Evaluate remaining time after 00" | PARTIAL / OWNER | Release slice and cut order defined (LC §9). **No deadline date exists in the repo** (grep of docs/SUBMISSION.md, FIELD-PRODUCT-PLAN, ROADMAP, README), so remaining time cannot be computed. The owner supplies the date |
| A11 | P | Plan sizes "2–4 vertical tasks" (plan convention) | MET with deviation | 00-01-PLAN has 4 document tasks; the deviation is stated in the plan |

## B. docs/DESIGN-CONTRACT.md
| # | Type | Requirement | Status | Evidence / gap |
|---|---|---|---|---|
| B1 | P | Reference-led method step 1: inspect Folio/replay appearance **and two permitted reference screens**, recording source, screenshot and observation | OWNER | Starter observed (PRE, evidence/p00-*, n24-*). REF proposes a pair with fetched observations and my own uncommitted screenshots. "Permitted" is the owner's call |
| B2 | P | Step 2: record hierarchy, density, selection behaviour, navigation, empty/error states; separate observed from assumed | MET | REF "Observations" lists what was observed and "Not observed" |
| B3 | F→P | Step 3: two layout alternatives **in the future implementation phase**; default preference revision-led with a recorded reason | MET (definition) | LAY, with a symmetric prototype test and D18 provisional. The prototype itself is Phase 02 |
| B4 | F | Step 4: test with long IDs, multiple candidates, missing context | N/A-P0 | Defined in LAY test. Phase 02 |
| B5 | F | Step 5: review screenshots and keyboard against the contract | N/A-P0 | Phase 02+ finish gate |
| B6 | P | Visual system table (page, structure, selection, type, density, shape, depth, feedback) with "rendered contrast verification" | PARTIAL | Starter palette contrast measured (VER §4). New token values do not exist yet, so their contrast is Phase 01/02. DC states the rule |
| B7 | P | Screen contracts: Cases, Intake, Changes, Evidence, Field request, Handoff, each with job, states, responsive behaviour | MET (existing) + extended | Existing tables retained. DC "Phase 00 interaction specification" adds the linked selection model, narrow states and failure states |
| B8 | P | "Each view answers where am I, which case/revision, what can I do, how do I return? Back restores selection, filter, scroll" | MET (definition) | DC "Narrow-screen states" and "Linked selection model" |
| B9 | P | Interaction specification table (choose issue, compare, drawer, revision rail, decision, restore, print) | MET | Existing table plus "Motion by frequency" and "Keyboard map" |
| B10 | P | Skills' tradeoffs resolved (Apple continuity vs Emil frequency) | MET | DC "Motion by frequency" and the new "Easing and timing rules". Written after loading `apple-design`, `emil-design-eng`, `frontend-ui-engineering`; this closed three gaps in my first draft (reduced motion, easing rules, press feedback) |
| B11 | P | Component and state architecture (shared selection state, one owner of decisions) | MET | DC "Linked selection model": one `Selection` store keyed by `pointKey` / `observationKey` |
| B12 | F | Finish gate: 320/768/1024/1440 + actual 200% zoom; keyboard-only flow; screen reader; contrast; storage failure; response measurements; interrupted drawer; Before/After/Why | N/A-P0 for features; **starter checked** | Starter checks at 4 viewports on Node 24, keyboard, focus visibility, reduced motion, contrast (VER §4). Real 200% zoom, screen reader, touch **untested** (VER §5) |
| B13 | P | Reduced motion/transparency/contrast fallbacks | MET (definition) | DC "Reduced motion is gentler, not absent", "Opaque by default". MDN check recorded for the transparency query (limited availability) |

## C. docs/FIELD-PRODUCT-PLAN.md
| # | Type | Requirement | Status | Evidence / gap |
|---|---|---|---|---|
| C1 | P | Six capabilities as one lifecycle | MET | LC §1 lifecycle table maps each stage to events, phase and R-IDs |
| C2 | P | Revision comparison: confirmed identity/context, versioned mapping, scope, duplicate detection, "absence is not deletion" | MET (definition) | LC §2, §3 |
| C3 | P | Evidence workbench: immutable sources, append-only decisions, historical vs current | MET (definition) | LC §1, §4; DC "Linked selection model" (historical view in failure states) |
| C4 | P | Field request/return: packet IDs, expected revision, schema validation, duplicates, stale replies, never auto-resolves | MET (definition) | LC §4 (validation order, packet v1 and return v1 schemas) |
| C5 | P | Handoff readiness: explicit scope source, distinct concepts, "data prepared never means asset safe" | MET (definition) | LC §5 |
| C6 | P | Portable case and recovery: atomic storage, migrations, quota, two tabs, manifest, digests | MET (definition) | LC §6, bundle v1 |
| C7 | P | FlawCheck handoff only after the actual receiver is verified | MET (definition) | LC §5 (export disabled, labelled), Phase 07 only |
| C8 | P | Three signature moments and the "one selection, four explanations" interaction | MET (definition) | DC "Linked selection model" lists the four panes; LC §1 maps the lifecycle |
| C9 | P | Datasets: keep WBT-S6 (420/40, no duplicate keys); synthetic later-register and returns; label derivatives; P-17 stays an explanatory view; bounded permutations for large data | MET | PRE/VER confirm 420 rows, 40 grid labels, SHA-256 `8c26e56b…`. LC §7 and §2 (bounded permutation rule added). Reviewer re-derived counts independently |
| C10 | P | Adoption/impact: no savings claims before measurement; zero wrong-point exports and complete recovery as **release gates** | MET (definition) | LC §9 states both gates and bans pre-measurement claims |
| C11 | P | Adversarial product decisions table (no score, no auto-lowest, no "deleted", no fake collaboration, no animating every row) | MET | Carried into LC §3, §5 and DC motion table. DECISIONS D05, D06, D11, D12 retained |
| C12 | P | Scope with deadline: early timebox check after Phase 00 | OWNER | See A10 |
| C13 | P | "No fake UI controls for deferred features" | MET (definition) | LC §5 and §9 (FlawCheck export disabled and labelled; cut list) |

## D. docs/AGENT-ORCHESTRATION.md
| # | Type | Requirement | Status | Evidence / gap |
|---|---|---|---|---|
| D1 | P | One orchestrator; at most two specialists; bound to existing GSD agents; roles with triggers | MET | This session: orchestrator (me) plus reviewers described in REV. VER §2 |
| D2 | P | "Inspect each selected agent's actual tool/resource frontmatter before dispatch" | MET, found defects | YAML-parsed all 35 agents: 3 invalid (VER §2). Fixed in the repo. **Dispatch still fails in this session**, and the personal bundle has the same defect |
| D3 | P | Delegation packet: phase/task, baseline, inputs, outputs, invariants, checks, tools, budget, PASS/NEEDS_CHANGES/BLOCKED, no scope expansion | MET | The two probes and the reviewers received packets with those fields (prompts recorded in the workflow runs) |
| D4 | P | Record the selected model and reason; do not invent IDs | MET | Probes: launcher reported `claude-sonnet-5.5`. Earlier first review: "model auto, not observable". Orchestrator session: "Claude Sonnet 5.5" per session context. Exact model of the first review remains unknown |
| D5 | P | Children cannot spawn children; only the orchestrator edits shared status | MET | Probes were read-only with "no spawning". STATE edited only by the orchestrator |
| D6 | P | Verify child permissions match the scoped parent policy before an unattended run | OWNER-DEFERRED to the setup session | Not testable without altering permissions, which is forbidden here. See §G |
| D7 | P | Review/repair limited to two loops | PENDING | Count recorded in REV after the rounds run |
| D8 | P | No competing framework; do not rerun patch-agents or install | MET | No installer run, no permission change (VER; git diff of .kiro limited to three agent lines) |

## E. docs/KIRO-RUNBOOK.md
| # | Type | Requirement | Status | Evidence / gap |
|---|---|---|---|---|
| E1 | P | Planning prompt: lifecycle, P-17 invariant, WBT-S6 separately attributed, screen states, domain rules, failure examples, exit evidence, Apple/Emil/frontend gates | MET | LC, DC, REF, LAY |
| E2 | P | Challenge scope, identity, missing-data, stale decisions, false readiness, local-storage recovery | MET | LC §2, §3, §4, §5, §6 and the reviewer counterexamples (REV) |
| E3 | P | Return: smallest coherent release slice, later pilot scope, remaining inputs, reviewable Phase 00 plan | MET | LC §9, 00-01-PLAN.md, 00-CONTEXT.md (open inputs) |
| E4 | P | Reconcile PROJECT/REQUIREMENTS/ROADMAP/STATE with installed templates; "set the user's no-planning-commits preference"; verify phase discovery | MET with disclosed override | PROJECT.md now has the template's "What This Is" and "Core Value"; health W001 cleared. Phases 1–7 discovered. The no-planning-commits preference is **overridden for this cloud session only** by the owner's cloud-adapter authorization (STATE, PROJECT.md Constraints) |
| E5 | P | "If the adapter/runtime cannot load, report the missing dependency and remain in planning; do not label a manual imitation as native GSD" | MET | Original blocker reported. After patch, `init` loads. 00-01-PLAN states it is orchestrator-written, not native /gsd-plan-phase |
| E6 | P | Per-phase procedure artifacts (CONTEXT, PLAN, REVIEW, VERIFICATION, SUMMARY, LEARNINGS) | PARTIAL until close | CONTEXT, PLAN, REVIEW, VERIFICATION exist. SUMMARY and LEARNINGS only on close |
| E7 | P | Hooks: check schema/version, inspect trigger/action scope, observe a real invocation; do not claim a hook fired without captured output | MET (observed) with a defect | VER §3: fired 3 times from npm logs; action fails ENOENT (wrong cwd). Hook output itself is not shown to the model; the evidence is the npm log |
| E8 | P | KIRO-EVIDENCE record, Codex vs Kiro separated | MET | docs/KIRO-EVIDENCE.md |
| E9 | P | Native GSD invocation map | MET (existence) / NOT TESTED (end-to-end) | 13 skills present and references resolve (VER §1). No end-to-end `/gsd-plan-phase` run, because it would plan Phase 1 |
| E10 | P | Stop/resume discipline: STATE records phase/task, revision, dirty files, tests, blocker, next action | MET at close | STATE |
| E11 | P | Adversarial review prompt covers: wrong-asset, changed mapping, stale correction, absent-vs-deleted, duplicate return, partial write, corrupt restore, inaccessible control, misleading readiness | PARTIAL / PENDING | The first reviewer's prompt listed these. The final reviewer's coverage is recorded in REV after it runs |
| E12 | F | Future execution authorization and implementation master prompt | N/A-P0 | Not authorized. Recorded in STATE |

## F. docs/KIRO-AUTONOMY-PLAN.md (proposal only; no setup authorized)
| # | Type | Requirement | Status | Evidence / gap |
|---|---|---|---|---|
| F1 | P | No claim of unattended mode, no permission edits, no "trust-all" | MET | No settings or permission file changed. The compat descriptor omits the trust-all-tools command (VER §1) |
| F2 | P | Capture one representative prompt's rule/scope | N/A-P0 (setup session) | The cloud sandbox has no such prompt to capture, and the plan reserves this for a separate authorization |
| F3 | P | Distinguish IDE editor launcher from headless CLI; verify harness | MET | `kiro`/`kiro-cli` are not on PATH (PRE). No headless claim |
| F4 | P | "Configuration alone is not proof of active protection" | MET | The sandbox runs under bubblewrap (visible in process listing); no claim of protection is made beyond that observation |
| F5 | P | Protect originals outside the writable workspace; D10 "full access cannot guarantee no deletion" | MET (stated) | Nothing deleted this session. A scratch folder `/projects/sandbox/.scratch-gsd` was created and **left in place**. It is outside the repo |
| F6 | F | Acceptance matrix with canary files | N/A-P0 | Future setup session |

## G. Kiro spec: requirements.md, design.md, tasks.md
| # | Type | Requirement | Status | Evidence / gap |
|---|---|---|---|---|
| G1 | P | T00 bullet 1: read supplied design skills through DESIGN-CONTRACT; inspect two permitted reference screens | PARTIAL / OWNER | Skills loaded and applied (B10). Reference screens proposed, awaiting selection (REF) |
| G2 | P | T00 bullet 2: prototype/evaluate two desk layouts "after implementation authorization" | PARTIAL | Paper evaluation done. The text says "after implementation authorization", which is not given. **A written-only comparison does not satisfy a required interactive prototype gate**, so this stays open, assigned to Phase 02 |
| G3 | P | T00 bullet 3: native GSD runtime/phase discovery and version-matched tools; preserve Kiro storage layout | MET with limits | VER §1. Phase 0 reserved (D15). Patch is a project fork, not upstream-certified |
| G4 | P | T00 bullet 4: adversarial plan review, locked decisions, bounded release scope | MET | REV, DECISIONS D15–D24, LC §9 |
| G5 | F | R1–R12 acceptance statements | N/A-P0 (F rows) | Each has an owning phase and example in .planning/REQUIREMENTS.md and LC |
| G6 | P | Spec design.md Identity: tuple, NFC, units, hashing, values never in identity | MET | LC §2 refines (pointKey, observationKey, anchor); design.md carries a pointer saying LC governs where more specific |
| G7 | P | Spec design.md four-row case: 3 identities, 4 values, 1 conflict, 6.8 mm in 24 orders | MET | LC §2 "P-17 invariant"; reviewer re-derived from fixtures; starter test and browser check pass on Node 24 (VER §1, §4) |
| G8 | P | design.md adversarial list (same grid two tanks; same raw source two mappings; smaller scope; equivalent units; wrong-case return; duplicate packet changed content; accepted decision then new evidence; two tabs; failed write; corrupted manifest; stale handoff; future schema; script text; formulas; identifiers over limit) | MET (definition) | LC §2 (tank, units, exact reimport, receiver-limit ID), §3 (smaller scope, mapping), §4 (returns, decisions), §5 (stale handoff), §6 (writes, manifest, schema, script and formula text) |
| G9 | P | Boundary: Phase 07 receiving-contract rules | MET (definition) | LC §5, §8 |
| G10 | P | Toolchain: spec says TypeScript/React/IndexedDB/Playwright; repo has zero dependencies | OWNER | Recorded in LC §8. Decision needed at Phase 01 start, not now |
| G11 | P | "Do not maintain divergent completion states"; spec checkboxes authoritative | MET | T00 notes only, **unchecked** until close |

## H. Gates that decide whether Phase 00 may close
| Gate | Status |
|---|---|
| All **P** rows MET | Not yet: A2, A6, A10/C12, B1, B6, E6, G1, G2, G10 are PARTIAL or OWNER |
| Reference pair selected by owner | OWNER |
| Remaining-time/deadline supplied | OWNER |
| Interactive layout prototype | Not permitted in Phase 00; assigned to Phase 02. Whether this blocks closure is an owner decision |
| Final independent review passes at the final SHA | PENDING (see REV) |

**Closure rule applied.** The Phase 00 exit gates in 00-01-PLAN.md and ROADMAP ("Chosen desk layout" and "two evaluated layout alternatives") are not fully satisfiable inside the authorization. Phase 00 is therefore **not closed**: T00 stays unchecked, and no SUMMARY or LEARNINGS file is written for completed work that does not exist.
