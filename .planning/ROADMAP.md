# Evidence Desk roadmap
Phases 00 and 01 are closed (2026-12-03). Phases 02 onward are not started and need a new owner instruction. This is a standalone milestone; these numbers do not continue Nebuis phases.
Kiro task IDs T00–T07 correspond to phases 00–07.

| Phase | User-visible outcome | Dependencies | Required exit evidence |
|---|---|---|---|
| 00 — Product and interaction contract | A coherent case lifecycle and chosen desk layout, ready to implement | None | Spec traceability, **two layout alternatives evaluated with disposable interactive synthetic prototypes in the Phase 00 evidence area** (real browser and keyboard evidence, 00-PROTOTYPE-RESULTS.md), adversarial plan review, capability/version inventory; no unsupported platform claims |
| 01 — Receive and recover a case | Import one supported CSV, confirm mapping/units, save and reopen | 00 | R1/R2/R5/R8 parser and identity examples, atomic-write failure/reload checks, intake browser flow |
| 02 — Compare revisions | Identify changes and trace a selected point across history and source panes | 01 | R6/R9 classifications, mismatched scope handling, raw/normalized trace, keyboard/viewport evidence |
| 03 — Resolve with evidence | Review a conflict and append a source-backed decision | 02 | R2/R3/R10 24-order proof, stale decision reopening, historical revision view, no erased source |
| 04 — Close a field request | Export request, import response, review returned evidence | 03 | R7/R11 wrong-point, duplicate/stale return tests; complete request/return browser story |
| 05 — Issue a reproducible handoff | Preview blockers, export portable case, restore in fresh workspace | 04 | R4/R8/R11 corrupt/unsupported restore rejection, scope semantics, print/native zoom, exact source retention |
| 06 — Release evidence and craft | A polished, verified standalone demonstration | 05 | R9/R12 adversarial/domain/security/UI reviews, clean-clone smoke, real Kiro evidence, license/claim audit; deployment only when authorized |
| 07 — FlawCheck supervised pilot | Supported reviewed evidence arrives correctly in FlawCheck | 06 + receiving contract/pilot inputs | Actual receiving import, accepted/rejected contract fixtures, second vendor layout, supervised recovery and operator observations |

## Contest cut
Target 00–06 only if the full lifecycle can be verified before submission. Evaluate remaining time after 00 and every phase. Cut optional surface features first: atlas, attachment previews, QR transfer and saved filter presets. If a complete phase must be removed, update scope and submission claims explicitly. No fake UI controls for deferred features.

## Pilot boundary
Phase 07 needs permitted representative inputs and an actual receiver. Lack of those inputs does not block a standalone evidence-only export; it does block a compatibility claim. Multi-user accounts/sync and engineering assessment remain outside this milestone.

## Phase artifact convention
Each active phase owns CONTEXT, PLAN, REVIEW, VERIFICATION, SUMMARY and LEARNINGS documents as those steps occur. Do not prefill pass reports. A PLAN contains 2–4 vertical tasks with ownership, requirements, acceptance examples and evidence locations. Any changed behavior invalidates only the relevant earlier checks, identified explicitly.

## Phase details for native GSD bootstrap
Preserve these goals when reconciling with the installed runtime. Plans are not yet generated.

### Phase 00: Product and interaction contract
**Goal**: Chosen desk layout, domain cases and version-matched GSD setup
**Depends on**: None
**Requirements**: [R9, R12]
**Success Criteria**:
1. Chosen desk layout, domain cases and version-matched GSD setup.
2. Two disposable synthetic layout prototypes built and measured inside Phase 00 (not product code, not reused in Phase 01); no product prototype, and no native GSD run on real phases, recorded.
3. Matching verification and review evidence exists at the final tested revision.
**Plans**: 1 plan — 00-01-PLAN.md (orchestrator-written; native GSD reserves phase 0, see D15)
**Status 2026-12-03**: closed; see 00-SUMMARY.md. Earlier status, 2026-12-02: in progress. Preflight, lifecycle/interaction contract, interactive prototype comparison (revision-led chosen), reference research and independent reviews are recorded under phases/00-product-and-interaction-contract/. Closure state: see 00-EXIT-MATRIX.md and STATE.

### Phase 1: Receive and recover a case
**Goal**: Import, confirm units/mapping and reopen the same evidence
**Depends on**: Phase 00
**Requirements**: [R1, R2, R5, R8]
**Success Criteria**:
1. Import, confirm units/mapping and reopen the same evidence.
2. Malformed inputs, atomic-write failure and exact reimport verified.
3. Matching verification and review evidence exists at the final tested revision.
**Plans**: 3 plans, all complete (01-01, 01-02, 01-03). Verified 2026-12-03, see 01-VERIFICATION.md.

### Phase 2: Compare revisions
**Goal**: Linked comparison, history and raw sources explain a selected change
**Depends on**: Phase 1
**Requirements**: [R6, R9]
**Success Criteria**:
1. Linked comparison, history and raw sources explain a selected change.
2. Added/changed/absent/unmappable are distinct; scope mismatch is visible.
3. Matching verification and review evidence exists at the final tested revision.
**Plans**: TBD — planning only

### Phase 3: Resolve with evidence
**Goal**: Append decisions and reconstruct recorded revisions
**Depends on**: Phase 2
**Requirements**: [R2, R3, R10]
**Success Criteria**:
1. Append decisions and reconstruct recorded revisions.
2. All 24 fixture permutations; new candidates reopen old decisions.
3. Matching verification and review evidence exists at the final tested revision.
**Plans**: TBD — planning only

### Phase 4: Close a field request
**Goal**: Issue a request and review returned observations
**Depends on**: Phase 3
**Requirements**: [R7, R11]
**Success Criteria**:
1. Issue a request and review returned observations.
2. Wrong-case, duplicate and stale returns cannot silently resolve a conflict.
3. Matching verification and review evidence exists at the final tested revision.
**Plans**: TBD — planning only

### Phase 5: Issue a reproducible handoff
**Goal**: Export and restore an evidence-complete case
**Depends on**: Phase 4
**Requirements**: [R4, R8, R11]
**Success Criteria**:
1. Export and restore an evidence-complete case.
2. Fresh-browser restoration, corrupt rejection, real print/zoom checks.
3. Matching verification and review evidence exists at the final tested revision.
**Plans**: TBD — planning only

### Phase 6: Release evidence and craft
**Goal**: Verified complete standalone user journey
**Depends on**: Phase 5
**Requirements**: [R9, R12]
**Success Criteria**:
1. Verified complete standalone user journey.
2. Adversarial and formal selected GSD reviews, real Kiro evidence, bounded claims.
3. Matching verification and review evidence exists at the final tested revision.
**Plans**: TBD — planning only

### Phase 7: FlawCheck supervised pilot
**Goal**: Verified receiving import and supervised field exercise
**Depends on**: Phase 6 and approved external inputs
**Requirements**: [R4, R5, R12]
**Success Criteria**:
1. Verified receiving import and supervised field exercise.
2. Actual adapter contract check, second layout, measured pilot observations.
3. Matching verification and review evidence exists at the final tested revision.
**Plans**: TBD — planning only

## Phases
- [x] **Phase 00: Product and interaction contract** — planning preflight (closed 2026-12-03, 00-SUMMARY.md)
- [x] **Phase 1: Receive and recover a case** — supported CSV and durable case (closed 2026-12-03, 01-SUMMARY.md)
- [ ] **Phase 2: Compare revisions** — linked comparison desk
- [ ] **Phase 3: Resolve with evidence** — cited decisions and recorded history
- [ ] **Phase 4: Close a field request** — request/return/review loop
- [ ] **Phase 5: Issue a reproducible handoff** — portable restoration
- [ ] **Phase 6: Release evidence and craft** — observed acceptance and reviews
- [ ] **Phase 7: FlawCheck supervised pilot** — verified receiver and real field observations
