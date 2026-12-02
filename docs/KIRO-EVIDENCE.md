# Kiro contribution record
Records only work actually performed in Kiro sessions. The starter application, the original plans (product plan, design contract, runbook, orchestration, autonomy proposal, spec R1–R12/T00–T07) and the cloud adaptation were prepared by Codex. They are **not** Kiro contributions.

## 2026-12-02 — Kiro Web cloud session, Phase 00 preflight and planning
- Environment: Kiro Web (Vibe mode), model "Auto" (server-selected; exact model not observable), Linux sandbox. Branch `kiro/phase-00-planning` from `79e4271`.
- Executed: readiness preflight with real outputs (00-PREFLIGHT.md); Playwright MCP click-through on Node 22 (7 screenshots, 2 downloads) and a core re-run on Node 24 (2 screenshots); one independent review by the gsd-plan-checker agent (workflow wf_21c91a01271f2a4b, raw report 00-REVIEW-RAW.md, verdict NEEDS_CHANGES, 18 findings, dispositions in 00-REVIEW.md, fixes not re-reviewed).
- Defects/limitations surfaced by Kiro in this session:
  1. gsd-core 1.19.0 rejects the vendored runtime marker `kiro` (`init.plan-phase` → "Runtime \"kiro\" is not registered in the capability registry"). Native /gsd-plan-phase cannot initialize as shipped.
  2. gsd-core reserves phase 0, so roadmap Phase 00 is never discovered natively.
  3. The default sandbox Node is 22.23.4, while the project requires 24+. Node 24.22.1 is installed off-PATH. Tests pass on both.
  4. Orchestrator self-check: the revision shortcut Alt+←/→ collides with browser Back/Forward (D19).
  5. The reviewer found rule defects in the first draft lifecycle contract. Point vs observation identity, unscoped Reading_ID anchors, date-blind coverage, restore case-ID breaking field returns, case-wide staleness and a browser-reserved F6 binding were fixed in the contract (D16, D17, D22–D24).
- Authored: 00-CONTEXT, 00-PREFLIGHT, 00-LIFECYCLE-CONTRACT, 00-LAYOUT-ALTERNATIVES, 00-01-PLAN, 00-REVIEW, DESIGN-CONTRACT "Phase 00 interaction specification", REQUIREMENTS traceability, D15–D24, spec T00 status notes.
- Not done by Kiro here: no application code, no hook invocation observed (the PostFileSave hook targets src/test files and none were edited), no native GSD workflow execution, no prototype, no re-review of the fixes.
