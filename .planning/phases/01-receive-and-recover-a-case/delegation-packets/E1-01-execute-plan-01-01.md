# E1-01 — execute plan 01-01: gsd-executor
Issued 2026-12-03, before dispatch. Route: `run_workflow agent://gsd-executor`. Authorization: `.planning/STATE.md` Execution policy item 4. Phase 01 only.

Repository `/projects/sandbox/evidence-desk`, branch `fix/phase00-local-reconciliation`, base commit `35cc6f6`. Execute exactly one plan: `.planning/phases/01-receive-and-recover-a-case/01-01-PLAN.md`, tasks 1, 2 and 3 in order. Read first: that plan, `01-CONVENTIONS.md`, `01-CONTEXT.md`, `01-RESEARCH.md`, `.planning/phases/00-product-and-interaction-contract/00-LIFECYCLE-CONTRACT.md` sections 1, 2, 6, `docs/DESIGN-CONTRACT.md`. The plan's `@gsd-core/...` references resolve to `/projects/sandbox/evidence-desk/gsd-core/...`.

Rules
- Node 24: prefix every node or npm command with `export PATH=/root/.nvm/versions/node/v24.22.1/bin:$PATH`. Run `node --version` first and record it.
- Test first for each unit (red run, then green), as the plan says. Commit once per task with plain `git commit` (no `--no-verify`, no amend, no push, no new branch). Stage files by name.
- Install only the packages the plan lists, at the versions in 01-RESEARCH.md. Run `npx playwright install chromium-headless-shell` once. No other dependency. If TypeScript 7 rejects a needed option, pin the last 5.x and say so in the summary.
- Own only the files in the plan's `files_modified` plus `.planning/phases/01-receive-and-recover-a-case/evidence/**` and `01-01-SUMMARY.md`. Do not edit STATE.md, ROADMAP.md, REQUIREMENTS.md, tasks.md, DECISIONS.md, the spec, `.kiro/`, any permission or settings file, or any file outside the repository. Do not call the GSD verbs `state advance-plan`, `state update-progress` or `requirements mark-complete`.
- Do not delete user files. Do not delegate. Do not start plan 01-02 work.
- The PostFileSave hook runs `npm test` on saves under src/, test/, tests/. A failing hook run means fix the code; do not disable the hook.
- The UI must follow `docs/DESIGN-CONTRACT.md` and the skills named in the plan. No safety, compliance, readiness or FlawCheck claim; no control for a deferred feature.
- Screenshots go to `.planning/phases/01-receive-and-recover-a-case/evidence/` as the plan names them. Append every command, exit status and test counts to `evidence/commands.txt`. Use `.txt` for logs, because `*.log` is ignored by Git.
- Write `01-01-SUMMARY.md` with: what was built, commit SHAs per task, exact test counts, files created, deviations from the plan with reasons, anything unverified, and the commands to reproduce.
- If a check fails and you cannot fix it within the plan, stop and report the exact output. Never mark a task done on a failing check.

Reply first line `EXEC-OK <HEAD sha>` or `EXEC-BLOCKED <reason>`, then per-task commit SHAs, test counts (`npm test`, `npm run typecheck`, `npm run test:browser`), and any command that failed with its exact error.
