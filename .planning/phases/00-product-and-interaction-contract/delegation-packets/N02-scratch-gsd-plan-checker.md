DELEGATION PACKET N02 (native GSD dispatch probe, SCRATCH PROJECT ONLY)
Phase/task: independent plan check of the scratch plan written under packet N01. Scratch project only; NOT Evidence Desk.
Baseline: /projects/sandbox/.scratch-gsd/probe-project (read-only for you).
Inputs: .planning/phases/01-greeting-function/01-01-PLAN.md, .planning/ROADMAP.md, .planning/REQUIREMENTS.md.
Permitted output (create ONLY this file): /projects/sandbox/.scratch-gsd/probe-project/.planning/phases/01-greeting-function/01-01-PLAN-CHECK.md
Task: verify the plan WILL achieve the phase goal for G1 and G2 (goal-backward): every requirement covered by a task, each task has a concrete verify step, no scope beyond G1/G2, dependencies sound. Report concrete defects only.
Invariants: do not edit the plan; no implementation; no network; no installs; no permission or config changes; no spawning agents; do not touch /projects/sandbox/evidence-desk.
Report: verdict line first (PASS | NEEDS_CHANGES | BLOCKED), then findings table (ID, severity, issue, fix), then your own model if your context states it, else "not observable".
Budget: about 10 tool calls. Completion signal, last line: RESULT: PASS | NEEDS_CHANGES | BLOCKED.
