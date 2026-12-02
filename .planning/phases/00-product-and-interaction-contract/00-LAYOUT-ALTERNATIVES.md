# Phase 00 layout alternatives — written evaluation
Status 2026-12-02: **method and paper analysis.** The owner then authorized disposable interactive prototypes inside Phase 00 (D27). They were built and measured. The results and the choice are in 00-PROTOTYPE-RESULTS.md. Read this file for the candidates, the tasks and the pre-registered rule, and that file for what happened.

Reference evidence used: (1) the starter's own appearance (evidence/p00-01, p00-04, n24-*): warm paper, ruled sections, editorial headline, compact tables; (2) the pair in 00-DESIGN-REFERENCES.md, **accepted by the owner as interaction research only (D26)** (GitLab merge-request changes docs; GOV.UK question pages), studied from fetched page text and rendered pages, not from the live products. The comparison below cites those observations where it uses them. This written comparison is not itself the interactive prototype gate.

## Tasks used for judging
The paper evaluation named four tasks. The measured run used the tasks below, which replaced them (details and the single disclosure of T4 are in 00-PROTOTYPE-RESULTS.md, "Method").
1. **T1 find a change and inspect its source**, where the target label is ambiguous (`SYN-T2 / A5`).
2. **T2 inspect a point with a missing incoming source, then issue a request** (judged on the exported packet).
3. **T3 open a long-identifier point** without clipping or page overflow.
4. **T4 open an unchanged point.**
All four were run at 1440 and 320 px, so "narrow use" is a viewport variable and not a separate task. **"Review a return" was not tested in Phase 00.** It depends on the Phase 04 return flow and stays a Phase 02/04 measurement.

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

## Prototype test, as run in Phase 00
D18 was provisional until this test ran. It ran inside Phase 00 under owner authorization D27, on disposable synthetic prototypes, and is reported in 00-PROTOTYPE-RESULTS.md. The selection rule below was fixed before the run and applied unchanged. The task list was adjusted as described above. Both layouts share every detail pane, so the left column is the only variable. Each task starts from a fresh page load, and runs alternate which layout goes first. Recorded per run: actions from page load to task end, wrong-point selections, orientation losses (focus or identity bar not showing the target point), and screenshots. Choose the layout with fewer wrong-point selections. On a tie, choose fewer orientation losses. If that also ties, choose fewer total actions across the tasks. Either layout could win.
Result: revision-led (B). The decision followed the rule: it tied on the first two criteria and won on total actions. The results file lists the limits, including that a scripted driver is not a usability test.
Phase 02 builds the real desk on layout B and repeats a smaller measurement on the real component. It does not repeat the layout comparison.
