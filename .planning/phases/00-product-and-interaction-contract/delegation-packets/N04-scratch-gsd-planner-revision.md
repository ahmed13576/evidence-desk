DELEGATION PACKET N04 (native GSD revision-mode probe, SCRATCH PROJECT ONLY)
Phase/task: revise the scratch plan after the plan-checker's findings (the native plan-phase revision loop). Scratch project only; NOT Evidence Desk.
Baseline: /projects/sandbox/.scratch-gsd/probe-project. Inputs: .planning/phases/01-greeting-function/01-01-PLAN.md and 01-01-PLAN-CHECK.md (findings F1 to F6).
Permitted output: edit ONLY /projects/sandbox/.scratch-gsd/probe-project/.planning/phases/01-greeting-function/01-01-PLAN.md.
Task: address F1, F2 and F3 (warnings): add a <fails_when> to each automated verify, make the verify enforce the expected pass count, and add a runnable check for the no-side-effects truth. Address F4 by setting tdd="true" with a <behavior> block on Task 1 or stating the red run is advisory. Address F5 by reclassifying the threat. Reply to F6 in a one-line note inside the plan's execution_context comment: do not change the references.
Invariants: requirements G1 and G2 only; do not implement; no network, installs, permission or config changes; do not spawn agents; do not edit any other file; do not touch /projects/sandbox/evidence-desk.
Report: list each finding as FIXED or NOT FIXED with the line you changed. State your model if your context states it, else "not observable".
Budget: about 10 tool calls. Completion signal, last line: RESULT: PASS | NEEDS_CHANGES | BLOCKED.
