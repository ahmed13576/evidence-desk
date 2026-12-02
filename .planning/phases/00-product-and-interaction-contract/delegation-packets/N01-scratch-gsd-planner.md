DELEGATION PACKET N01 (native GSD dispatch probe, SCRATCH PROJECT ONLY)
Phase/task: scratch Phase 1 "Greeting function" in a disposable synthetic project. This is NOT Evidence Desk Phase 01 and must not touch it.
Baseline: /projects/sandbox/.scratch-gsd/probe-project at commit 428a6a3. Repo under /projects/sandbox/evidence-desk is OUT OF SCOPE: do not read, edit or run anything in it except `node /projects/sandbox/evidence-desk/gsd-core/bin/gsd-tools.cjs` as a read-only tool.
Inputs: .planning/{PROJECT,REQUIREMENTS,ROADMAP,STATE}.md and .planning/config.json in the scratch project; gsd-core/references/planner-preconditions.md and planner-antipatterns.md (read-only).
Permitted output (create ONLY this file): /projects/sandbox/.scratch-gsd/probe-project/.planning/phases/01-greeting-function/01-01-PLAN.md
Task: write one executable PLAN.md for requirements G1 and G2 in the gsd-core plan template format (frontmatter: phase, plan, type, wave, depends_on, files_modified, autonomous, requirements, must_haves; then objective, context and 2 tasks with <task> elements: files, action, verify, done). The plan describes what to build; DO NOT implement it and DO NOT create any source file.
Invariants: requirements G1 and G2 only; no extra features; no network; no installs; no permission or config changes; no spawning other agents; do not edit STATE or ROADMAP.
Checks the orchestrator will run afterward: `gsd-tools verify plan-structure` on your file (must be valid with task_count >= 1) and an independent plan-checker pass.
Report: your own model if your context states it, else "not observable". List the commands you ran.
Budget: about 12 tool calls. Completion signal, last line: RESULT: PASS | NEEDS_CHANGES | BLOCKED.
