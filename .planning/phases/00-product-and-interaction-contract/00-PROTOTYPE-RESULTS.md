# Phase 00 interactive layout prototypes: results and choice
2026-12-02. Authorized by the owner for this run (D27): two disposable, non-production prototypes inside the Phase 00 evidence area, synthetic data only. **Not Phase 01 product code, and not for reuse there.** This supersedes the Phase 00 "no code" restriction for prototypes and the two starter repairs only.

## What was built
`prototypes/` holds one shared desk (`desk.js`, 120 lines, `style.css`, `data.js`) and two shells, `layout-register.html` (A, register-led) and `layout-revision.html` (B, revision-led). The two share every detail pane. They differ **only** in the left column:
- **A, register-led:** all 20 points, with a "Show changed only" checkbox.
- **B, revision-led:** the change list for the confirmed comparison, grouped by category with a scope sentence ("Declared coverage is 2025 only, so earlier dates are not covered"), unchanged points hidden but counted, and a "Show full register" button.
Both implement the DESIGN-CONTRACT items that apply: one `Selection` drives identity bar, history, source and decision; Up/Down/Home/End are instant (no motion on keyboard); Enter moves focus to the source heading, or opens the detail at narrow widths; "Back to list" restores the list scroll position; skip links instead of browser-reserved keys; visible 3 px focus rings; no motion at all, so reduced motion is trivially met (`getAnimations().length` is 0 with reduce emulated); status carried by words and shape. At under 700 px the detail is a drill-in with History, Source and Decision tabs.

Synthetic data (`data.js`) covers: a long identifier (155 characters once the asset is prefixed), the same label in two assets (`SYN-T1 / A5` and `SYN-T2 / A5`), a moved anchor ("identity changed"), a re-mapped value, an unmappable cell, an added point, an absent point, an outside-coverage point, and a point whose incoming source row is missing (`SYN-T2 / F8`).

## Method (fixed before the main run)
Four tasks from a fresh page load, in both layouts, by keyboard and by pointer, at 1440 and 320 px, alternating which layout goes first. **T1** find a change and inspect its source, where the target has an ambiguous label (`SYN-T2 / A5`). **T2** inspect a point whose incoming source is missing, then issue a request, judged correct only if the exported packet names `SYN-T2` and `F8`. **T3** open the long-identifier point without clipping or page overflow. **T4** (added after the main run, see below) open an unchanged point. Counted: real key presses and clicks issued by the script. Judged by the script from DOM state: success, wrong-point selections, orientation losses (focus on `<body>`). Selection rule, written in LAY before the run: fewest wrong-point selections; then fewest orientation losses; then fewest total actions across the tasks.

## A defect the measurement found, and how it was handled
The first run of T1 to T3 recorded **one wrong-point selection**: revision-led, pointer, 320 px, T3. I reproduced it in isolation (`prototypes/repro-pointer-wrong-row.js`). The listbox selected its first item whenever it gained focus, and a mouse press focuses it before the click lands, so the click chose `SYN-T1 / A5` instead of the long-identifier row. That is a **wrong-point selection by pointer**, the failure class this exercise exists to catch. The handler is shared by both layouts and the register-led run had avoided it only because an earlier checkbox click had focused the list. I fixed the handler (select-on-focus only when focus is not from a pointer press), confirmed the isolated case in all four variants, and **re-ran the whole protocol**. Only the re-run is reported. The first run is discarded and disclosed here.

## Results (Node 24.22.1 server, headless Chromium)
| Measure | A register-led | B revision-led |
|---|---|---|
| T1–T3: runs / succeeded | 12 / 12 | 12 / 12 |
| T1–T3: wrong-point selections | 0 | 0 |
| T1–T3: orientation losses | 0 | 0 |
| T1–T3: total actions | 127 | 68 |
| T4 (unchanged point): total actions | 21 | 25 |
| T1–T4 combined: actions | 148 | 93 |
Per-run numbers and the aggregation are in `evidence/prototype/measurement-run.json`. I checked that the per-run values sum to the reported totals. Screenshots (1440 and 320 px, keyboard focus, missing source, long identifier) are in `evidence/prototype/`.

**T4 was added because T1 to T3 all start at a changed point, which favours B.** On the unchanged point A needs 21 actions against B's 25, a modest win for A (about 4 actions over 4 runs, one extra step for B to reveal the register at 1440 and 320 px). B's "Show full register" control keeps that case reachable.

## Choice against the pre-registered rule
Wrong-point selections tie at 0, orientation losses tie at 0, so the rule falls to total actions: **B, revision-led, wins** (93 against 148 across T1–T4). **D18 is confirmed for this evidence, no longer provisional.** The margin comes almost entirely from the keyboard: A needs many ArrowDown presses through a 20-item register to reach a changed point, and needs a filter toggle first.

## Limits of this evidence (stated, not softened)
- **Synthetic data, 20 points.** The real register has 40 points and 420 observations; B's advantage grows with register size, A's browsing advantage does not. Not measured at that scale.
- **Scripted driver, not people.** Action counts are minimal paths by a script that knows the target. They say nothing about where a human hesitates, misreads or gets lost. **No usability test was run.**
- **Zero errors in both layouts** means the test could not separate them on correctness. The choice rests on action counts alone, and action counts reward the layout that puts the answer first.
- **Task selection favours B.** Three of four tasks start from a changed point. T4 corrects that partly with one task. The product's stated job is "what changed", which is why that weighting is also the intended use.
- **One browser engine, headless, no touch.** No physical device, no real zoom, no screen reader.
- **One shared defect was found by measurement, not by inspection.** Others may remain, because 24 plus 8 scripted runs cover few paths.
- Both prototypes use **no motion**, so Emil's frequency rules and Apple's direct-manipulation items (drawer, comparison handle, revision rail) are **untested**. They stay Phase 02 duties.

## What this does and does not satisfy
It satisfies the Phase 00 obligation to compare two layouts interactively on find-change, inspect-source and issue-request tasks, with long IDs, ambiguity and missing context, using real browser and keyboard evidence, and to choose against the result. It does **not** satisfy any Phase 02 requirement: the real comparison desk, real data, the linked four-pane behaviour on persisted cases, or motion. Phase 02 builds the product desk on layout B and must repeat a smaller version of this protocol on its real component.
