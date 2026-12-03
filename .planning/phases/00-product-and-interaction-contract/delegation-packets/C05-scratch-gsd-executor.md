# C05 — synthetic scratch execution: gsd-executor
Issued 2026-12-03, closeout session, before dispatch. Route: `run_workflow agent://gsd-executor`. SYNTHETIC scope, unrelated to Evidence Desk.

Project root: `/projects/sandbox/.scratch-gsd-exec-2026-12-03` (a disposable Git repo). Execute exactly one plan: `.planning/phases/01-greeting-function/01-01-PLAN.md` in that root.
- The plan's `@gsd-core/...` references resolve to `/projects/sandbox/evidence-desk/gsd-core/...` (read them there; do not copy gsd-core).
- GSD tools: `PATH=/root/.nvm/versions/node/v24.22.1/bin:$PATH node /projects/sandbox/evidence-desk/gsd-core/bin/gsd-tools.cjs <cmd>` run with cwd = the scratch project root. Use only commands that exist.
- Write only inside the scratch project root. Never write to `/projects/sandbox/evidence-desk` or any settings file. Do not install packages. Do not delete files. Do not delegate. Do not push.
- Commit in the scratch repo with `git -c user.name=scratch -c user.email=scratch@invalid commit ...`.
- Record the red run then the green run for each task, then write `01-01-SUMMARY.md` as the plan's <output> says.

Reply first line `EXEC-OK <scratch HEAD sha>` or `EXEC-BLOCKED <reason>`, then: commits made, test output summary (pass/fail counts), files written, any GSD command that failed with its exact error.
