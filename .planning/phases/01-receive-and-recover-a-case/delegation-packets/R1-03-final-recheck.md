# R1-03 — final narrow recheck: gsd-code-reviewer
Issued 2026-12-03, before dispatch. Route: `run_workflow agent://gsd-code-reviewer`. Read-only. Last loop: whatever is open afterwards goes to the owner as an open finding.

Repository `/projects/sandbox/evidence-desk`, branch `fix/phase00-local-reconciliation`. Recheck report: `.planning/phases/01-receive-and-recover-a-case/01-REVIEW-RECHECK.md` (R1-02: MA1 major, m3, m4, m5, m6). Repairs are in commit `411b5cb` (`git show 411b5cb --stat`).

Decide FIXED, NOT_FIXED or PARTIAL for MA1, m3, m4, m5, quoting the line and the covering test; for m6 say whether leaving a mid-field quote lenient is acceptable as documented. Then spend your effort on one thing: try to make `scanCsv` (src/domain/csv.ts) lose, merge or invent a row or a field by end-of-file and line-ending variants (no final newline, trailing comma, `""` after a CR-only break, a lone CR at EOF, a quoted value that ends exactly at EOF, a record that is only whitespace, BOM followed by a quote, two consecutive blank lines then `""`). Run candidates with node type stripping against `scanCsv`. Also check that the live-region change in `IntakeScreen.tsx` did not change the accessible name or structure other specs rely on.
Run read-only commands only (`PATH=/root/.nvm/versions/node/v24.22.1/bin:$PATH node --test`, `npm run typecheck`); do not run `npm run test:browser`.

Write exactly one file: `.planning/phases/01-receive-and-recover-a-case/01-REVIEW-FINAL.md`. No other edits, no commit, no delegation. Classify any new finding BLOCKER, MAJOR or MINOR with file:line, reproduction and a one-sentence fix.
Reply first line `PASS` (no blocker or major open) or `NEEDS_CHANGES <blockers> <majors>`.
