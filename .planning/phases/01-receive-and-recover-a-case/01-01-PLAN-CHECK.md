# 01-01 plan check (gsd-plan-checker, packet P1-01)
Date 2026-12-03. Checked: `01-01-PLAN.md` (uncommitted, on `fix/phase00-local-reconciliation` at `b12ed7a`) against 01-CONTEXT.md, 01-RESEARCH.md, Kiro requirements R1/R2/R5/R8, `.planning/REQUIREMENTS.md`, 00-LIFECYCLE-CONTRACT (LC) §1, §2, §4 (item 3 only, for re-map), §6, §7, DESIGN-CONTRACT (DC), design.md, `src/server.mjs`, `package.json`, `.kiro/steering/`.

**Verdict: NEEDS_CHANGES. 4 blockers, 10 warnings, 9 info.**

## What I ran (read-only)
| Command | Result |
|---|---|
| `node gsd-core/bin/gsd-tools.cjs runtime-identity` | `@opengsd/gsd-core` 1.19.0 |
| `gsd-tools verify.plan-structure 01-01-PLAN.md` | exit 0, `valid: true`, 3 tasks, each with files/action/verify/done; task 1 type `tracer` accepted |
| `gsd-tools roadmap.get-phase 1` | goal "Import, confirm units/mapping and reopen the same evidence", criteria 1-3, requirements R1, R2, R5, R8 |
| `npm test` (Node 24.22.1) | 14 tests, 14 pass. The plan's "14 existing tests" is correct |
| `npm view <pkg> version` for the 7 packages | all match 01-RESEARCH.md (react 19.3.1, vite 8.4.1, plugin-react 6.3.1, typescript 7.0.2, @playwright/test 1.65.2, fake-indexeddb 6.2.8, @axe-core/playwright 4.14.1) |
| `head data/pudar-wbt-s6.csv`, `fixtures/readings.json` | WBT-S6 columns `Reading_ID,Tank,Grid_Position,Original_Scantling_mm,Measured_Thickness_mm,Measurement_Date`, ISO dates; P-17 rows A-D 7.6/7.4/7.2/6.8, C and D both 2026-03-15 |
Dimensions skipped: 7c (no Responsibility Map), 11 (RESEARCH.md has no Open Questions section; pass), 12 (no PATTERNS.md), 3b (single plan).

## Coverage of Phase 01 acceptance examples
| Example (source) | Plan location | Status |
|---|---|---|
| Quoted/multiline/BOM/CRLF CSV, physical start line (R1, R1.3) | T1 scanner, T2 fixture | Covered |
| Headers, preview, assignments, units, row validation before import (R1.1) | T1 Intake | Covered |
| Source bytes, raw fields, fingerprint, mapping version retained (R1.3) | T1 storage schema | Stored, but no check proves it (W5) |
| 0.7874 in = 20.00 mm, 0.787 in = 19.99 mm (R1.4, LC §2) | T1 unit tests | Normalization covered; one-candidate projection not tested (W4) |
| Ambiguous date / unit (R1 row, T01, DC Intake) | T1 radio group, Save disabled | Partial (W1, W2) |
| P-17 blocked until batch context (R1 row, LC §2) | T2 | Covered |
| Same grid in two tanks, `A05` vs `A5` (R2 row, LC §2) | T2 | Covered |
| Duplicate anchor in one file (LC §2) | T2 | Covered, scope of "anchor" unclear (W3) |
| Same key, same value, two rows: 1 candidate, 2 source lines (LC §2, R2.1) | T1 projection prose only | No named fixture (W4) |
| Exact reimport: 1 import, 0 added occurrences (R2.4, LC §2) | T3 | Covered |
| Re-map same bytes: new import, no new measurements (LC §2 "(01/02)") | T3 | **Diverges (B1)** |
| All 24 P-17 orders: 3 keys, 1 point, 4 candidates, 1 conflict (R2.5, LC §2) | T2 p17-invariant test; starter test kept | Covered |
| `15/03/2026` day-first = `2026-03-15` key (LC §2 "Phase 01 parser test") | none | Missing (W2) |
| Missing date or unit quarantined (LC §2) | T2 blank date only | Missing-unit case absent (W1) |
| Reload restores sources, projection, queue (R5.1) | T1 reopen WBT-S6 | Queue/quarantine after reload unchecked (W7) |
| Real file selection, preview, confirmation, reload (R5.2) | T1 e2e | Covered |
| WBT-S6 420/40 + attribution (R5 row) | T1 e2e | Covered |
| Atomic commit, Saved only after success (R8.1) | T1, T3 | Covered; revision check placement unstated (W6) |
| Injected write failure, quota, draft kept (R8.2, LC §6 (01)) | T3 | Covered |
| Tab closed during write (LC §6 (01)) | T3 stall-commit | Covered |
| Two tabs, **same point and different point**, both rejected (R8 row, LC §6 (01/03)) | T3 one scenario | **Missing (B2)** |
| Script-like and formula text rendered as text (LC §6 (01/05)) | T2 fixtures, threat T-01-01 | Covered |
| 5 MiB / 10,000-row limits with stated wording (LC §6) | T2 | Covered; visible state not in e2e (W8) |
| 10,000-row response measurement "is a Phase 01 measurement" (LC §6 bounds) | none | Missing (W10) |

## Blockers

**B1. [domain / context_compliance] Re-mapping the same bytes must not create new measurements; exactly one interpretation per source digest yields candidates.**
- Plan: 01-01, Task 3.
- Evidence: LC §2 "Re-map one column → new import, reinterpretation items, no new measurements (01/02)" and LC §4 item 3 "Only the effective interpretation's rows yield candidates … Until that rule exists the latest import record is effective, and the label says so", which LC assigns to Phase 01/02. Task 3 only says "the same bytes with a changed mapping become a new import labelled 'Same source, different mapping'". Nothing states which import record is effective, and the T1 projection groups all occurrences. Re-mapping the WBT-S6 value column would then project both interpretations as candidates, creating 420 false conflicts, and counts would double the occurrences. The label also differs from LC's "Reinterpreted by mapping vN".
- Fix: state and test that the projection uses only the latest import record per `importDigest`, that the case view says which mapping is in effect, and that a re-map adds no observations or candidates from the superseded interpretation, labelled "Reinterpreted by mapping vN".

**B2. [requirement_coverage] The Phase 01 two-tab example covers both "same point" and "different point", each rejected visibly with the draft kept.**
- Plan: 01-01, Task 3.
- Evidence: REQUIREMENTS.md R8 lists "two tabs same point and different point (both rejected visibly, draft kept)". LC §6 gives "Two Playwright pages: same point and different point both rejected (01/03)" and "The message says whether the other tab touched the same point". Task 3 has one scenario with no point relation, and the plan has no deferral of the per-point wording to Phase 03.
- Fix: add a second two-tab case where tab A's import touches points that B's draft does not touch (both rejected), and either render the touched/not-touched clause or record an explicit deferral of that clause to Phase 03 in the plan.

**B3. [failure-state coverage] Every Cases-screen state that 01-CONTEXT lists as in scope has a behavior and a check.**
- Plan: 01-01 (no task).
- Evidence: 01-CONTEXT "In scope: Cases screen (empty, saved cases, storage unavailable, unsupported schema)". DC Cases also requires it. The plan covers empty (T1), saved cases (T1 reopen) and storage unavailable (T3 `open-fails`). No task handles an IndexedDB database whose version is newer than the app (`VersionError`) or whose stored schema marker is unknown.
- Fix: add an "unsupported schema" state (opens nothing, writes nothing, names the found and supported versions) with an e2e that pre-creates a higher-version database through `addInitScript`.

**B4. [scope_sanity / feasibility] Each plan fits one executor context: roughly 15 or fewer files, and no single task that builds the whole stack.**
- Plan: 01-01.
- Evidence: `files_modified` uses directory globs (`src/domain/`, `src/storage/`, `src/desk/`, `test/domain/`, `e2e/`, `fixtures/csv/`), which hide the count. From the task text, Task 1 alone touches 9 config/server files plus scanner, keys, units, dates, projection, intake, repository, schema, three screens, CSS, their tests and an e2e spec (about 30 files). Tasks 2 and 3 add about 12 fixtures, 3 e2e specs and more tests (about 50 files in total). The threshold is 15 files per plan. All three tasks run in one executor context with TDD, Playwright builds and screenshots.
- Fix: split into sequential plans (for example 01-01 = Task 1, 01-02 = Task 2 depending on 01-01, 01-03 = Task 3 depending on 01-02), keeping each a vertical workflow, and list the concrete files in each plan's frontmatter.

## Warnings

**W1. [domain, LC §2 and design.md] Missing units and contradicting unit declarations are quarantined or reported.** Evidence: LC "Missing date or unit → quarantined", CONTEXT "Missing date/unit/value/identity part", design.md "report contradictions" between mapping and row units. Task 2 fixtures include a blank date and `ft`, but no blank unit cell in a unit column and no conflict between a per-column unit and a row unit. Fix: add a blank-unit fixture row and a declared-mm column whose unit column says `in`, with stated outcomes.

**W2. [domain, LC §2; DC Intake "ambiguous date"] Date rules carry their full LC example set and a visible ambiguous-date state.** Evidence: LC names two-digit years and a date-time where a date was confirmed as quarantine causes, and calls `15/03/2026` (day-first) = `2026-03-15` the same observationKey a "Phase 01 parser test". The plan tests only "one ISO row in a day-first file" and impossible dates, and defines no state for a file whose dates fit both DD/MM and MM/DD. Fix: add these three unit tests and an Intake message that names the ambiguity while the format is unconfirmed.

**W3. [domain, LC §2 anchor; R2.4] The evidence anchor and the canonical mapping are fully defined.** Evidence: LC anchor = `[assetContext, sourceSystem, sourceRecordId]` with WBT-S6 sourceSystem "Pudar 2025 Appendix A". The plan never maps an optional source-record-ID column or sourceSystem, says only "sharing a source record ID" for duplicates, and does not list what the "canonical mapping" digest contains. If entered asset context, measurement type, date format or units are left out, a reimport with a different batch context would be reported "Already imported". Fix: list the canonical mapping fields (assignments, entered asset context, measurement type, date format, units, anchor column, sourceSystem) and scope duplicate detection to the full anchor.

**W4. [R2.1, LC §2] Projection equivalence examples have named fixtures.** Evidence: "Duplicate row → 1 candidate, 2 source lines" and "`0.7874 in` equals `20.00 mm` (one candidate)" exist only as prose. The inch fixture does not say it shares an observationKey with a `20.00 mm` row. A duplicate row that repeats a `Reading_ID` would be quarantined as a duplicate anchor rather than proving the candidate rule. Fix: add a fixture with `20.00 mm` and `0.7874 in` at one key and a duplicate row without a repeated anchor, asserting 1 candidate and 2 occurrences each.

**W5. [R1.3] Retained source content is proven, and decoding never alters it silently.** Evidence: the storage schema lists original bytes and SHA-256, but no test reads them back after reload and compares bytes and digest. The plan does not say how non-UTF-8 input is handled. A non-fatal `TextDecoder` would replace bytes with U+FFFD in raw fields. Fix: assert byte-identical bytes and digest after a fresh repository open, and treat invalid UTF-8 as a file parse error (`TextDecoder('utf-8', {fatal: true})`).

**W6. [LC §1, §4 write token; R8.3] The revision check runs inside the commit transaction, and events carry the LC §1 envelope.** Evidence: Task 1 says `commitImport` uses one readwrite transaction, and Task 3 says B "saves against revision 1 and is rejected". Neither says the expected-revision read and compare happen inside that same transaction, which IndexedDB's serialization of overlapping readwrite transactions relies on. LC §1 requires every event to carry eventId (UUID), caseId, expectedRevision, resultingRevision, actor label (entered text), timestamp and digest references. The plan lists none of these and has no actor-label input. Fix: specify the in-transaction compare-and-abort with a unit test, and list the event fields, including an entered actor label at intake.

**W7. [R5.1; CONTEXT case view] Reopen restores the queue and quarantine, not only counts.** Evidence: CONTEXT puts "quarantine list" in the case view, and R5.1 says "source batches, projection, queue". The only reload check is WBT-S6 (no quarantine, no conflict). P-17's conflict and Task 2's quarantine entries are shown after save but never after reload. Fix: reload after saving the P-17 file and a file with quarantined rows, then assert the conflict, both source lines and the quarantine list with reasons and lines.

**W8. [DC failure states, Cases and Intake] Remaining required states have a behavior, a check, or a named owning phase.** Evidence: DC requires "Loading (labeled with target)" in every view, Cases "recovery available", inline status "beside its cause", and Intake "oversized file". The plan has no loading state. "Recovery available" is neither planned nor deferred. Mapping errors (one column assigned to two fields, or a non-numeric value column) produce only a disabled Save with no stated reason. The oversized and too-many-rows states are not in an e2e spec or screenshot. Fix: add these states to Tasks 1 and 2 with e2e assertions, or record "recovery available" as owned by Phase 05 with a reason.

**W9. [key_links] A user can add a file to an existing case.** Evidence: Task 3's exact reimport ("into the same case") and two-tab case ("A adds an import") require an intake started from an open case. Task 1's Case view lists no such control, and no key link connects Case view → Intake(caseId) → `commitImport(expectedRevision)`. Fix: add an "Add a register to this case" path to the Case view behavior and a key link for it.

**W10. [finish gate, DC; user request] Finish-gate items are gated and evidenced at the final tested revision.** Evidence: Task 3 reports contrast ratios but its `fails_when` does not fail on a ratio below target. There is no long-identifier fixture (DC method step 4 and finish gate). LC §6 makes the 10,000-row response a Phase 01 measurement, and the plan measures only WBT-S6 selection. Actual 200% zoom is excluded without being recorded as pending. Screenshots from Tasks 1 and 2 are taken at earlier commits, while the user asked for screenshots at the final tested revision. Fix: fail on contrast below 4.5:1 / 3:1, add a long-ID fixture, measure a generated 10,000-row file (labelled headless Chromium), record 200% zoom as not performed, and regenerate all screenshots in the final run with the SHA in `commands.txt`.

## Info

- **I1. [keys]** `JSON.stringify` output equals RFC 8785 for arrays of well-formed strings, but it escapes lone surrogates where I-JSON forbids them. Fix: quarantine cells with lone surrogates as "invalid text" before keying.
- **I2. [units]** The accepted decimal grammar is not stated (sign, exponent, leading `.`, comma decimal, zero/negative thickness). Fix: state the grammar and add `19,4` and `-1` cases.
- **I3. [security]** `style-src 'self'` blocks React `style={}` attributes without any error. Fix: forbid inline style props and fail e2e on any `securitypolicyviolation` event. Also test `%2e%2e/package.json` and `/desk/%2e%2e/` next to the literal traversal.
- **I4. [feasibility]** `src/server.mjs` calls `server.listen` at import (port 4173), so `test/server.test.mjs` and the Playwright `webServer` will collide. Without `dist/`, `/desk` 404s with no hint. Fix: export a factory or honor `PORT=0` in tests, and return a short "run npm run build" text when `dist/` is absent.
- **I5. [toolchain]** `.ts` import extensions under `tsc --noEmit` need `allowImportingTsExtensions` (plus `erasableSyntaxOnly`) in tsconfig. RESEARCH already records the TypeScript 7 fallback. Fix: name both options in Task 1.
- **I6. [storage]** Chromium defaults readwrite transactions to relaxed durability. Fix: open the import transaction with `{durability: 'strict'}` before showing Saved.
- **I7. [wording]** The quota text omits LC §6's "Export a case", which is correct while export does not exist, and the case-view note cites "(Phase 05)". Fix: record the wording deviation in the plan and keep phase numbers out of UI copy. Also align "Saved in this browser" with LC §5's "Saved on this device" or record why not.
- **I8. [steering tech.md]** "Verify original source positions separately from semantic replay output." The P-17 test excludes lines but does not assert them. Fix: also assert each order's physical lines map to the permuted rows.
- **I9. [hook]** The PostFileSave helper runs `npm test` with whatever `node` the hook environment provides (default 22.23.4 here, not 24). Fix: record the hook's `node --version` in `commands.txt` with each hook result.

## Items checked with no finding
- **Scope creep:** no compare, decide, export, restore or readiness controls. The WBT-S6 sample button reuses the same intake path. No safety, compliance or FlawCheck claim. The P-17 amendment stays Phase 03, and the starter test is kept.
- **Locked decisions D25-D33 and the stack:** not re-decided. Tooling matches D32 and the registry.
- **Keys, NFC/trim, case kept, value never in a key, `YYYY-MM-DD`, mm at 0.01 with half-up rounding:** match LC §2. Examples verified: 0.7874×25.4 = 19.99996 → 20.00; 0.787×25.4 = 19.9898 → 19.99.
- **Server:** exact-match allow list, no path join, loopback bind, 404 for unknown paths, CSP, nosniff, untrusted text as React text, fault injection read from a global the app never sets, no URL switch.
- **Dependencies:** one wave, no cycles. Every `<automated>` command has a `<fails_when>`.

## Structured issues
```yaml
issues:
  - {plan: "01-01", task: 3, dimension: context_compliance, severity: blocker, required_property: "Only one interpretation per source digest yields candidates; a re-map adds no new measurements and is labelled 'Reinterpreted by mapping vN'", description: "Task 3 creates a new import for re-mapped bytes but never defines the effective interpretation; the projection groups all occurrences (LC §2 01/02, LC §4 item 3)", fix_hint: "Latest import record per importDigest is effective; test that a re-map adds no candidates"}
  - {plan: "01-01", task: 3, dimension: requirement_coverage, severity: blocker, required_property: "Two-tab rejection is verified for same point and different point", description: "REQUIREMENTS R8 and LC §6 (01/03) require both; Task 3 has one scenario and no deferral", fix_hint: "Add the different-point scenario; render or explicitly defer the per-point clause to Phase 03"}
  - {plan: "01-01", task: null, dimension: failure_state_coverage, severity: blocker, required_property: "Every in-scope Cases state (incl. unsupported schema) has behavior and a check", description: "01-CONTEXT lists unsupported schema in scope; no task covers a newer DB version", fix_hint: "Pre-create a higher-version DB via addInitScript and assert a read-only state naming versions"}
  - {plan: "01-01", task: 1, dimension: scope_sanity, severity: blocker, required_property: "Each plan stays within about 15 files and one executor context", description: "Directory globs hide about 50 files; Task 1 alone about 30", fix_hint: "Split into three sequential single-task plans with concrete file lists"}
  - {plan: "01-01", task: 2, dimension: domain_rules, severity: warning, required_property: "Missing and contradicting units are quarantined or reported", description: "No blank-unit or column/row unit contradiction fixture", fix_hint: "Add both fixtures with outcomes"}
  - {plan: "01-01", task: 2, dimension: domain_rules, severity: warning, required_property: "LC §2 date examples and an ambiguous-date state are tested", description: "Two-digit year, date-time and 15/03/2026 = 2026-03-15 key test absent; no ambiguous-date message", fix_hint: "Add three unit tests and an Intake message"}
  - {plan: "01-01", task: 1, dimension: domain_rules, severity: warning, required_property: "Anchor and canonical mapping fields are defined", description: "No anchor/sourceSystem mapping; canonical mapping contents unlisted; duplicate scope only 'source record ID'", fix_hint: "List canonical mapping fields; use full anchor for duplicates"}
  - {plan: "01-01", task: 2, dimension: requirement_coverage, severity: warning, required_property: "One-candidate/two-occurrence rules have fixtures", description: "Duplicate-row and 0.7874 in vs 20.00 mm same-key cases exist only in prose", fix_hint: "Add a fixture asserting 1 candidate, 2 occurrences"}
  - {plan: "01-01", task: 1, dimension: requirement_coverage, severity: warning, required_property: "Retained source bytes and digest are proven after reload; decoding is lossless or rejected", description: "No read-back check; non-UTF-8 handling unstated", fix_hint: "Byte/digest assertion; fatal TextDecoder"}
  - {plan: "01-01", task: 3, dimension: domain_rules, severity: warning, required_property: "Revision compare runs inside the commit transaction; events carry the LC §1 envelope", description: "Placement unstated; event fields and actor label absent", fix_hint: "Specify in-tx compare-and-abort and event fields"}
  - {plan: "01-01", task: 3, dimension: requirement_coverage, severity: warning, required_property: "Reload restores queue and quarantine", description: "Only WBT-S6 (no conflicts, no quarantine) is reloaded", fix_hint: "Reload after P-17 and a quarantine file; assert both"}
  - {plan: "01-01", task: 2, dimension: failure_state_coverage, severity: warning, required_property: "Loading, recovery-available, inline mapping errors and oversized states are covered or dispositioned", description: "Absent from tasks and e2e", fix_hint: "Add states with e2e, or defer recovery-available to Phase 05 with reason"}
  - {plan: "01-01", task: 1, dimension: key_links_planned, severity: warning, required_property: "An open case can start an intake that commits against its revision", description: "Reimport and two-tab tests need it; no control or key link", fix_hint: "Add 'Add a register to this case' and its key link"}
  - {plan: "01-01", task: 3, dimension: verification_derivation, severity: warning, required_property: "Finish-gate items fail when unmet and evidence is at the final revision", description: "Contrast not gated; no long-ID fixture; no 10,000-row measurement; zoom not recorded pending; earlier screenshots", fix_hint: "Gate contrast, add fixture and measurement, regenerate screenshots with SHA"}
  - {plan: "01-01", dimension: domain_rules, severity: info, required_property: "Keys are RFC 8785 for every admitted string", description: "Lone surrogates differ", fix_hint: "Quarantine invalid text"}
  - {plan: "01-01", dimension: domain_rules, severity: info, required_property: "Decimal grammar is stated", description: "Sign/exponent/comma unspecified", fix_hint: "State grammar, add cases"}
  - {plan: "01-01", dimension: security, severity: info, required_property: "CSP does not break rendering without notice; encoded traversal is rejected", description: "style props; %2e%2e untested", fix_hint: "Fail on securitypolicyviolation; add encoded traversal test"}
  - {plan: "01-01", dimension: feasibility, severity: info, required_property: "Server is testable without port collision", description: "listen at import on 4173", fix_hint: "Factory or PORT=0"}
  - {plan: "01-01", dimension: feasibility, severity: info, required_property: "tsconfig supports .ts imports", description: "allowImportingTsExtensions not named", fix_hint: "Name it and erasableSyntaxOnly"}
  - {plan: "01-01", dimension: domain_rules, severity: info, required_property: "Saved follows a durable commit", description: "Relaxed durability default", fix_hint: "durability strict"}
  - {plan: "01-01", dimension: context_compliance, severity: info, required_property: "Wording deviations from LC are recorded", description: "Quota text, 'Phase 05' in UI, 'Saved in this browser'", fix_hint: "Record deviations; no phase numbers in UI"}
  - {plan: "01-01", dimension: claude_md_compliance, severity: info, required_property: "Source positions verified separately from semantic output", description: "P-17 lines excluded but not asserted", fix_hint: "Assert per-order lines"}
  - {plan: "01-01", dimension: claude_md_compliance, severity: info, required_property: "Hook evidence records its Node version", description: "Hook uses environment node (22 by default)", fix_hint: "Log node --version with hook output"}
```

## Recommendation
4 blockers and 10 warnings require revision. Return to the planner. Recheck only the listed properties after revision.
