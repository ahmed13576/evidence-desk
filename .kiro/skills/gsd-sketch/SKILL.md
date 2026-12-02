---
name: gsd-sketch
description: "Sketch UI/design ideas with throwaway HTML mockups, or propose what to sketch next (frontier mode)"
---

<kiro_skill_adapter>
## A. Skill Invocation
- This skill runs when the user types `/gsd-sketch` or describes a task matching this skill.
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
Explore design directions through throwaway HTML mockups before committing to implementation.
Each sketch produces 2-3 variants for comparison. Sketches live in `.planning/sketches/` and
integrate with GSD commit patterns, state tracking, and handoff workflows. Loads spike
findings to ground mockups in real data shapes and validated interaction patterns.

Two modes:
- **Idea mode** (default) — describe a design idea to sketch
- **Frontier mode** (no argument or "frontier") — analyzes existing sketch landscape and proposes consistency and frontier sketches

Does not require prior new-project setup — auto-creates `.planning/sketches/` if needed.
</objective>

<execution_context>
@gsd-core/workflows/sketch.md
@gsd-core/workflows/sketch-wrap-up.md
@gsd-core/references/ui-brand.md
@gsd-core/references/sketch-theme-system.md
@gsd-core/references/sketch-interactivity.md
@gsd-core/references/sketch-tooling.md
@gsd-core/references/sketch-variant-patterns.md
</execution_context>



<context>
Design idea: the `<arguments>` block

**Available flags:**
- `--quick` — Skip mood/direction intake, jump straight to decomposition and building. Use when the design direction is already clear.
- `--wrap-up` — Package sketch design findings into a persistent project skill for future build conversations. Runs the sketch-wrap-up workflow.
</context>

<process>
Parse the first token of the `<arguments>` block:
- If it is `--wrap-up`: strip the flag, execute the sketch-wrap-up workflow end-to-end.
- Otherwise: execute the sketch workflow end-to-end.

Preserve all workflow gates (intake, decomposition, target stack research, variant evaluation, MANIFEST updates, commit patterns).
</process>
