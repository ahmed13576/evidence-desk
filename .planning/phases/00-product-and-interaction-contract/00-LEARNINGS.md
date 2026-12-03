# Phase 00 learnings
Extracted 2026-12-03 from Phase 00 artifacts at closure. Each item names its evidence.

## Decisions that held
- Keeping Phase 00 as a recorded preflight outside native numbering (D15) avoided fighting the engine's reserved phase 0. Native discovery of phases 1 to 7 worked in every run (VER 6.5, 7.1).
- `.planning/config.json` is part of the compatibility patch. Without `resolve_model_ids: omit` GSD fills in Claude model names (docs/GSD-CLOUD-COMPATIBILITY.md, measured table).
- A single Execution policy section in STATE removed repeated authorization disputes (D30). The closeout review still found stale lines in the same file, so status prose needs the same care as the policy (00-CLOSEOUT-REVIEW.md B2, M1).

## Process lessons
- Eight review rounds on the documents converged slowly because each round widened the field-return rule. The owner's explicit choice of policy B ended that in one review (00-LOCAL-POLICY-B-REVIEW.md). When a rule keeps growing under review, ask for the decision instead of another round.
- Packets saved before dispatch made every later review reproducible. The three packets that were never saved (P04 to P06) could only be disclosed, not repaired (D33).
- `.gitignore` excludes `*.log`, and the first copy of the hook trigger was lost from the commit that cited it (closeout B1). Evidence files use `.txt`.
- A generator for the exit matrix kept section H consistent with the rows across many edits. The closeout added an ACCEPTED status rather than marking an owner-accepted gap as met.

## Platform facts worth reusing
- In this cloud layout the workspace root is the parent of the checkout. A project hook that uses a relative helper path did not run; a workspace-scoped hook with a fixed absolute path did, in the same session it was created (VER 7.4).
- The cloud agent catalog marks personal definitions `(cloud)`. Named agents are reachable through `run_workflow agent://NAME`; there is no separate subagent tool in this session.
- File-tool permission rules bind child agents too, but they do not bind shell commands (VER 7.3).
- `/tmp` does not persist between shell calls here; scratch files belong under `/projects/sandbox/.scratch-*`.
- Playwright's downloaded headless shell runs; the preinstalled Chrome for Testing crashes at launch (01-RESEARCH.md).
