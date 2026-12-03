# P1-01 — independent plan check: gsd-plan-checker
Issued 2026-12-03, before dispatch. Route: `run_workflow agent://gsd-plan-checker`. Phase 01 (receive and recover a case), authorized by `.planning/STATE.md` Execution policy item 4.

Repository `/projects/sandbox/evidence-desk`, branch `fix/phase00-local-reconciliation`, HEAD `b12ed7a` plus uncommitted `01-RESEARCH.md` and `01-01-PLAN.md` in `.planning/phases/01-receive-and-recover-a-case/`.

Read: that folder's 01-CONTEXT.md, 01-RESEARCH.md, 01-01-PLAN.md; `.kiro/specs/inspection-replay-lab/requirements.md` R1, R2, R5, R8; `.planning/REQUIREMENTS.md` rows R1, R2, R5, R8; `.planning/phases/00-product-and-interaction-contract/00-LIFECYCLE-CONTRACT.md` sections 1, 2, 6, 7; `docs/DESIGN-CONTRACT.md` (Screen contracts Cases and Intake, Finish gate, Failure and recovery states); `.kiro/specs/inspection-replay-lab/design.md` sections on identity, evidence and the four-row case; `src/server.mjs`; `package.json`.

Check goal-backward: will executing this plan deliver ROADMAP Phase 1 criteria 1 and 2 and the Phase 01 rows of REQUIREMENTS.md? Specifically:
1. Every Phase 01 acceptance example in REQUIREMENTS.md rows R1, R2 (Phase 01 part), R5, R8 (Phase 01 part) and LC §6 rows marked (01) or (01/03) has a task behavior and a check. Name any missing one.
2. Tasks are vertical user workflows (D28), 2 to 4, each with a check that proves it.
3. Domain rules in the plan match LC §2 exactly (keys, NFC/trim, canonical date, units and precision, quarantine reasons, reimport rule). Flag any divergence.
4. Failure-state coverage matches DESIGN-CONTRACT for the Cases and Intake screens.
5. Scope creep or deferred-feature controls (compare, decide, export, restore, readiness) and any safety/compliance/FlawCheck claim.
6. Security: server allow list, CSP, untrusted text, fault-injection exposure.
7. Feasibility risks a single executor will hit (task size, toolchain).
Do not re-decide D25 to D33 or the stack.

Write exactly one file: `.planning/phases/01-receive-and-recover-a-case/01-01-PLAN-CHECK.md`. Edit nothing else. No commit, no delegation. Classify each issue BLOCKER, WARNING or INFO with a one-sentence fix.
Reply first line `PASS` or `NEEDS_CHANGES <blockers> <warnings>`.
