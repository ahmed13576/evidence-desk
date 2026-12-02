# Phase 00 layout alternatives — written evaluation
Status: paper evaluation, 2026-12-02. **No prototype was built or rendered.** DESIGN-CONTRACT step 3 assigns rendered prototypes to the first implementation phase. This document fixes the candidates, the tasks they are judged on, and the prototype test that confirms or overturns the paper choice.

Reference evidence used: (1) the starter's own appearance (evidence/p00-01, p00-04, n24-*): warm paper, ruled sections, editorial headline, compact tables; (2) the **proposed, not yet owner-approved** pair in 00-DESIGN-REFERENCES.md (GitLab merge-request changes docs; GOV.UK question pages), studied from fetched page text and rendered pages, not from the live products. The comparison below cites those observations where it uses them. No prototype was built, and this written comparison is not the interactive prototype gate.

## Tasks used for judging
1. **Find change → inspect source:** in a 40-point revision pair with 6 changes, open the 2nd changed point's two source rows.
2. **Inspect source → issue request:** from that point, draft a field request citing both rows.
3. **Review a return:** open a returned observation, compare it with prior evidence, and accept or reject it.
4. **Narrow use:** do task 1 at 320 px.

## A. Register-led desk
The left column is the full point register (all 40 points, changed ones marked). The centre shows the selected point's history. The right shows source and decision. Revision comparison is a filter ("show changed only").
## B. Revision-led desk
The left column is the **change list** for the confirmed comparison (6 items, grouped by category with scope counts). The centre holds history and source for the selected change. The right is the decision inspector. The full register is a secondary view reached from the case header.

## Evaluation
| Criterion | A. Register-led | B. Revision-led |
|---|---|---|
| Task 1 steps (keyboard) | Toggle filter, ↓×1, Enter = 3 actions; filter state is easy to forget | ↓×1, Enter = 2 actions; list *is* the work queue |
| Absent/out-of-scope visibility | Absent points sit among unchanged rows unless filtered; out-of-scope is hard to show | Each category is a labeled group with its scope sentence (00-LIFECYCLE-CONTRACT §3) |
| Task 2/3 | Equal: both use the decision inspector | Equal |
| Daily return value | Strong for a single-revision browse (starter's register job) | Strong for "what changed since last handoff" (product promise) |
| Narrow drill-in | List of 40 is long at 320 px | List of changes is short and prioritized |
| Risk | Generic table-browser feel; comparison becomes an afterthought | Empty when no comparison exists, so it needs a clear "register" fallback and an empty state |
| Fit with signature moment 1 | Indirect | Direct |

**Paper choice: B, revision-led** (matches DESIGN-CONTRACT default preference). Mitigation for its risk: with one import only, the desk opens in register mode with the message "Add a later revision to compare". The register view is kept from the starter.

## Prototype confirmation test (first UI phase, Phase 02 for the comparison desk)
D18 is **provisional** until this test runs. Paper action counts assume focus starts in the list and the filter is already off. The test starts from page load instead. Build both shells with the same fixture data (no persistence), at 1440 and 320 px. Run tasks 1–4 by keyboard and by pointer in each layout, alternating which layout goes first. For each run record: actions from page load to task end, wrong-point selections, orientation losses (focus or identity bar not showing the target point), and screenshots. Choose the layout with fewer wrong-point selections. On a tie, choose fewer orientation losses. If that also ties, choose fewer total actions across tasks 1–4. Either layout can win. Record the result in that phase's REVIEW with Before | After | Why. Phase 01 only needs the Cases and Intake screens, which are layout-independent.
