# Evidence Desk in Kiro cloud sessions
This is the cloud publication of the local starter and expanded product plan. The cloud adaptation adds development tooling/configuration, not the planned product implementation.

## Runtime
Use Node 24 or newer. No app dependency install or API key is required for the starter.
Run npm test, then npm start. Use the built-in browser against http://127.0.0.1:4173 inside the sandbox.
Verify GSD with: node gsd-core/bin/gsd-tools.cjs runtime-identity
Inspect planning with: node gsd-core/bin/gsd-tools.cjs query roadmap.analyze
Run from the repository root. Native GSD initialization of the draft milestone remains to reconcile; do not claim it passed merely because the files exist.

## First cloud task — readiness preflight
Read .kiro/steering/evidence-cloud.md, README, .planning/STATE and ROADMAP, the product/design/orchestration guides and Kiro spec. Perform readiness checks only: identify revision, available tools/models and Node version; verify the vendored GSD runtime identity; run starter tests; start the app and click through replay and the published point register in the built-in browser. Save screenshots and actual results. Verify that GSD skills and agents resolve the repository-relative runtime references. Report exact blockers. Do not implement features, deploy or invoke paid providers in this preflight.

## Implementation task — after preflight passes
**Scope check first.** What is authorized in any given session is stated only in the Execution policy section of .planning/STATE.md. This section describes the intended full task. It does not by itself authorize any phase. The Execution policy decides what is authorized now.
Implement Evidence Desk release phases 00–06 using the existing GSD orchestrator and native Kiro spec. Once the owner authorizes this task in the Execution policy, it supersedes the historical PLAN ONLY restriction for the phases named there. Until then it does not. Phase 07 and external deployment remain out of scope.
Read the cloud adapter, product plan, design contract, orchestration guide, spec and current state. Reconcile native GSD phase discovery without overwriting the plan. Follow context, research, plan, plan-review, implementation, browser verification, independent review, repair/reverification, summary and learnings. Use the installed GSD skills and named agents with one orchestrator and at most two useful specialists.
Honor the Apple/Emil/frontend design contract: linked changes/history/source/decision views, instant repeated keyboard navigation, accessible gesture alternatives and complete failure states. Complete the field request/return/review loop and portable handoff recovery.
Exercise actual controls and capture evidence at the tested revision. Fix blocking adversarial/security/accessibility findings before closing each phase. Commit resumable planning and implementation to the session feature branch and open a PR; never merge automatically.
Use actual cloud tools and paths. Do not claim native Windows checks, field adoption, Kiro contribution or FlawCheck compatibility without matching evidence. No hard deletion, force push, deployment, private inspection data or external paid provider calls. Record genuine blockers and next actions instead of inventing success.

## Configuration parity and limits
72 GSD skill adapters and 35 GSD agents are committed under .kiro. The full MIT diagram skill is committed too; its personal upload uses a small entry point because the uploader permits only 50 files per skill.
The personal upload bundle contains the local 87 skills plus apple-design and emil-design-eng, five steering files and two project hooks. Upload completion must be verified separately.
Powers/MCP are configured separately; never import literal local credentials. Windows-only tools, local AWS profiles, sessions, caches, identities and private memory are excluded. Keep cloud-to-local synchronization off if cloud paths would interfere with the local fallback.

## Provenance
An external AI coding assistant prepared the starter, plans and cloud adaptation. Record actual Kiro contributions separately. Published data retain CC BY 4.0 attribution. See THIRD-PARTY-NOTICES.md for development tooling.
