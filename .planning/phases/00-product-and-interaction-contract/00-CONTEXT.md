# Phase 00 context — product and interaction contract
Date: 2026-12-02. Session: Kiro Web (cloud sandbox), branch `kiro/phase-00-planning` from `main` @ `79e42716da5a23c5e355fd75c03e64166f70e1c0`.

## Authorization recorded
The single authoritative statement is the **Execution policy** section of `.planning/STATE.md`. Summary: the owner has authorized Phase 00 only (three runs so far). Third-run additions (D26–D30): two disposable non-production synthetic layout prototypes in this folder, confirmed starter accessibility repairs, focused GSD adapter/config/hook/agent-definition repairs, one additional independent review cycle. Not authorized: Phase 01 or later, product application code, dependency installation, permission edits, paid provider calls, deployment, merging `main`, force-push, deletion, runtime `claude`.

## User job for this phase
Before any implementation, the owner needs (1) evidence that the cloud sandbox can run, test and browse the starter and resolve the vendored GSD runtime; (2) one coherent written lifecycle contract (compare → trace → request → return → review → hand off → restore) with domain rules, screen states, motion and finish gates; (3) an independently reviewed Phase 00 plan; (4) the exact decision needed to start Phase 01.

## Locked inputs (not reopened)
- Product intent: docs/FIELD-PRODUCT-PLAN.md. Design bar: docs/DESIGN-CONTRACT.md. Decisions D01–D14: .planning/DECISIONS.md.
- Authoritative acceptance: .kiro/specs/inspection-replay-lab/{requirements,design,tasks}.md (R1–R12, T00–T07).
- P-17 four-row fixture and its 24-order invariant (fixtures/readings.json, fixtures/correction.json).
- WBT-S6 subset, CC BY 4.0, A. Pudar (2025): data/pudar-wbt-s6.csv, SHA-256 `8c26e56b4063bf97f760e6b334e828687197d7be51450672e57bb23d4ae387d4`, 420 readings, 40 grid labels.
- One orchestrator, at most two specialists (D08). No safety score (D05, D11).

## Unresolved inputs carried forward
| Input | Owner | Blocks |
|---|---|---|
| ~~GSD runtime id (`kiro` unregistered in gsd-core 1.19.0)~~ resolved by Codex patch ce7561e (merge 290d1c8). Remaining limits: not upstream-certified, config.json keys are load-bearing, native end-to-end planning unverified | n/a | Phase 1 planning must check these first |
| ~~Two permitted design reference screens~~ resolved: owner accepted GitLab MR-changes docs and GOV.UK question-page guidance as interaction-research references only (D26) | n/a | none |
| Toolchain adoption (TypeScript/React/IndexedDB/Playwright per spec design vs zero-dependency ES modules) | Owner, at Phase 01 start | Phase 01 dependency install |
| Pilot expected-point scope, vendor fields, FlawCheck receiving contract | Owner/external | Phase 07 only |

## Scope boundary
Phase 00 output is documents and evidence, plus two disposable synthetic layout prototypes and two confirmed starter accessibility repairs, authorized by the owner on 2026-12-02 (D27). The prototypes live under this phase's `prototypes/` folder and are not product code. Phase 01 and later product implementation remain unauthorized.
