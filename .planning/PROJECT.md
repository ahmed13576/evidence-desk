# Inspection Replay Lab — Evidence Desk
Status: planning draft, 2026-12-01.
Core value: know what changed in an inspection register, why, and what the next shift must do.

## Product
A local inspection evidence workspace connecting revision comparison, source traceability, append-only review, field requests/returns and reproducible handoff. Future FlawCheck integration uses a verified file contract before shared code.

## Users
Inspection data reviewers, field technicians and shift leads. Pilot demand and impact remain hypotheses.

## Constraints
Planning only until authorized; application implementation belongs to Kiro. Reuse the existing Kiro GSD installation with one orchestrator. Preserve existing starter, raw inspection sources, system junctions and no-hard-delete rule. No planning commits, paid calls, publication or production integration in this planning pass.

## Requirements
See REQUIREMENTS.md and the authoritative Kiro spec. Product/designer decisions are in docs/FIELD-PRODUCT-PLAN.md and docs/DESIGN-CONTRACT.md.

## Baseline
Standalone starter at 651a6b6, with four-row demonstration and published point register. New roadmap capabilities are not implemented.

## Runtime bootstrap
These are draft native-GSD inputs. Reconcile with installed templates/schema, retain locked decisions, and confirm runtime phase discovery before executing a phase. Do not rerun greenfield setup in a way that overwrites this existing starter.
