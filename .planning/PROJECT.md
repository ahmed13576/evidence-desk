# Inspection Replay Lab — Evidence Desk
Status: Phase 00 planning in progress (cloud session 2026-12-02); product plan drafted 2026-12-01.

## What This Is
A local inspection evidence workspace connecting revision comparison, source traceability, append-only review, field requests/returns and reproducible handoff. Future FlawCheck integration uses a verified file contract before shared code.

## Core Value
Know what changed in an inspection register, why, and what the next shift must do.

## Product
See "What This Is". Capabilities and screens: docs/FIELD-PRODUCT-PLAN.md.

## Users
Inspection data reviewers, field technicians and shift leads. Pilot demand and impact remain hypotheses.

## Constraints
Application implementation needs explicit owner authorization per phase (see the Execution policy section of STATE.md). Reuse the existing Kiro GSD installation with one orchestrator. Preserve existing starter, raw inspection sources, system junctions and no-hard-delete rule. No paid calls, deployment, publication or production integration without separate authorization.
Cloud sessions only: planning artifacts are committed on a session feature branch (`commit_docs: true`, set in `.planning/config.json`) so work can resume. The local fallback keeps its no-planning-commits preference and is not changed. Main is never merged automatically.

## Requirements
See REQUIREMENTS.md and the authoritative Kiro spec. Product/designer decisions are in docs/FIELD-PRODUCT-PLAN.md and docs/DESIGN-CONTRACT.md. Lifecycle and domain rules: .planning/phases/00-product-and-interaction-contract/00-LIFECYCLE-CONTRACT.md.

## Baseline
Cloud baseline: main @ 79e42716da5a23c5e355fd75c03e64166f70e1c0 (the earlier local baseline 651a6b6 is historical). Standalone starter with four-row demonstration and published point register. New roadmap capabilities are not implemented.

## Runtime bootstrap
Native GSD phase discovery covers Phases 1–7; Phase 00 is a recorded preflight (D15). The runtime is the vendored gsd-core 1.19.0 with the disclosed Kiro compatibility patch ce7561e (docs/GSD-CLOUD-COMPATIBILITY.md). Do not rerun greenfield setup in a way that overwrites this existing starter.
