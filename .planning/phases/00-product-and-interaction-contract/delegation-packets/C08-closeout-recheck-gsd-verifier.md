# C08 — narrow recheck of closeout findings: gsd-verifier
Issued 2026-12-03, closeout session, before dispatch. Route: `run_workflow agent://gsd-verifier`. Recheck only; no new review scope.

Repository `/projects/sandbox/evidence-desk`, commit `87fe1c580113ee26dfdea936c61cee445ed9ea7c` (repairs) against `ce26031` (reviewed). Report under review: `.planning/phases/00-product-and-interaction-contract/00-CLOSEOUT-REVIEW.md` (P00 below).

For each finding B1, B2, M1, M2, M3 and m1 to m8 in that report, decide FIXED, NOT_FIXED or PARTIAL, quoting the line in the repaired file that shows it. Use `git diff ce26031 87fe1c5`. The workspace hook lives outside the repo at `/projects/sandbox/.kiro/hooks/evidence-desk-tests-after-save.json`; its committed copy is P00/evidence/closeout/hook-config-workspace-parent.json.
Also check, narrowly: does the repair diff introduce a new contradiction about authorization, branch, or which gates are open (STATE.md vs 00-EXIT-MATRIX.md section H vs DECISIONS.md D31)? Note: `.planning/phases/01-receive-and-recover-a-case/01-CONTEXT.md` was committed in the same commit as a Phase 01 draft; say whether its content claims any Phase 01 work was done.
Do not reopen settled decisions (D25 to D28, D31 to D33) or rows not named in the report.

Write exactly one file: P00/00-CLOSEOUT-RECHECK.md. Edit nothing else, no commit, no delegation. Read-only commands only.
Reply first line `PASS` (all blockers and majors FIXED, no new blocker), or `NEEDS_CHANGES <ids>`.
