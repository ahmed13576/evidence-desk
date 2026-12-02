# Inspection Replay Lab — Evidence Desk
Planning revision: 2026-12-01. Proposed product; the existing starter remains unchanged.

## Product promise
**Know what changed, why it changed, and what the next shift must do.**
A working inspection register rarely arrives as one trustworthy spreadsheet. It arrives as revisions, field notes, missing readings and disputed values. Evidence Desk connects those fragments into a reviewable case: receive → compare → investigate → request → return → review → hand off.

The primary buyer hypothesis is the inspection contractor's data/review lead. The daily users are the reviewer reconciling registers and the field technician answering a precise question. The product owns evidence preparation before FlawCheck's engineering assessment. It does not decide fitness for service, certify code compliance or generate inspection intervals.

## Why someone would return tomorrow
A replay demo explains a defect once. A persistent case remembers which source revision was reviewed, which questions remain open, what changed since the last handoff and whether that handoff is now stale. The useful accumulated asset is a traceable local history of an inspection job. Defensibility must come from proven import contracts, source fidelity, dependable recovery and observed field workflows; visual sophistication alone is reproducible.

## Six connected capabilities
| Capability | Operator experience | Depth underneath it | First delivery |
|---|---|---|---|
| Revision comparison | Drop in a later register and immediately see added, changed, absent and unmappable records. Select one change to see its two sources and point history together. | Confirmed asset/context identity, versioned mapping, explicit comparison scope, duplicate detection, no inference that absence means deletion. Separate mapping changes from measurement changes. | Phase 02 |
| Evidence workbench | Pin two conflicting readings. Trace each back to raw cells, unit conversion and source line. Scrub recorded revisions to see which evidence was known then. | Immutable sources, deterministic projection, append-only decisions, historical vs current state, exact candidate-set binding. No inferred interpolation between readings. | Phases 02–03 |
| Field request and return | Turn a disputed point into a concise offline work packet. A technician records an answer or new observation; the reviewer compares it with the old evidence before accepting it. | Packet IDs, expected case revision, point identity, schema validation, duplicate return handling, stale-response review, preserved original evidence. Receiving a reply never silently resolves a conflict. | Phase 04 |
| Handoff readiness | See the actual blockers for a selected handoff, including missing expected points when an approved scope exists. Open each blocker where it can be fixed. | Explicit source-of-scope, distinct coverage/review/measurement concepts, affected-output invalidation. “Data prepared” never means “asset safe.” | Phases 04–05 |
| Portable case and recovery | Reopen where the shift stopped, export a complete case, restore it in a clean browser and reproduce the decisions. | Atomic storage, migrations, quota failures, two-tab revision checks, manifest validation and local attachments by digest. | Phase 01 foundation, Phase 05 proof |
| FlawCheck handoff | Preview exactly which records will cross into the assessment workspace, including exclusions and evidence links. | Versioned adapter, actual receiving-contract tests, strict blocker propagation and a separate evidence manifest. | Phase 07, after release slice |

These are one case lifecycle, not six unrelated navigation destinations. File import, search, filtering, keyboard navigation and print are supporting capabilities throughout.

## The memorable interaction: one selection, four explanations
The desk's central “Changes” view is a dense revision comparison. Selecting a changed point coordinates:
1. A timeline of actual observations, with uncertainty shown as separate candidates.
2. Original and incoming source rows, with raw and normalized values clearly separated.
3. The decision record: what was accepted, what remains unresolved and what evidence supports it.
4. The handoff consequence: which draft packet or export is affected.

A comparison handle reveals before/after columns. It is optional; named buttons and keyboard controls expose the same information. Values never tween through invented numbers. A revision rail moves through stored revisions, not simulated continuous time. Its purpose is to answer “when did this claim enter our work?”, not to look like a trading terminal.

## Three signature moments
**Moment 1 — The register changed.** A reviewer opens an incoming revision. Only the changed scope is highlighted; selecting a point keeps identity visible across the whole desk. An incoming measurement is traced back to its source within the same screen.

**Moment 2 — Uncertainty becomes a useful field action.** From a conflict, create a request containing the exact point, competing claims, requested evidence and a printable label. A returned observation joins the history as new evidence. The reviewer can accept, reject with a reason, or leave it open.

**Moment 3 — A handoff you can reopen.** Export the case, restore it in a fresh workspace and recover the same unresolved items and decisions. A later import visibly marks the old handoff out of date. This is the closing demonstration, backed by a real recovery test.

## Screen structure
- **Cases:** resume a local job; show source revision, saved state and unfinished field requests. Empty state opens the published example or a supported CSV. No fabricated organization dashboard.
- **Desk:** left queue, center changes/history/register, right evidence inspector. Persistent case/asset identity and a small handoff strip. Switch views within the same selection context.
- **Field packet:** a full-width task on narrow screens, with point, question, source excerpt, unit and answer action before secondary history. Explicit “saved on this device” vs “downloaded” vs “received by reviewer”.
- **Handoff review:** print-oriented summary, inclusions/exclusions, unresolved work, source versions and restore/export controls.

See DESIGN-CONTRACT.md for hierarchy, layout, motion and state requirements.

## Scope with a deadline
**Contest target:** Phases 00–06, with one supported CSV contract and one complete request/return loop. They are planned, not promised for the deadline. Run an early timebox check after Phase 00 and after each vertical slice. If time is short, retain one polished end-to-end case and disclose the omitted features. Do not remove a validation gate to make a video.

**First supervised field pilot:** Phase 07, two actual vendor layouts, actual FlawCheck ingestion and a restoration exercise on the intended devices. Accounts, shared editing, organization permissions and synchronization require a separate pilot design; person-entered names in local cases are not authentication.

**Later only with evidence of need:** source-document regions and image annotation, QR packet transfer, vendor mapping profiles, bulk request grouping, expected-point scope import, optional document extraction. Do not add generic chat, a 3D digital twin, live sensor dashboards or AI risk scores to fill a feature list.

## Datasets and honest demonstrations
Keep the published WBT-S6 subset: 420 readings across 40 point labels. It contains no duplicate point/date keys and no measured asset geometry or authoritative campaign schedule. Use it for real history/source tracing, not manufactured conflict claims.

Create separately labeled synthetic later-register and field-return fixtures for the comparison and closure story. A modified public-data derivative must retain attribution and conspicuously identify inserted changes. Prefer a wholly synthetic case for adversarial examples. Never imply those injected faults occurred in the published data. The “point atlas” is a labeled index, not a tank drawing, unless a permitted geometry mapping is actually supplied.

Keep the four-reading P-17 fixture and exhaustive 24-order proof as an accessible explanatory view inside the evidence workbench. For large datasets, group/index deterministically and test invariance with bounded permutations; do not enumerate factorial orders.

## Adoption hypothesis and impact measurement
An inspection lead adopts this if it reduces clarification loops without hiding uncertainty. Test with two field operators and two reviewers over two shift handoffs, with consent and approved records. Compare matched tasks against their current spreadsheet/email workflow; alternate order to expose learning effects.

Measure time to find the correct source, wrong-point associations, unresolved issues incorrectly exported, clarification round trips, and successful case restores. Record denominators and failed tasks. Do not advertise time savings before measuring them. Zero wrong-point exports and complete recovery of accepted evidence are release gates, not marketing estimates.

## Adversarial product decisions
| Temptation | Failure it creates | Decision |
|---|---|---|
| More dashboards and summary scores | Attractive numbers conceal missing scope and ambiguous meaning | Named blockers and actual counts; no composite “confidence” or safety score |
| Automatically choose the lowest reading | Replaces evidence review with an undocumented engineering assumption | Preserve candidates; require a cited decision |
| Call every missing row a deleted measurement | Different revision scopes look like data loss | “Not present in incoming file” until scope is established |
| Simulated live collaboration | Implies identities, delivery and concurrency guarantees absent from a local tool | Portable packets and explicit handoff receipt; shared editing is later |
| Animate every row selection | Makes repetitive review slower | Instant keyboard/list navigation; motion only explains occasional state changes |
| Claim public sample equals field validation | Confuses published data with observed operational use | Separate dataset fidelity, software tests and supervised pilot results |
| Full feature list before a working loop | Leaves many shallow screens | Deliver the closed case lifecycle in vertical slices |
