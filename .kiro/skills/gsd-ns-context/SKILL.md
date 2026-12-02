---
name: gsd-ns-context
description: "codebase intel | map graphify docs learnings mempalace"
---

<kiro_skill_adapter>
## A. Skill Invocation
- This skill runs when the user types `/gsd-ns-context` or describes a task matching this skill.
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

Route to the appropriate codebase-intelligence skill based on the user's intent.
`gsd-scan` and `gsd-intel` were folded into `gsd-map-codebase` flags by #2790.

| User wants | Invoke |
|---|---|
| Map the full codebase structure | gsd-map-codebase |
| Quick lightweight codebase scan | gsd-map-codebase --fast |
| Query mapped intelligence files | gsd-map-codebase --query |
| Generate a knowledge graph | gsd-graphify |
| Update project documentation | gsd-docs-update |
| Extract learnings from a completed phase | gsd-extract-learnings |
| Recall prior decisions and patterns before planning | gsd-mempalace-recall |
| File a phase artifact into MemPalace | gsd-mempalace-capture |

Invoke the matched skill directly using the Skill tool.
