---
name: gsd-new-milestone
description: "Start a new milestone cycle — update PROJECT.md and route to requirements"
---

<kiro_skill_adapter>
## A. Skill Invocation
- This skill runs when the user types `/gsd-new-milestone` or describes a task matching this skill.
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
Start a new milestone: questioning → research (optional) → requirements → roadmap.

Brownfield equivalent of new-project. Project exists, PROJECT.md has history. Gathers "what's next", updates PROJECT.md, then runs requirements → roadmap cycle.

**Creates/Updates:**
- `.planning/PROJECT.md` — updated with new milestone goals
- `.planning/research/` — domain research (optional, NEW features only)
- `.planning/REQUIREMENTS.md` — scoped requirements for this milestone
- `.planning/ROADMAP.md` — phase structure (continues numbering)
- `.planning/STATE.md` — reset for new milestone

**After:** `/gsd-plan-phase [N]` to start execution.
</objective>

<execution_context>
@gsd-core/workflows/new-milestone.md
@gsd-core/references/questioning.md
@gsd-core/references/ui-brand.md
@gsd-core/templates/project.md
@gsd-core/templates/requirements.md
</execution_context>

<context>
Milestone name: the `<arguments>` block (optional - will prompt if not provided)

Project and milestone context files are resolved inside the workflow (`init new-milestone`) and delegated via `<required_reading>` blocks where subagents are used.
</context>

<process>
Execute end-to-end.
Preserve all workflow gates (validation, questioning, research, requirements, roadmap approval, commits).
</process>
