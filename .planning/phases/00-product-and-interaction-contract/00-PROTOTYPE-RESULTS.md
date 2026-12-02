# Phase 00 interactive layout prototypes: results and choice
2026-12-02. Authorized by the owner for this run (D27): two disposable, non-production prototypes inside the Phase 00 evidence area, synthetic data only. **Not Phase 01 product code, and not for reuse there.** This supersedes the Phase 00 "no code" restriction for prototypes and the two starter repairs only.

## What was built
`prototypes/` holds one shared desk (`desk.js`, 125 lines, `style.css`, `data.js`) and two shells, `layout-register.html` (A, register-led) and `layout-revision.html` (B, revision-led). The two share every detail pane. They differ **only** in the left column:
- **A, register-led:** all 20 points, with a "Show changed only" checkbox.
- **B, revision-led:** the change list for the confirmed comparison, grouped by category with a scope sentence ("Declared coverage is 2025 only, so earlier dates are not covered"), unchanged points hidden but counted, and a "Show full register" button.
Both implement the DESIGN-CONTRACT items that apply: one `Selection` drives identity bar, history, source and decision; Up/Down/Home/End are instant (no motion on keyboard); Enter moves focus to the source heading, or opens the detail at narrow widths; "Back to list" restores the list scroll position; skip links instead of browser-reserved keys; visible 3 px focus rings; no motion at all, so reduced motion is trivially met (`getAnimations().length` is 0 with reduce emulated); status carried by words and shape. At under 700 px the detail is a drill-in with History, Source and Decision tabs.

Synthetic data (`data.js`) covers: a long identifier (155 characters once the asset is prefixed), the same label in two assets (`SYN-T1 / A5` and `SYN-T2 / A5`), a moved anchor ("identity changed"), a re-mapped value, an unmappable cell, an added point, an absent point, an outside-coverage point, and a point whose incoming source row is missing (`SYN-T2 / F8`).

## Method (selection rule fixed before the main run; T4 added after)
Three tasks (T1 to T3) and a fourth added afterwards (T4, disclosed here and nowhere else), from a fresh page load, in both layouts, by keyboard and by pointer, at 1440 and 320 px, alternating which layout goes first. **T1** find a change and inspect its source, where the target has an ambiguous label (`SYN-T2 / A5`). **T2** inspect a point whose incoming source is missing, then issue a request, judged correct only if the exported packet names `SYN-T2` and `F8`. **T3** open the long-identifier point without clipping or page overflow. **T4** open an unchanged point. T4 was added after T1 to T3 ran, because those three all start from a changed point, which favours layout B. Counted: real key presses and clicks issued by the script. Judged by the script from DOM state: success, wrong-point selections, orientation losses (focus on `<body>`). Selection rule, written in LAY before the run: fewest wrong-point selections; then fewest orientation losses; then fewest total actions across the tasks.

## A defect the measurement found, and how it was handled
The first run of T1 to T3 recorded **one wrong-point selection**: revision-led, pointer, 320 px, T3. I reproduced it in isolation (`prototypes/repro-pointer-wrong-row.js`). The listbox selected its first item whenever it gained focus, and a mouse press focuses it before the click lands, so the click chose `SYN-T1 / A5` instead of the long-identifier row. That is a **wrong-point selection by pointer**, the failure class this exercise exists to catch. The handler is shared by both layouts and the register-led run had avoided it only because an earlier checkbox click had focused the list. I fixed the handler (select-on-focus only when focus is not from a pointer press), confirmed the isolated case in all four variants, and **re-ran the whole protocol**. Only the re-run is reported. The first run is discarded and disclosed here.

## A second defect, found by the round 4 reviewer, in the measurement itself
An independent reviewer traced the register-led keyboard path and found that **my driver's `kbSelect` pressed Tab unconditionally**. In the register-led path the list already had focus at that point, so the extra Tab moved focus off the list (to the request button, then `<body>`, then the skip links) and back. That cost **6 counted presses per register-led keyboard run** and put focus on `<body>` without counting it as an orientation loss. I confirmed it with my own trace (`prototypes/x01-trace.js`), fixed the driver, and re-ran T1 to T4. **The earlier report's 127 and 148 actions for layout A were wrong and are superseded.** Layout B's numbers were unaffected, because its path never had the extra Tab. The earlier statement that "the margin comes almost entirely from the keyboard" was partly this artifact.

## Results (Node 24.22.1 server, headless Chromium, corrected driver)
| Measure | A register-led | B revision-led |
|---|---|---|
| T1 to T3: runs / succeeded | 12 / 12 | 12 / 12 |
| T1 to T3: wrong-point selections | 0 | 0 |
| T1 to T3: orientation losses | 0 | 0 |
| T1 to T3: total actions | **94** | 68 |
| T4 (unchanged point): total actions | 21 | 25 |
| T1 to T4 combined: actions | **115** | 93 |
Per-run numbers and the aggregation are in `evidence/prototype/measurement-run.json`. I checked that they sum to the totals. The reviewer's trace-based estimate was 91 and 112. My re-measured values are 94 and 115. A subtraction cannot see every way the extra presses interacted with the flow, so the measured value is the one reported.
On the unchanged point (T4) layout A is ahead by 4 actions over 4 runs, because B needs one extra step to reveal the full register.

## Choice against the pre-registered rule
Wrong-point selections tie at 0, orientation losses tie at 0, so the rule falls to total actions: **B, revision-led, still wins** (93 against 115 across T1 to T4). The margin is **22 actions, not 55**. It comes from two nameable things: A needs a filter toggle before a changed point is reachable, and the changed points sit later in A's register order than in B's category grouping, so reaching them by keyboard costs more ArrowDown presses. After the filter both lists hold the same 9 changed points, so the ArrowDown difference depends on where the synthetic data places the targets, not on list length. **D18 stands for this evidence.**

## Limits of this evidence (stated, not softened)
- The orientation-loss counter samples list navigation only (after each ArrowDown, after Tabs inside the select helper, and after the 320 px Enter). It is not evaluated after the changed-only toggle, the Tabs to the toggle, the decision tab or the request button, or after the Enter that opens the request panel. "0 orientation losses" covers that subset in both layouts.
- **Synthetic data, 20 points.** The real register has 40 points and 420 observations; B's advantage grows with register size, A's browsing advantage does not. Not measured at that scale.
- **Scripted driver, not people.** Action counts are minimal paths by a script that knows the target. They say nothing about where a human hesitates, misreads or gets lost. **No usability test was run.**
- **Zero errors in both layouts** means the test could not separate them on correctness. The choice rests on action counts alone, and action counts reward the layout that puts the answer first. The margin fell by more than half when one driver fault was corrected, which is a reason to hold the conclusion loosely.
- **Task selection favours B.** Three of four tasks start from a changed point. T4 corrects that partly with one task. The product's stated job is "what changed", which is why that weighting is also the intended use.
- **One browser engine, headless, no touch.** No physical device, no real zoom, no screen reader.
- **Two faults were found by measurement or review, not by inspection:** the pointer wrong-row bug (a prototype defect) and the driver's double Tab (a measurement defect). Others may remain, because 24 plus 8 scripted runs cover few paths.
- **Not exercised, and shared by both layouts (round 4 reviewer note):** the tab buttons have no `aria-controls`, no roving tabindex and no Arrow-key handling; the revision list uses `role=presentation` group wrappers with plain `div` headings inside a listbox; the pointer fix clears its flag with `setTimeout(0)`, which covers a mouse press but not touch, where focus can arrive after touchend. These are Phase 02 duties.
- **Drill-in, Back to list and list-scroll restore at 320 px are implemented in `desk.js` but were not exercised by the measurement scripts**, and no screenshot shows them.
- Both prototypes use **no motion**, so Emil's frequency rules and Apple's direct-manipulation items (drawer, comparison handle, revision rail) are **untested**. They stay Phase 02 duties.

## What this does and does not satisfy
It satisfies the Phase 00 obligation to compare two layouts interactively on find-change, inspect-source and issue-request tasks, with long IDs, ambiguity and missing context, using real browser and keyboard evidence, and to choose against the result. It does **not** satisfy any Phase 02 requirement: the real comparison desk, real data, the linked four-pane behaviour on persisted cases, or motion. Phase 02 builds the product desk on layout B and must repeat a smaller version of this protocol on its real component.
