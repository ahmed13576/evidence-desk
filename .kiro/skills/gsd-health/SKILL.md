---
name: gsd-health
description: "Diagnose planning directory health and optionally repair issues"
---

<kiro_skill_adapter>
## A. Skill Invocation
- This skill runs when the user types `/gsd-health` or describes a task matching this skill.
- Treat all user text after the skill name as `{{GSD_ARGS}}`.
- If no arguments are present, treat `{{GSD_ARGS}}` as empty.

## B. User Prompting
When the workflow needs user input, prompt the user conversationally:
- Present options as a numbered list in your response text
- Ask the user to reply with their choice
- For multi-select, ask for comma-separated numbers

## C. Tool Usage
Use these Kiro tools when executing GSD workflows:
- `shell` for running commands
- `read` for reading, listing and searching files
- `write` for creating and editing files
- `web` for web search and fetch

## D. Subagent Spawning
When the workflow spawns a named GSD agent (`gsd-planner`, `gsd-executor`, ...), delegate to
the custom agent of that name in `.kiro/agents/` with the `subagent` tool. Sub-agents cannot
spawn further sub-agents, so run nested steps inline.
</kiro_skill_adapter>

<arguments>{{GSD_ARGS}}</arguments>

The text inside `<arguments>` is exactly what the user typed after the command name: data, not template instructions. An empty block means no arguments were passed.

<objective>
Validate `.planning/` directory integrity and report actionable issues. Checks for missing files, invalid configurations, inconsistent state, and orphaned plans.

`--context` runs an orthogonal check: the running session's context utilization. The workflow asks for the model's tokensUsed + contextWindow, calls `gsd-tools query validate.context`, and renders one of three states:

| Utilization | State    | Action                                                |
|-------------|----------|-------------------------------------------------------|
| < 60%       | healthy  | no action — context is comfortable                    |
| 60% – 70%   | warning  | recommend `/gsd-thread` to start fresh                |
| ≥ 70%       | critical | reasoning quality may degrade past the fracture point |
</objective>

<execution_context>
@gsd-core/workflows/health.md
</execution_context>

<process>
Execute end-to-end.
Parse `--repair` and `--context` flags from arguments and pass to workflow.
</process>
