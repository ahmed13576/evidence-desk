# Evidence Desk design contract
Status: planning-only, 2026-12-01. Applies to future Kiro implementation.

## Design thesis
An instrument for careful review, with the clarity of a well-kept field notebook and the directness of a native application. Warm paper, ink, precise typography, strong selection and restrained physical movement. The desired emotion is “I can see what happened and control the next step.”

The user's apple-design, frontend-ui-engineering and emil-design-eng skills inform this contract. They are design inputs, not a claim of Apple affiliation or a mandate to copy another product. Preserve Folio's editorial character while making the workspace substantially more interactive.

## Reference-led method before implementation
1. Inspect the shipped Folio/replay appearance and two relevant reference screens: one dense review/diff interface and one narrow-screen field task. Use permitted public references; record source, screenshot and observation.
2. Record hierarchy, density, selection behavior, navigation and empty/error states. Distinguish observed details from assumptions when a reference is unavailable.
3. Produce two layout alternatives in the future Kiro implementation phase: register-led desk and revision-led desk. Choose against “find change → inspect source → issue request” tasks. Default preference is revision-led; record why.
4. Test the chosen interaction with realistic long IDs, multiple candidates and missing context before expanding the component system.
5. Review screenshots and keyboard behavior against this contract. A beautiful initial screen cannot compensate for broken recovery or a misleading status.

Status 2026-12-02: the reference pair (GitLab merge-request changes docs, GOV.UK question pages) was accepted by the owner as interaction research only (D26) and studied in .planning/phases/00-product-and-interaction-contract/00-DESIGN-REFERENCES.md. The two layouts were then compared with disposable interactive synthetic prototypes inside Phase 00 (00-PROTOTYPE-RESULTS.md). Revision-led was chosen (D18). Step 3's "in the future implementation phase" is superseded for this comparison only: Phase 00 owns it, and Phase 02 builds the product desk and re-measures.

## Visual system to implement
| Layer | Direction | Required constraint |
|---|---|---|
| Page | Warm, low-chroma paper and near-black ink | Maintain readable contrast; light theme first, high-contrast treatment required |
| Structure | Thin ruled sections, compact register, open workspace | Avoid uniform card grids, giant hero areas and decorative KPI tiles |
| Selection | One restrained blue-green accent, row marker and explicit label | Selected, conflict, quarantined and superseded must remain distinguishable in monochrome |
| Type | Editorial serif only for case title; system sans for controls; tabular numerals for readings | Units always visible, right-align quantities, preserve identifier characters, no animated numeric interpolation |
| Density | 4px-based spacing expressed in rem; compact desk, comfortable field controls | Keep actions readable at 200% zoom and 320 CSS px |
| Shape | Small radius for fields/rows, moderate for floating surfaces | No “rounded everything”; radius encodes role |
| Depth | Opaque evidence/readings surfaces; restrained floating-toolbar material | Solid fallback for reduced transparency/contrast; no layered glass behind technical data |
| Feedback | Inline status beside its cause; quiet completion confirmation | Saving must not become Saved until the transaction succeeds |

Actual token values require rendered contrast verification. Motion, shadows and blur are not assumed to be GPU-accelerated; measure on target browsers.

## Screen contracts
| Screen | Job and primary action | Required states | Responsive behavior |
|---|---|---|---|
| Cases | Resume a known job or receive a register | Empty, saved cases, recovery available, unsupported schema, storage unavailable | Compact list; case identity and recovery status remain visible |
| Intake | Confirm identity, mapping, units and comparison scope | Parse error, ambiguous date, unsupported unit, mapped preview, oversized file, identical reimport | Preview table scrolls inside its region; errors have a navigable list |
| Changes | Find what needs attention; inspect one changed point | No changes, added, changed, absent-in-file, mapping changed, unresolved identity | 3 panes at 1440; 2 at 1024; single drill-in flow at 768/320 |
| Evidence | Understand a claim and cite a decision | Two/many candidates, raw/normalized difference, missing source, stale decision, new evidence | Pin identity at top; source table alternative to plot; never squeeze all panes onto mobile |
| Field request | Answer a specific question accurately | Draft, saved locally, exported, incoming response, stale response (dependency changed, cause named), rejected response | 44px target goal; no hover-only action; large unit-labeled entry controls |
| Handoff | Review exactly what leaves the case | Blocked, selected subset, exclusion reasons, outdated handoff, restore failure, ready | Print preview layout; long IDs wrap without losing content |

Each view answers: where am I, which case/revision am I seeing, what can I do, and how do I return? Back restores selection, filter and scroll. Deep links contain local case IDs only; they are not remote share links.

## Interaction specification
| Interaction | Input and response | Motion decision | Acceptance |
|---|---|---|---|
| Choose an issue | Pointer or keyboard selects a stable point; related panes update | Keyboard and repeated list navigation are instant | No focus loss or stale source panel, including delayed data loading |
| Compare revisions | Buttons/selects provide full function; optional drag handle reveals old/new | Drag follows pointer 1:1; capture pointer, respect grab offset, ignore extra touches | Escape/cancel and keyboard equivalent work; no automatic decision on release |
| Open evidence drawer | Trigger opens a source-linked inspector; close returns focus | Pointer opening may use a short, reversible transition; keyboard opening instant | Can reverse mid-transition; no locked controls; origin/path consistent |
| Revision rail | Discrete stored revisions, explicitly marked historical/current | Optional pointer scrubbing follows directly; settling may use no-bounce spring | Values switch at recorded revisions; no invented in-between states |
| Record a decision | Preview affected candidates and handoffs, then commit | Immediate press feedback; confirmation after durable save | Failure preserves draft; undo appends a new event instead of erasing evidence |
| Restore a case | Validate, preview counts, choose new case or controlled update | Real progress; no artificial delays | Corrupt/unsupported case never replaces current data |
| Print/export | Preview source versions and exclusions | No elaborate transition | Export state accurately distinguishes requested download from verified restore |

## Resolve the skills' motion tradeoffs explicitly
- Use Apple-style continuity for **direct manipulation**: current on-screen position, pointer capture and interruptible motion. Do not put a lagging spring between pointer and functional comparison handle. A spring may settle an occasional drawer after release.
- Follow Emil's frequency rule: no animation for keyboard actions or repeated issue navigation. Default occasional transitions are about 150–220ms, faster exit, never more than 300ms for routine chrome. Spring response is not a fixed duration; measure perceived settling.
- Start gestures with no-bounce motion. Momentum-driven drawer release may have restrained overshoot only if it improves orientation. Never bounce measurement values, warnings or data rows.
- Use CSS transitions for simple reversible visual state changes, and a tested spring/gesture primitive for velocity-preserving manipulation. Do not insist on one technique for every interaction.
- Animate transform/opacity where practical. Avoid content blur, animated layout height and large backdrop effects on the evidence path. Do not claim clip-path, every CSS animation or every spring stays off the main thread.
- Respect reduced motion, reduced transparency and increased contrast. Keep status and selection feedback in static form. No auto-playing loops, confetti, sound or haptics by default.

## Component and state architecture
Compose CaseHeader, RevisionSelector, ChangeList, PointHistory, SourceComparison, EvidenceInspector, DecisionPreview, FieldRequest and HandoffReview. Colocate tests with behavior; separate parser/domain/storage from rendering. Use semantic tables/forms/buttons and accessible established dialog/popover primitives. A component growing beyond roughly 200 lines triggers a responsibility review, not mechanical splitting.

Local state owns open panels; URL state owns safe view/filter identifiers; the case repository owns persisted evidence and review events. A graph and a table consume the same selected point and revision. Never duplicate the business decision state in two panes. Optimistic selection is fine; acceptance and export readiness wait for committed evidence.

## Finish gate for every user-facing phase
- Test 320, 768, 1024 and 1440 CSS px plus actual browser 200% zoom; save screenshots at the tested revision.
- Keyboard-only flow through intake, conflict, decision, request and handoff; visible focus, correct dialog trapping/return, no keyboard-triggered motion.
- Screen reader spot check for heading structure, table identity, errors and sparse completion announcements. Automated accessibility checks supplement manual checks.
- Normal/large text contrast targets 4.5:1/3:1; never color-only state. Test monochrome print and long source IDs.
- Exercise loading, empty, error, storage failure, stale state and success. No “Saved” on a failed write.
- Record response measurements on a named device: target selection feedback within 100ms and common interactions within 200ms on the published sample. For 10,000 rows, measure before claiming support; keep parsing off the input path.
- Interrupt drawer transitions, rapidly change selection, revisit with fresh eyes and inspect slowed motion. Physical touch checks remain pending until actually performed.
- Review findings in a **Before | After | Why** table, as required by emil-design-eng. Attach evidence and unresolved issues.

Passing this gate proves only the tested scope. It does not establish field adoption.

## Phase 00 interaction specification (2026-12-02, proposed)
Added by the Phase 00 cloud session. Domain rules referenced here are in .planning/phases/00-product-and-interaction-contract/00-LIFECYCLE-CONTRACT.md. Not implemented.

### Linked selection model
One `Selection = {caseId, revisionId, pointKey, observationKey?, candidateId?, view}` (key definitions: 00-LIFECYCLE-CONTRACT §2). History shows every observation at `pointKey`. A selected change also sets `observationKey`, which Source and Decision focus on. Owner: a single store. URL holds `case`, `rev`, `point`, `view` (local IDs only). The Changes, History, Source and Decision panes read it; none keeps its own point. Changing selection updates all panes in the same frame. Slow data shows an in-pane "Loading A5…" placeholder labeled with the new point, never the previous point's content (no stale panel).
| Pane | Shows for the selection | Empty/failure state |
|---|---|---|
| Changes | Category, identity, counts with scope | "No differences in compared scope (40 points, 22 observations compared; coverage: all points, 2025)" |
| History | Observations by date; candidates stacked, never joined by an interpolated line | "One observation only" |
| Source | Baseline and incoming raw rows with file name, line, raw cells; normalized value beside raw | "Source row unavailable — import X missing" (blocker, not hidden) |
| Decision | Current decision, its candidate set, history of superseded/reverted events, handoff impact | "Open — no decision" / "Superseded by new evidence" |

### Keyboard map (no motion on any keyboard action)
| Key | Context | Action |
|---|---|---|
| ↑ / ↓ | Change list focused | Previous/next item; panes follow instantly |
| Home / End | Change list | First/last item |
| Enter | Change list item | Move focus to Source pane heading (narrow: open detail) |
| Tab / skip links | Desk | Labelled landmark regions in fixed order (Changes, History, Source, Decision). A skip-link bar at the top of the desk, plus visible "Go to Source", "Go to Decision" and "Back to list" buttons, moves focus between them. No browser-reserved keys (F6, Alt+arrows, Ctrl+L) are captured. Real browser-chrome key behavior is not testable in the cloud sandbox and is listed as such in verification |
| ← / → | Revision selector (radio group) focused | Previous/next stored revision; Historical banner appears at once. No global revision shortcut: Alt+←/→ is browser Back/Forward |
| Escape | Drawer/dialog | Close and return focus to its trigger |
| ← / → | Comparison handle focused | Move 10% of width; Home/End to extremes |
Single-letter shortcuts are not used. Text fields never lose typed characters to shortcuts.

### Narrow-screen states (768 and 320 CSS px)
- 1440: three panes (list | history+source | decision inspector). 1024: two (list | tabbed detail). 768/320: list → detail drill-in. The detail has tabs History · Source · Decision and a persistent identity bar "WBT-S6 / A5 · rev 3 (current)".
- Back from detail restores list scroll position, selection and filter. Browser Back does the same.
- Field packet at 320: point, question, source excerpt and unit-labeled answer entry come first; history is below. Controls have 44 px target goal. No hover-only actions.
- Long IDs wrap with `overflow-wrap:anywhere` in identity cells only. Numbers stay unbroken.

### Motion by frequency (Emil) and directness (Apple)
| Interaction | Frequency | Motion |
|---|---|---|
| List navigation, pane sync, tab switch | Hundreds/day | None |
| Revision change by key/button | Tens/day | None. Historical banner static |
| Evidence drawer opened by pointer | Tens/day | 180 ms ease-out transform+opacity enter, 140 ms exit; interruptible; keyboard open instant |
| Comparison handle drag | Occasional | 1:1 with pointer, pointer capture, grab offset kept, extra touches ignored; no easing during drag; release does not commit anything |
| Revision rail pointer scrub | Occasional | Direct follow; snaps to stored revisions only, no-bounce settle ≤200 ms |
| Save/validation status | Per action | Static text change; no toast animation |
| Press feedback on any button/control | Every use | Immediate `:active` response (`scale(0.97)`, 100–160 ms ease-out) on pointer-down; no wait for release. The starter has no `:active` rule (measured), so this is new work |
| Hover emphasis | Tens/day | Only inside `@media (hover: hover) and (pointer: fine)`; never the only way to reach an action |

**Easing and timing rules (Emil, Apple).** Entering/exiting UI uses ease-out with a custom curve such as `cubic-bezier(0.23, 1, 0.32, 1)`. Never `ease-in` on UI. Never `transition: all`; name properties. Nothing animates from `scale(0)`: start at 0.95 with opacity 0. Routine chrome stays under 300 ms and exit is faster than enter. Rapidly repeated state uses CSS transitions, not keyframes, because keyframes restart from zero. Gesture-driven motion uses a spring that starts from the live on-screen value and carries release velocity (damping 1.0 by default; at most about 0.8 and only after a flick). Never bounce data. A modal keeps `transform-origin: center`; a popover or drawer originates from its trigger and **exits along the path it entered**.

**Reduced motion is gentler, not absent.** Under `prefers-reduced-motion: reduce`, remove slides, springs, scale and parallax. Keep a short opacity cross-fade (about 120–200 ms) where it helps people see that something changed, because both reference skills keep comprehension cues. Selection, focus and status stay static. Never-animated items stay never-animated.

**Opaque by default.** Opaque surfaces are the default for every evidence surface. Translucency is limited to the floating toolbar as progressive enhancement. It is removed under `prefers-contrast: more` and under `prefers-reduced-transparency: reduce`. MDN (checked 2026-12-02) lists that query as Limited availability and Experimental, so it can never be the only fallback. The opaque default is the real fallback. Use 2 px focus and selection outlines in every mode.

**Starter measurements that become targets.** The starter's focus ring is `solid 3px #8b4904` (6.20:1 on the page) and was seen on every control by keyboard. The disabled "Load documented correction" button is white on a 60%-opacity green (3.55:1). Disabled controls are exempt from WCAG text contrast, but the new desk must not rely on a disabled look to say "already applied". Use text.

### Failure and recovery states every view must render
Loading (labeled with target), empty, parse error list (navigable), storage unavailable, not saved (draft kept + retry), revision conflict (reload current, keep draft), stale review, outdated handoff, restore rejected (reason, current data untouched), historical view (banner + disabled commit actions, "Return to current"). Each has a fixture or injected failure named in its phase PLAN.

### Layout choice
Revision-led, chosen after an interactive comparison inside Phase 00 (00-LAYOUT-ALTERNATIVES.md for the method, 00-PROTOTYPE-RESULTS.md for the results). Phase 02 builds the real comparison desk on it and repeats a smaller version of the protocol on the real component, including motion, which the prototypes did not exercise.
