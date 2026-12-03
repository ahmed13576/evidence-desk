# C06 — synthetic scratch verification: gsd-verifier
Issued 2026-12-03, closeout session, before dispatch. Route: `run_workflow agent://gsd-verifier`. SYNTHETIC scope, unrelated to Evidence Desk.

Project root: `/projects/sandbox/.scratch-gsd-exec-2026-12-03`. Verify phase 1 (`.planning/phases/01-greeting-function/`) goal achievement against its PLAN must_haves and the SUMMARY written by the executor. Goal-backward: run the tests yourself (`PATH=/root/.nvm/versions/node/v24.22.1/bin:$PATH node --test test/greet.test.js`), inspect src/greet.js for the no-side-effects truth.
- `@gsd-core/...` references resolve to `/projects/sandbox/evidence-desk/gsd-core/...`.
- You may write only `.planning/phases/01-greeting-function/01-VERIFICATION.md` inside the scratch root. Do not edit source or tests. Do not write to `/projects/sandbox/evidence-desk`. Do not delete. Do not delegate.

Reply first line `VERIFY-PASSED`, `VERIFY-GAPS <n>` or `VERIFY-BLOCKED <reason>`, then the evidence you observed (commands and counts).
