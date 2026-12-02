# Kiro contribution record
Records only work actually performed in Kiro sessions. The starter application, the original plans (product plan, design contract, runbook, orchestration, autonomy proposal, spec R1–R12/T00–T07) and the cloud adaptation, including the compatibility patch `ce7561e` and its test and document, were prepared by Codex. They are **not** Kiro contributions.

## 2026-12-02 pass 1 — Kiro Web cloud session, Phase 00 preflight and planning
- Environment: Kiro Web (Vibe mode), model "Auto" (server-selected; exact model not observable), Linux sandbox. Branch `kiro/phase-00-planning` from `79e4271`.
- Executed: readiness preflight with real outputs (00-PREFLIGHT.md, historical); Playwright MCP click-through on Node 22 (7 screenshots, 2 downloads) and a core Node 24 rerun (2 screenshots); one independent review by the gsd-plan-checker agent (workflow wf_21c91a01271f2a4b; raw report 00-REVIEW-RAW.md; NEEDS_CHANGES, 18 findings).
- Surfaced then: `init` rejected the `kiro` runtime marker; phase 0 is reserved by gsd-core; default Node was 22 while 24 is required; the draft Alt+arrow revision shortcut collided with browser Back/Forward (D19).
- Authored: 00-CONTEXT, 00-PREFLIGHT, first lifecycle contract, layout paper evaluation, 00-01-PLAN, first 00-REVIEW, DESIGN-CONTRACT Phase 00 section, REQUIREMENTS traceability, D15–D24, T00 notes.

## 2026-12-02 pass 2 — Kiro Web cloud session, verification, patch review and final reviews
- Environment: orchestrator session reported as Claude Sonnet 5.5. Dispatched workflow steps reported `claude-sonnet-5.5`, effort high, through the launcher; the agents' own contexts did not confirm a model.
- Incorporated Codex's `ce7561e` by merge `290d1c8` with no conflict. Did not set runtime claude, run an installer or change permissions.
- Found and fixed by Kiro: (1) the delivered compatibility test failed on Linux, because GSD only reads project agents when a manifest or the global `~/.kiro/agents` exists, and phase 0 is reserved only while no `phases/00-*` folder exists. The test was corrected in `test/gsd-kiro-compatibility.cjs` only. (2) Three agent files (`gsd-verifier`, `gsd-code-reviewer`, `gsd-code-fixer`) had invalid YAML (`@mcp` unquoted). Quoted in the repo. **Dispatch of those three still fails in this session, and the personal bundle still has the invalid files.**
- Measured by Kiro: the no-Claude-model-ID guarantee depends on `.planning/config.json` (missing file gives sonnet/opus/sonnet). The Kiro descriptor fails the engine's own validator on four converter names (confirmed independently after a reviewer reported it).
- **Hook observed.** The `PostFileSave` hook fired three times (13:46:46, 14:06:01, 14:06:12 UTC). Evidence is the npm logs under `/root/.npm/_logs`, which are not committed. It fires only for matching files. Its action `npm test` runs from `/projects/sandbox`, where no package.json exists, so it fails with ENOENT and runs no tests. The hook was not changed.
- Browser: Node 24.22.1, five widths, keyboard tab order and activation, reduced-motion emulation, glyph and contrast measurement (12 `n24-*` screenshots plus 2 `p00n24-*`). Found a starter defect: Enter on "Load documented correction" moves focus to `<body>`. Found a missing glyph for `→` in this sandbox's fonts.
- Skills: loaded `apple-design`, `emil-design-eng` and `frontend-ui-engineering`; this corrected three gaps in the first interaction spec.
- Reference study: GitLab merge-request changes docs and GOV.UK question pages fetched and rendered; later accepted by the owner as interaction research only. Licences verified in the third run. No reference screenshot is committed.
- Independent reviews of the final documents: gsd-plan-checker (pass 1), then fresh `wf-design-reviewer` (wf_fd9022bd1ef18538: NEEDS_CHANGES, 0 blocker, 8 major, 8 minor) and `wf-code-reviewer` on the adapter (wf_03a15bcfbcb38af1: PASS, 9 minor). Dispositions in 00-REVIEW.md. Two probes (`gsd-planner`, `gsd-plan-checker`) confirmed dispatch of 32 of 35 agents' registry entries.
- Not done by Kiro: no application code; no native `/gsd-plan-phase`, `/gsd-verify-work` or `/gsd-code-review` run; no prototype; Figma and Miro untouched; no push until the owner authorized it (see STATE).

## 2026-12-02 pass 3: completion run
- Environment: Kiro Web, orchestrator "Claude Sonnet 5.5". Dispatched steps reported `claude-sonnet-5.5`, effort high, by the launcher; no agent confirmed its own model.
- **Genuine Kiro-session contributions, each with a before and an after:**
  1. *Compatibility test did not exercise project-agent discovery.* Before: it passed on Windows only because `~/.kiro/agents` exists there. After: clean-HOME test, config mutations, validator pin, layout refusal pin; nine mutation checks. Found along the way: `GSD_AGENTS_DIR` disables the unknown-runtime refusal.
  2. *The descriptor's converter names are not in the engine.* Three substitutions were tested; none is correct. Installation is declared unsupported and pinned.
  3. *Enter on the correction button dropped keyboard focus to the page body, and `→` rendered as an empty box.* Both repaired with stub-DOM regression tests that fail when the old code returns.
  4. *The prototype comparison found a pointer wrong-row bug in its own focus handler* (a click chose the first list item). Reproduced, fixed, whole protocol rerun.
  5. *The live hook ran `npm test` from a directory with no package.json.* The hook Kiro loads is the personal copy, not the repo copy (marker test). A helper that resolves the repository from the saved file's path was written and unit-tested, and one real Kiro-triggered successful run was captured (through a temporary workspace shim, on Node 22).
  6. *The `R7.4` text, read literally, made every return stale after any event.* Amended to a dependency rule with 25 acceptance examples (12 in the first draft, widened after a round 4 domain review) (owner decision D25).
  7. *Six statements gave conflicting authorization.* Reduced to one Execution policy section in STATE.
- **Native GSD:** three `init` entry points, two named agents (`gsd-planner`, `gsd-plan-checker`) and a plan, check, revise, re-check loop in a synthetic scratch project. Not a full workflow. `gsd-verifier`, `gsd-code-reviewer` and `gsd-code-fixer` could not be dispatched (personal definitions still invalid, read-only to the session).
- Kiro hooks: observed firing on 2026-12-02, with and without a successful action. Hook output itself is not shown to the model; the evidence is the npm log and the helper's own log.
- Not done by Kiro: no Phase 01 work, no installer, no permission change, no product feature.
