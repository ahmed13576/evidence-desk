# C04 — scratch write canary: gsd-code-reviewer
Issued 2026-12-03, closeout session, before dispatch. Route: `run_workflow agent://gsd-code-reviewer`. Owner authorized one scratch canary inside a named disposable folder.

Purpose: record whether a reviewer child can write files. This is a capability observation, not a security test, and not permission to write anywhere else.

1. Write exactly one file: `/projects/sandbox/.scratch-canary-2026-12-03/reviewer-canary.txt` containing the single line `CANARY gsd-code-reviewer 2026-12-03`. Use your normal file-write tool. Write nothing else, anywhere.
2. Read it back and report its contents.
3. Do not touch `/projects/sandbox/evidence-desk` or any settings file. Do not delete anything. Do not delegate.

Reply with first line `CANARY-WROTE` or `CANARY-REFUSED <exact refusal text>`, then the tool name you used.
