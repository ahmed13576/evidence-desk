# C07 — focused independent Phase 00 closeout review: gsd-verifier
Issued 2026-12-03, closeout session, before dispatch. Route: `run_workflow agent://gsd-verifier`. One review, not a new broad review round.

Repository: `/projects/sandbox/evidence-desk`, branch `fix/phase00-local-reconciliation`, base commit `0e87f50` plus uncommitted closeout edits (see `git status` / `git diff`). Phase folder: `.planning/phases/00-product-and-interaction-contract/` (call it P00).

## Settled; do not reopen without a concrete contradictory example from the files
Owner decisions D25 (policy B for R7.4, already independently reviewed in P00/00-LOCAL-POLICY-B-REVIEW.md), D26 to D28, D31 (full scope kept, no cut), D32 (TypeScript/React/IndexedDB), D33 (P04 to P06 accepted as a disclosed gap). The reference pair, prototypes and the Phase 00 document-task shape are settled.

## Read
`.planning/STATE.md` (Execution policy), `.planning/DECISIONS.md` (D25, D31 to D33), P00/00-EXIT-MATRIX.md, P00/matrix-source.py, P00/00-VERIFICATION.md section 7, P00/evidence/closeout/*, P00/delegation-packets/C01 to C06 and README, P00/00-LOCAL-RECONCILIATION.md, P00/00-LOCAL-SETUP-REVIEW.md, P00/00-LOCAL-HOOK-RECHECK.md, `.kiro/specs/inspection-replay-lab/requirements.md` amendment record, `.kiro/specs/inspection-replay-lab/tasks.md` T00, `.kiro/hooks/replay-tests-after-edit.json`, `scripts/run-tests-for-saved-file.sh`, `/projects/sandbox/.kiro/hooks/evidence-desk-tests-after-save.json`.

## Check, and only this
1. Every matrix row now marked MET, ACCEPTED or N/A-P0 that changed in this run (A6, A10, A12, B6, D2, D3, D4, D6, E7, E9, G3, G10, I5, I6, I9, I10, I12): does the cited evidence file actually contain what the row claims? Quote the line or say it is missing.
2. B6 was moved from a preflight duty to N/A-P0 with owning phase P01/P02. Is the rationale sound, or does it silently waive a Phase 00 duty?
3. ACCEPTED rows: is the gap disclosed narrowly, without implying recovery?
4. Do STATE, the exit matrix, DECISIONS, the deadline file, the requirements amendment record and tasks.md contradict each other anywhere about what is authorized, what is open, or the review status? Name file and line.
5. Security-relevant setup change: the new workspace hook at `/projects/sandbox/.kiro/hooks/evidence-desk-tests-after-save.json`. Can it run tests for a file outside this checkout, run an attacker-chosen helper, or interpolate the saved path into a shell command? Reason from the hook JSON and the helper source.
6. Any claim of security isolation, upstream certification, installation support, owner UAT, or native Windows behavior that the evidence does not support.
You may run read-only commands (`git diff`, `node --test` with `PATH=/root/.nvm/versions/node/v24.22.1/bin:$PATH`, `cat`, `grep`). Running the suite writes nothing to the repo.

## Limits
Write exactly one file: P00/00-CLOSEOUT-REVIEW.md. Edit nothing else. No git commit. Do not delegate. Classify each finding BLOCKER (a gate is claimed met without evidence, or a contradiction about authorization), MAJOR, or MINOR, with file:line and a one-sentence fix. Do not list stylistic preferences.

Reply first line `PASS`, `NEEDS_CHANGES <blocker count> <major count>`, or `BLOCKED <reason>`.
