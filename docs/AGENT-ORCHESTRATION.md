# Kiro orchestrator and specialist plan
Planning-only. Reuse the existing 35 GSD agent files; no agent configuration was installed or changed in this revision.

## Working model
One orchestrator owns delivery state, task dependencies, integration and the final evidence judgment. Specialists receive bounded jobs, not the whole product. Default is one agent. Use at most two specialists concurrently when the tasks are independent; use one implementer plus a later fresh reviewer for shared code.

Kiro documents IDE/CLI subagents, shared workspace access and isolated conversation context. Parent permissions constrain child actions, and a custom orchestrator needs the delegation tool. Inspect the installed version and supported custom-agent schema before creating profiles. Do not copy old CLI 2.x trust fields into a V3 setup. [Subagent documentation](https://kiro.dev/docs/custom-agents/subagents/)

## Bind to existing agents
Use gsd-planner and gsd-plan-checker for plan work, gsd-executor for implementation, gsd-code-reviewer and gsd-security-auditor for independent review, gsd-ui-researcher/gsd-ui-checker/gsd-ui-auditor for interface work, gsd-dom-verifier/gsd-verifier for verification, and gsd-integration-checker for the FlawCheck boundary. These agent files were observed under LOCAL_KIRO_HOME/agents.

Specialist roles below are assignments to that existing roster, not a request to build a second agent framework. The installed adapter says children cannot spawn further children; nested workflow steps remain with the top-level orchestrator or run inline. Inspect each selected agent's actual tool/resource frontmatter before dispatch. Do not rerun patch-agents.ps1 or alter global profiles as routine product work.

## Roles and triggers
| Role | Spawn when | Scope and tools | Model/effort policy |
|---|---|---|---|
| Orchestrator | Every authorized delivery session | Read all task context, delegate, integrate sequentially, maintain STATE | Strong reasoning model for planning/integration; normal effort for routine tracking |
| Evidence/domain reviewer | Identity, unit conversion, conflict, event, export or restore semantics change | Read source/tests/spec, reproduce failures, return findings; no product writes | Strongest suitable available model, high reasoning; do not economize here |
| Design engineer | A new screen or linked interaction needs design/implementation | One assigned UI slice and its tests; no shared domain edits without handoff | Capable coding/design model, medium; raise for complex state or accessibility |
| Browser/accessibility verifier | A vertical slice is ready | Browser tools, named fixtures, evidence folder; report observations | Capable tool-using model, medium; stronger for ambiguous failures |
| Data/contract researcher | Source semantics or FlawCheck boundary lacks evidence | Read-only local contracts and official sources; no guesses | Medium reasoning; escalate unresolved identity or licensing questions |
| Adversarial reviewer | Phase acceptance or cross-cutting repair | Fresh context, diff/spec/evidence, independent counterexamples | Strong reasoning, high for persistence/security; independent of author |
| Documentation assistant | Many verified outputs need indexing | Assigned docs only, no inference of results | Economical available model, low/medium; orchestrator verifies claims |

Choose from models actually available in the user's Kiro account; record the selected model and reason. Do not invent IDs, claim a model was used without observing it, or rely on silent downgrades for critical review. The low-cost role may be unnecessary when the orchestrator can finish faster.

## Delegation packet
Every assignment includes:
- Phase/task, user outcome and requirement IDs.
- Exact baseline, inputs and permitted output files.
- Decisions/invariants the agent must preserve.
- Expected acceptance checks and evidence format.
- Tools and operations permitted; prohibited areas.
- Time/context budget and completion signal: PASS, NEEDS_CHANGES or BLOCKED.
- Explicit prohibition on self-expanding scope, recursive delegation and shared status edits.

Children do not inherit the full chat reliably. Include required readings and the relevant authorization boundaries.

## Integration rules
Independent analysis can run in parallel. Parallel writers need disjoint files and agreed interfaces. Freeze the schema before domain/UI parallel implementation. If ownership overlaps, serialize; do not assume a subagent has an isolated filesystem. Use a separate branch/worktree only when the chosen environment actually supports it and the setup is recorded.

Only the orchestrator modifies .planning/STATE, ROADMAP and the authoritative task checklist. Specialists return evidence and diffs. The orchestrator inspects results, resolves conflicts, runs integration checks and decides phase status. A specialist saying “done” is not test evidence.

Use a dependency graph per bounded batch: contract → implementation → browser verification → independent review → repair. Re-plan the next batch when new work appears; do not assume a running native task graph can be edited. Limit review/repair to two loops before reporting the unresolved issue and revising the plan. Never terminate review merely because a token target was reached.

## Example assignments
**Domain reviewer:** “Review candidate-set-bound corrections and incoming field returns for R2, R3 and R7. Read the spec and task diff. Try stale revision, wrong tank/same grid, replayed packet and a new candidate after acceptance. Return reproducible findings and exact evidence. Read-only; do not edit the implementation.”

**Design engineer:** “Implement the approved Changes screen contract for R6/R9 after implementation is authorized. Own only the assigned components/styles/tests. Preserve semantic domain state and instant keyboard navigation. Use a linked selection, not independent pane state. Return desktop/narrow-screen evidence and unfinished states.”

**Verifier:** “Use actual controls for the selected phase workflow. Try the published sample and the named synthetic failures. Record exact revision, steps, expected/observed results, screenshots and console/network errors. Do not count a screenshot as proof of the underlying persistence behavior.”

## Cost and context discipline
Do not spawn agents for tiny copy edits, one-file reading, or duplicate summaries. Share small excerpts and paths instead of full history. Use deterministic checks before another model review. Ask the same reviewer to recheck a focused fix only when independence is preserved. Capture concise durable findings; do not create a fleet of agents to manufacture agreement.

Any necessary project-specific profile or permission adjustment must be prepared against the installed schema and applied only under later setup authorization; reuse the working global profiles by default. The main agent must verify that child permissions match the scoped parent policy before an unattended run.
