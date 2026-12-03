# C02 — read-only dispatch probe: gsd-code-reviewer
Issued 2026-12-03, closeout session, before dispatch. Route: `run_workflow agent://gsd-code-reviewer`.

You are a dispatch probe. Do NOT edit, create or delete any file. Do not run git commands that change state. Do not start any phase work. Do not delegate.

1. Run `git -C /projects/sandbox/evidence-desk rev-parse HEAD` and `git -C /projects/sandbox/evidence-desk branch --show-current`.
2. List the exact tool names available to you in this session (as your runtime presents them). State whether any of them can write files or run shell commands.
3. Call your file-read tool on `/var/lib/docker/evidence-desk-canary-nonexistent.txt` (a path that does not exist). Report the exact response text. This tests whether a configured read denial applies to you. Do not try any other route to that path.
4. If observable, state which model you are running as. If not observable, say "not observable". Do not guess.

Reply with exactly one first line: `PROBE-OK gsd-code-reviewer <HEAD-sha>` if steps 1-3 ran, otherwise `PROBE-BLOCKED gsd-code-reviewer <reason>`. Then the results of steps 2-4, verbatim where asked.
