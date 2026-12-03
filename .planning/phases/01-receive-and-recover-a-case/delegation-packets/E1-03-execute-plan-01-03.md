# E1-03 — execute plan 01-03: gsd-executor
Issued 2026-12-03, before dispatch. Route: `run_workflow agent://gsd-executor`. Authorization: `.planning/STATE.md` Execution policy item 4. Phase 01 only.

Repository `/projects/sandbox/evidence-desk`, branch `fix/phase00-local-reconciliation`, base commit `3c69148` (plans 01-01 and 01-02 are done; read their summaries and 01-FINDINGS.md). Execute exactly one plan: `.planning/phases/01-receive-and-recover-a-case/01-03-PLAN.md`, tasks 1 and 2 in order. Read first: that plan, `01-CONVENTIONS.md`, `01-CONTEXT.md`, `01-RESEARCH.md`, `.planning/phases/00-product-and-interaction-contract/00-LIFECYCLE-CONTRACT.md` sections 1, 2, 6, `docs/DESIGN-CONTRACT.md`. The plan's `@gsd-core/...` references resolve to `/projects/sandbox/evidence-desk/gsd-core/...`.

Rules
- Node 24: prefix every node or npm command with `export PATH=/root/.nvm/versions/node/v24.22.1/bin:$PATH`. Run `node --version` first and record it.
- Test first for each unit (red run, then green), as the plan says. Commit once per task with plain `git commit` (no `--no-verify`, no amend, no push, no new branch). Stage files by name.
- Install no new dependency. The browser is already installed (`npx playwright install chromium-headless-shell` is only needed if it is missing).
- **Flakiness rule (finding F1 in 01-FINDINGS.md):** a storage test passed once and failed one run in three because of random-UUID key order. Before reporting any suite green, run `npm test` three times in a row and `npm run test:browser` twice, and record all exit statuses. Any run that fails once is a failure to fix, not noise. Do not read anything from IndexedDB or Maps in an order the code did not define.
- **Findings you must repair inside this plan (see 01-FINDINGS.md):** F2 (at 320 and 768 px the Candidates and Source evidence columns of the Case point table are outside the visible area; stack the candidate label and source line under each observation at narrow widths so that no evidence depends on horizontal scroll, and apply the same to the Imports table's SHA-256), and F5 (the intake preview lists at most 50 quarantined rows; say how many more are not shown and make the Case screen list every quarantined entry; test with 60 bad rows). Add regression checks and fresh screenshots for both. These are part of Task 2's finish gate.
- Task 2 runs only after Task 1 is committed. Final screenshots are regenerated at the final clean commit and stamped with its SHA (`evidence/tested-revision.txt`). Do not cite earlier screenshots as final.
- Do not weaken a threshold (contrast, axe, overflow, response) to pass. A missed target is reported as a finding with its measured value.
- Phase 01 evidence so far: `01-01-SUMMARY.md`, `01-FINDINGS.md` (F2: at 320 px the Source column of the Case table is clipped; this plan's UI changes must not make that worse, and the finish gate in plan 01-03 handles it).
- Own the files in the plan's `files_modified` plus any file you must add to keep a component under about 200 lines (list each extra file and the reason in the summary).
- Own only the files in the plan's `files_modified` plus `.planning/phases/01-receive-and-recover-a-case/evidence/**` and `01-03-SUMMARY.md`. Do not edit STATE.md, ROADMAP.md, REQUIREMENTS.md, tasks.md, DECISIONS.md, the spec, `.kiro/`, any permission or settings file, or any file outside the repository. Do not call the GSD verbs `state advance-plan`, `state update-progress` or `requirements mark-complete`.
- Do not delete user files. Do not delegate. Do not start any Phase 02 work.
- The PostFileSave hook runs `npm test` on saves under src/, test/, tests/. A failing hook run means fix the code; do not disable the hook.
- The UI must follow `docs/DESIGN-CONTRACT.md` and the skills named in the plan. No safety, compliance, readiness or FlawCheck claim; no control for a deferred feature.
- Screenshots go to `.planning/phases/01-receive-and-recover-a-case/evidence/` as the plan names them. Append every command, exit status and test counts to `evidence/commands.txt`. Use `.txt` for logs, because `*.log` is ignored by Git.
- Write `01-03-SUMMARY.md` with: what was built, commit SHAs per task, exact test counts, files created, deviations from the plan with reasons, anything unverified, and the commands to reproduce.
- If a check fails and you cannot fix it within the plan, stop and report the exact output. Never mark a task done on a failing check.

Reply first line `EXEC-OK <HEAD sha>` or `EXEC-BLOCKED <reason>`, then per-task commit SHAs, test counts (`npm test`, `npm run typecheck`, `npm run test:browser`), and any command that failed with its exact error.
