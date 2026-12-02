# Inspection Replay Lab state
Updated: 2026-12-02 (Kiro Web cloud session)
Mode: PHASE 00 PLANNING ONLY (cloud authorization below)
Milestone: Evidence Desk — closed inspection evidence lifecycle
Baseline: main @ 79e42716da5a23c5e355fd75c03e64166f70e1c0 (the earlier local baseline 651a6b6 is historical)
Session branch: kiro/phase-00-planning. Phase 00 artifacts are in local commit d7ba4c5 and the follow-up STATE commit. **Not pushed:** Kiro's action check blocked `git push` in this session, and I did not retry. No PR, no merge.
Current phase: 00 — product and interaction contract, **in progress, awaiting owner decision**

## Authorization recorded
2026-12-02 owner instruction: execute only Phase 00 (cloud readiness, design and planning preflight). Phase 00 planning artifacts may be updated and committed on a session feature branch. No application code, dependency installation, permission edits, paid calls, deployment, merge to main, changes to the local fallback, or Phase 01+. Miro standalone MCP save left untouched. Under the cloud adapter, this overrides the historical no-planning-commits note for this session only.

## Observed baseline
Starter (four-row replay + WBT-S6 point register) passes 2/2 tests on Node 22.23.4 and 24.22.1. Browser click-through passed at 1440 and 320 px with no console errors. Expanded features are not implemented. Details: phases/00-product-and-interaction-contract/00-PREFLIGHT.md.

## Phase 00 artifacts
| Artifact | Purpose |
|---|---|
| phases/00-product-and-interaction-contract/00-CONTEXT.md | Authorization, locked inputs, open inputs |
| 00-PREFLIGHT.md + evidence/ | Inventory, commands, browser results, 7 screenshots, 2 downloads |
| 00-LIFECYCLE-CONTRACT.md | Lifecycle events, identity, comparison, staleness, readiness, failure/recovery, release slice, GSD reconciliation |
| 00-LAYOUT-ALTERNATIVES.md | Register-led vs revision-led paper evaluation + prototype test |
| 00-01-PLAN.md | Phase 00 tasks and exit gates |
| 00-REVIEW.md + 00-REVIEW-RAW.md | Independent gsd-plan-checker review (NEEDS_CHANGES, 18 findings) and dispositions; fixes not re-reviewed |
| docs/DESIGN-CONTRACT.md (appended section) | Linked panes, keyboard map, narrow states, motion by frequency, failure states |
| docs/KIRO-EVIDENCE.md | Kiro-only contribution record |
Also updated: REQUIREMENTS.md (traceability), DECISIONS.md (D15–D24), ROADMAP.md (Phase 00 plan/status), spec tasks.md (T00 notes, unchecked), spec design.md (pointer to lifecycle contract).

## Checks run this session
`node gsd-core/bin/gsd-tools.cjs runtime-identity` → @opengsd/gsd-core 1.19.0 · `query roadmap.analyze` → 7 phases (1–7), next "1", no checkbox conflicts (re-run after edits: unchanged) · `query init.plan-phase 1` → runtime "kiro" not registered · `query validate.health` → degraded (W001×2, W003, W019) · `npm test` (Node 22) and `node --test` (Node 24) → 2/2 pass · server allow-list curl → expected 200/404 · Playwright MCP click-through on Node 22 and core re-run on Node 24 → see 00-PREFLIGHT.md · independent review wf_21c91a01271f2a4b → NEEDS_CHANGES; F01–F18 dispositioned.

## Blockers
1. **Native GSD init blocked:** gsd-core/.gsd-runtime = `kiro` is not in the 1.19.0 capability registry (registered ids include claude, codex, cursor and others, but not kiro). `init.*` and therefore /gsd-plan-phase and /gsd-execute-phase fail. In a scratch copy outside the repo, `"runtime":"claude"` in .planning/config.json made `init.plan-phase 1` succeed, but it resolves Claude model aliases (opus/sonnet), which are not the models used in Kiro.
2. **Reference screens:** the owner has not named two permitted reference screens, so the T00 reference study is not done.
3. Phase 0 cannot be discovered natively (sentinel). Resolved by D15, not a blocker.

## Not verified / limitations
Native Windows dialogs/print, real 200% zoom, screen reader, touch, Chrome DevTools MCP, kiro-cli headless, personal skill upload completeness, exact model identity, hook invocation. Sandbox: background processes do not survive a shell call. The headless font lacks a "→" glyph.

## Review status
Major findings F01–F08 and F10 were fixed in the artifacts, and the minor ones were fixed or deferred. No second independent pass has been made. Recommended before Phase 01 planning.

## Next owner decision
How to make native GSD runtime resolution work for Phase 1 (see the question in the session report). After that, name or waive the two reference screens. Then Phase 00 can close with SUMMARY/LEARNINGS and T00 checked. Phase 01 requires separate authorization.

## Scope boundaries
Standalone repository; no changes to Nebuis/FlawCheck/Netlify. No hard deletion, paid call, deployment, publication or permission modification.

## Completion rule
Check off a task only with matching observed evidence at the tested revision. Kiro spec checkboxes are authoritative task completion; ROADMAP/STATE summarize them. Starter test counts never validate planned features.

## Installed workflow context
Cloud: vendored gsd-core 1.19.0 at repo root; 73 skill dirs, 35 agents, 2 hooks under .kiro. The local fallback (Kiro IDE 1.4.154 under LOCAL_KIRO_HOME with C:/D: junctions) is unchanged and was not inspected from the cloud.
