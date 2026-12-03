---
phase: 01-receive-and-recover-a-case
reviewed: 2026-12-03
depth: deep (final narrow recheck of R1-02, packet R1-03)
reviewer: gsd-code-reviewer (R1-03)
reviewed_range: repairs in 411b5cb, HEAD cef0603
verdict: PASS
findings:
  blocker: 0
  major: 0
  minor: 3
---

# Phase 01: Final review recheck R1-03

Read-only. `node --test` on Node 24.22.1: 98 tests, 98 pass, 0 fail. `npm run typecheck`: clean. `npm run test:browser` was not run, so the browser statements below come from reading the code and specs, not from a live run. CSV candidates were run against `scanCsv` and `parseCsv` with node type stripping. No source file was changed.

## Disposition

| ID | Result | Evidence |
|---|---|---|
| MA1 | FIXED | `src/domain/csv.ts:61` is now `if (field !== '' || fields.length > 0 || sawQuote) endRecord()`. `scanCsv('a\n""')` returns `[a]`, `['']`. Covered by `test/domain/csv.test.ts` "recheck MA1" (`'a\n""'`, `'a\n""\n'`, `'a,b\n"",""'`, `'a\nx\n""'`). |
| m3 (44 px coverage) | FIXED | New spec `e2e/review-repairs.spec.ts` "recheck m3 and m4" measures every `button, .linkish` on the stale-tab alert state and the reloaded state at 320 px (threshold 43.5 px). The quarantine buttons are still not measured by it, which the packet does not require. Not run live. |
| m4 (live region) | FIXED in code, weak test | `IntakeScreen.tsx:141-150` wraps the reloaded and already-imported notices in one `role="status" aria-live="polite"` container that renders with the preview section, before either notice exists. The new spec asserts that the notice sits inside such a region. See MN-1 for the weak "already there" assertion. |
| m5 (old records) | FIXED in code, no test | `repository.ts:190` is now `flatMap(i => i.assetContexts ?? [])`. It is the only reader of `ImportRecord.assetContexts` in `src` (`CasesScreen.tsx:73` and `CaseScreen.tsx:69` read `CaseRecord.assetContexts`, which `commitImport` rewrites). No test builds a record without `assetContexts`. See MN-2. |
| m6 (mid-field quote) | Acceptable as a lenient read, but not yet documented | `scanCsv('a,b\nab"c,2\n')` returns the field `ab"c`, the same characters the file holds. No row or field is lost or invented. The "Acceptable if documented" condition is not met: the `csv.ts:5` comment says "RFC 4180 scanner" and nothing records the leniency (`grep` of `src`, `test` and the phase notes finds no mention). See MN-3. |

## EOF and line-ending attempts on `scanCsv`

Every case below keeps the row and field count the file text implies. None lost, merged or invented a row or a field.

| Input | Result (line, fields) |
|---|---|
| `a,b\n1,2` (no final newline) | 1:`a,b`, 2:`1,2` |
| `a,b\n1,` (trailing comma at EOF) | 2:`1,""` |
| `a,b\n1,\n` | 2:`1,""` |
| `a\r""` (CR-only break, then `""`) | 2:`""` kept |
| `a\r""\r` | 2:`""` kept, no extra row |
| `a\r` (lone CR at EOF) | one record, no phantom row |
| `a\rb`, `a\n\rb` | two and two records, `b` is on line 2 and line 3 |
| `a\n"x"` (quoted value ends at EOF) | 2:`x` |
| `a,b\n"x",` and `a,b\n"",` at EOF | `x,""` and `"",""` |
| `a\n  \nb`, `a\n  ` (whitespace-only record) | kept as a record with the whitespace field, not treated as blank |
| `a\n\n\n""`, `a\r\r""`, `a\r\n\r\n\r\n""` (two blank lines, then `""`) | blank lines skipped, `""` kept at line 4, 3, 4 |
| `"x"\r` at EOF, `""\r\n` | closes cleanly, no extra row |
| `a\n"x` and `a\n"x""` | rejected: never closes |
| `""`, `,`, `` (empty), `\n` | one empty field, two empty fields, no records, no records |

BOM through `parseCsv` (the public path, where `TextDecoder` removes the BOM): BOM then `"a",b` gives the header `a`,`b`. BOM then `""` gives one empty-field record. BOM alone gives no records. Calling `scanCsv` directly with a literal U+FEFF in front of a quote does not treat that quote as opening a quoted value, so `scanCsv('\uFEFF"a",b')` returns `\uFEFF"a"` as text. No production caller does this (`scanCsv` is called only from `parseCsv`), and the documented contract is that `parseCsv` strips the BOM. Noted, not raised.

## Live-region change in `IntakeScreen.tsx`

The change affects only the two notices. Before: each notice was its own `role="status"`. After: one `role="status"` container holds both, and the inner elements have no role.

- `e2e/recovery.spec.ts:25,29` and `e2e/two-tabs.spec.ts:79` select `getByRole('status').filter({hasText: 'Already imported as import …'})` and then `getByRole('button', {name: /^Back to /})` inside it. Both still match exactly one element (the new container), and the button sits inside it. The accessible name of the "Back to …" button is unchanged.
- `e2e/two-tabs.spec.ts:40` uses `getByText` on the reload text, which does not depend on the role.
- `e2e/intake-errors.spec.ts:223` filters statuses by "Reading …" text. The new container is empty at that point and does not match.
- `e2e/gate-measure.spec.ts` selects `.status.ok` and `.status.bad`. The notices keep `className="status"` on the inner elements, so the contrast selectors are unchanged.
- One extra empty `role="status"` now exists in the Intake preview. A test that counts statuses without a text filter would see it. The specs read here use a text filter.

## New findings

No blocker and no major.

### MN-1 (MINOR): the m4 spec's "already there" check is satisfied by a different live region
**File:** `e2e/review-repairs.spec.ts` (new test, the `liveBefore` lines)
**Reproduction:** `liveBefore` counts `[role=status][aria-live=polite]`. The `App.tsx:38` announcer always matches, so the count is above zero even if the Intake container were only mounted together with its text.
**Fix:** Count `[role=status][aria-live=polite]` inside the Intake section (or capture the container handle before Reload and assert the same handle later contains the notice).

### MN-2 (MINOR): no test for a stored import record without `assetContexts`
**File:** `src/storage/repository.ts:190`
**Reproduction:** `grep assetContexts test/storage` shows only records written by the current code. The `?? []` branch is never taken in a test.
**Fix:** Add a `repository.test.ts` case that writes a legacy import record with `assetContexts` removed and checks that the next `commitImport` yields `case.assetContexts` with no `undefined`.

### MN-3 (MINOR): the mid-field quote leniency is not recorded
**File:** `src/domain/csv.ts:5`
**Reproduction:** `scanCsv('a,b\nab"c,2\n')` returns the field `ab"c`. The comment calls the scanner RFC 4180 and nothing says this input is accepted.
**Fix:** Add one sentence to the `csv.ts:5` comment (and a `csv.test.ts` case pinning `ab"c`) stating that a quote inside an unquoted field is kept as text.

## Carried unchanged

R1-02 noted that `commitImport` does not check `draft.size` or that `draft.occurrences` came from `draft.bytes`. No change was made and the packet did not ask for one. It remains an open minor in the owner's list: only the UI builds drafts.

---

_Reviewed: 2026-12-03_
_Reviewer: gsd-code-reviewer (R1-03)_
_Depth: deep_
