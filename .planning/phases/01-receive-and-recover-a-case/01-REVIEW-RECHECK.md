---
phase: 01-receive-and-recover-a-case
reviewed: 2026-12-03
depth: deep (recheck of R1-01)
reviewer: gsd-code-reviewer (R1-02)
reviewed_range: bd5545a..HEAD (faa5a17) for src, test, e2e
verdict: NEEDS_CHANGES 0 1
findings:
  blocker: 0
  major: 1
  minor: 4
---

# Phase 01: Review recheck R1-02

Read-only. `node --test` on Node 24.22.1: 97 tests, 97 pass, 0 fail. `npm run typecheck`: clean. `npm run test:browser` was not run. Browser claims below come from code reading and from the e2e specs, not from a live run. CSV claims were run against `scanCsv` with `node` type stripping.

## Disposition of the R1-01 findings

| ID | Result | Evidence |
|---|---|---|
| B1 | FIXED | `IntakeScreen.tsx:105` `onChange={m => { setAlready(null); setConfirmed(false); setMapping(m) }}`. Every `MappingForm` input (file column selects, asset column select, entered asset text, units select, unit column, record ID, source system, measurement type, date radios) calls that single `onChange`. Covered by `e2e/review-repairs.spec.ts` "review B1" (units, date format, measurement type, entered asset context) and by `e2e/intake-errors.spec.ts` (commit faa5a17). Reset on a no-op keystroke: a text input fires `onChange` only when the value changes, a select and an already-checked radio fire nothing for the same value, so there is no reset without a change. The column selects are not named in the B1 test but share the code path. |
| B2 | PARTIAL | `csv.ts:41` rejects text after a closing quote, and `csv.ts:27` keeps a record that had a quoted value. Tests in `csv.test.ts` cover the `"A-1"x` and quoted-empty cases. One variant still drops a row, see MA1. |
| M1 | FIXED | `repository.ts:~188` `contexts = [...new Set(effectiveImports([...prior, record]).flatMap(i => i.assetContexts))]`. A re-map back to the first context gives a higher `mappingVersion`, so only that context remains. A second source with a different context is a different digest, so both stay effective. Test: `repository.test.ts` "review M1". See m5 for old records without `assetContexts`. |
| M2 | PARTIAL | Heading focus: `focus.ts` focuses the `h1` when focus is on `body` and a navigation has happened. Cases, Intake and Case use it. The first page load is skipped because `navigation.moved` is false until `go()`. The persistent announcer is in `App.tsx:38` and set in `onSaved`. Tested in `review-repairs.spec.ts` "review M2". Not repaired: the `already-imported` result (`IntakeScreen.tsx:~143`) and the "Reloaded" message are `role="status"` elements inserted together with their text, which is the pattern M2 described. See m4. |
| M3 | FIXED | `desk.css:104-110` adds 2.75 rem to `.radio`, `.check` and `input[type=file]`. The test at `review-repairs.spec.ts:47` measures button, select, text input, file input, radio, checkbox and `.point` on Cases, Intake and Case. The stale-tab alert buttons, Retry, Reload and quarantine buttons are all `<button>` and take `button{min-height:2.75rem}` or `.linkish{min-height:2.75rem}` inside the same media query. The test does not visit those screens (m3). The inline attribution `<a>` links are text links in a paragraph. |
| m1 | FIXED | `CaseScreen.tsx:36-43`. A rejected `caseRevision` is swallowed (`() => undefined`), `latest` keeps its old value, no false alert and no unhandled rejection. Reload resets `latest` to null, reloads, and the alert goes away. Test: "review m1". |
| m2 | FIXED | `mapping.ts:37-40` rejects lone surrogates in the three entered texts, and `IntakeScreen.tsx:39` has a rejection handler that shows a reason. Test in `review-repairs.test.ts`. |
| m3 | FIXED | `repository.ts:154-155` recomputes both digests before `transact`, so the `await` on crypto is outside the IndexedDB transaction. `readSource` verifies the digest on read. There is no other write path: `commitImport` is the only writer of `sources` and `imports`. The recheck does not cover `draft.size`, `occurrences` or `quarantine` against the bytes (m6). Test: "review m3". |
| m4 | Acceptance reasonable | The browser suite runs against the production bundle and needs the hook. The hook is unreachable from the file, the URL or the UI. The disclosure is in `01-FINDINGS.md` R2. Keep it listed in the Phase 01 limits. |

## Major

### MA1: A trailing quoted empty value at the end of the file, with no final newline, is dropped silently
**File:** `src/domain/csv.ts:52` (`if (field !== '' || fields.length > 0) endRecord()`)
**Reproduction:** `scanCsv('a\n""')` returns one record, `[a]`. `scanCsv('a\n""\n')` correctly returns `[a]` and `[""]`. At end of text a quoted-empty field leaves `field === ''` and `fields.length === 0`, so the last record is never closed even though `sawQuote` is true. In a one-column register the last row disappears with no quarantine entry. This is the B2 defect (quoted-empty record dropped) in the form where the file has no final newline. `a,b\n"",""` and `a\n"",\n` are handled.
**Fix:** `if (field !== '' || fields.length > 0 || sawQuote) endRecord()`, and add a `csv.test.ts` case for `'a\n""'`.

## Minor

- **m3 (coverage): the 44 px test does not visit the stale-tab alert, Retry, Reload and quarantine screens.** `e2e/review-repairs.spec.ts:47`. Rules cover them by CSS, but nothing measures them. Fix: measure `button` heights on the quarantine and conflict states already built in `intake-errors.spec.ts`.
- **m4: `already-imported` and "Reloaded" notices are inserted into the page with their text.** `IntakeScreen.tsx` `already` block and `reloaded` paragraph. Screen readers may not announce them. Fix: route both through the `App` announcer, or render an empty `role="status"` container first and set its text.
- **m5: A record saved before this repair has no `assetContexts`.** `repository.ts` `flatMap(i => i.assetContexts)` puts `undefined` into `case.assetContexts` for such a record, and `DB_VERSION` was not raised. This affects only a browser that holds data from an earlier build. Fix: `flatMap(i => i.assetContexts ?? [])`.
- **m6: Mid-field quote is accepted as text.** `scanCsv('a,b\nab"c,2\n')` returns the field `ab"c`. RFC 4180 forbids it, and this is a lenient read, not a different identity from the file text, so no data differs from what the file says. Acceptable if the choice is documented. Also, `commitImport` does not check `draft.size` or that `draft.occurrences` came from `draft.bytes`; only the UI builds drafts.

## Tried, did not break

- B2: `"A-1"x`, `"x" ,2`, `"" ` followed by a space (rejected with the line number). `""` mid-file with newline, `"",` and `"",""` at end of file (kept). CRLF after a closing quote (`"x"\r\n`) and `"x"\r\r\n` (accepted as one record end, a trailing blank line is skipped). Closing quote at end of file for a non-empty value (kept). A quoted field with `",` inside (`"x,"`, `"x"","`) stays one field. Multi-line quoted value with CRLF keeps `\r\n` bytes.
- B1: every input path above; stale draft (`draft.mapping === mapping` gate) cannot enable Save after a mapping change.
- M1: re-map back to the first context, second source with a second context.
- M2: first load does not take focus. Focus moves only if it is on `body`, so a user already on a control keeps it. A failed Save keeps the Save button in place and shows `role="alert"` (announced on insertion). Whether Chrome keeps the keyboard focus on a button that is disabled while saving is not verified here (Playwright did not check focus after a failed Save).
- m1: a failing `caseRevision`, the alert, Reload and the next focus event.
- m3: exact reimport still writes nothing, and the digest check runs before the transaction.
- Server and rounding checks from R1-01 were not repeated. No changes touch them.
