---
phase: 01-receive-and-recover-a-case
reviewed: 2026-12-03T16:05:00Z
depth: deep
reviewer: gsd-code-reviewer (R1-01)
files_reviewed: 24
files_reviewed_list:
  - src/domain/csv.ts
  - src/domain/dates.ts
  - src/domain/intake.ts
  - src/domain/keys.ts
  - src/domain/mapping.ts
  - src/domain/projection.ts
  - src/domain/types.ts
  - src/domain/units.ts
  - src/storage/faults.ts
  - src/storage/repository.ts
  - src/storage/schema.ts
  - src/server.mjs
  - src/desk/App.tsx
  - src/desk/CaseScreen.tsx
  - src/desk/CasesScreen.tsx
  - src/desk/IntakeScreen.tsx
  - src/desk/MappingForm.tsx
  - src/desk/ObservationTable.tsx
  - src/desk/PointList.tsx
  - src/desk/PreviewTable.tsx
  - src/desk/QuarantineList.tsx
  - src/desk/RegisterInput.tsx
  - src/desk/saveMessages.ts
  - src/desk/desk.css
findings:
  blocker: 2
  major: 3
  minor: 4
  total: 9
status: issues_found
---

# Phase 01: Code review R1-01

HEAD `bd5545a`. Read-only: `node --test` on Node 24.22.1 gave 92 pass, 0 fail; `npm run typecheck` clean. `npm run test:browser` was not run. Read-only probes were run against the domain modules and a temporary server on port 4399, and that server was stopped afterwards. Known findings F1 to F8 are not repeated. The F2, F5 and F8 repairs read correctly.

## Blockers

### B1: Confirmation checkbox survives a mapping change
**File:** `src/desk/IntakeScreen.tsx:29, 105, 117`
**Reproduction:** Choose a CSV. Fill every mapping field, tick "I have checked how these columns, dates and units are read", and enter a "Saved by" label. Save is now enabled. Change "How units are read" from mm to in, or switch the date format. `confirmed` stays `true` (nothing resets it), so Save stays enabled for an interpretation the user never confirmed. The `onChange` at line 105 only clears `already`.
**Requirement:** R1.1 (explicit context, mapping and units confirmation), Lifecycle §1 "confirm context/mapping/units, commit".
**Fix:** Reset `confirmed` to `false` inside the `MappingForm` `onChange` handler, or store the confirmed mapping digest and compute `confirmed = confirmedDigest === current.mappingDigest`.

### B2: Malformed quoting is silently read as different evidence
**File:** `src/domain/csv.ts:37`
**Reproduction:** `scanCsv('a,b\n"A-1"x,2\n')` returns the field `A-1x`. After a closing quote the scanner accepts trailing characters and appends them. The row shows no malformed-CSV error and is not quarantined. It becomes an occurrence at a point labelled `A-1x`, with an identity that matches neither the file text nor the intended `A-1`. Related: a record consisting only of `""` is dropped as a blank line (`csv.ts:28`, `fields.length === 1 && fields[0] === ''` cannot tell `""` from an empty line). In a one-column register that is a silently dropped row.
**Requirement:** R1.2 (malformed CSV is surfaced, never silently altered), R2 (identity from the file text), R1.3 (nothing dropped silently).
**Fix:** After a closing quote, accept only `,`, CR, LF or end of text. Otherwise return `{ok: false, error: 'Unexpected character after a closing quote on line N.'}`, or quarantine the record. Track "record had a quoted field" so `""` is not treated as an empty line.

## Majors

### M1: Case asset contexts keep contexts from superseded interpretations
**File:** `src/storage/repository.ts:179`
**Reproduction:** Import bytes with an entered asset context "Tank A". Re-import the same bytes with the context changed to "Tank B" (a re-map, mapping v2). `contexts` is the union of the old list and the draft's list, so `case.assetContexts` is `[Tank A, Tank B]`. `CaseScreen.tsx:56` and `CasesScreen.tsx` (case list) show both, although only Tank B has effective occurrences. The superseded interpretation is presented as part of the case. The existing re-map tests do not assert `assetContexts` (`grep` finds only `intake-projection.test.ts:33`).
**Requirement:** R2 and Lifecycle §2 (exact reimport and re-map: one interpretation in effect).
**Fix:** Derive the contexts from the effective occurrences at read time, or recompute them in the commit transaction from the effective imports. Add a test that re-maps to another context.

### M2: Focus and the "Saved" announcement are lost after Save
**File:** `src/desk/IntakeScreen.tsx:71`, `src/desk/CaseScreen.tsx:57`, `src/desk/App.tsx:199`
**Reproduction:** Keyboard-only: press Save. The Save button unmounts and focus drops to `<body>`. The Case screen renders `<p role="status">Saved on this device</p>` already filled at mount. A live region that is inserted with its content is usually not announced, so a screen-reader user gets no "Saved". No screen change moves focus to the new `h1` (`grep '\.focus()' src` finds only the Reload and quarantine-link uses). The e2e specs check that the text is visible, not that it is announced or that focus lands anywhere.
**Requirement:** R5 (verification of keyboard path), DESIGN-CONTRACT focus management after Save, brief item 4.
**Fix:** After each view change, focus the new screen's `h1` (`tabIndex={-1}`). Keep one persistent empty live region in `App` and set its text after the commit completes ("Saved to this device, revision N"). Add a Playwright assertion on `document.activeElement` after Save.

### M3: Radio and checkbox targets are below 44 px at narrow widths
**File:** `src/desk/desk.css:46, 70-72`
**Reproduction:** At 320 px the `label.radio` and `label.check` rows are about 32 px tall (`padding .25rem` plus a 24 px line; the 1.25 rem input is only 20 px). The `max-width:48rem` block raises `button`, `input[type=text]` and `select` to 2.75 rem and `.point` rows, but not `.radio` or `.check`. The date-format radios and the confirmation checkbox are the controls the user must operate to save. The conventions file (`01-CONVENTIONS.md:12`) states "44 px targets on narrow screens", and no test measures target sizes (`grep` for 44 or `boundingBox` in `e2e/` finds only viewport widths).
**Requirement:** DESIGN-CONTRACT narrow-screen targets; claim vs evidence.
**Fix:** Inside the narrow media query add `.radio,.check{min-height:2.75rem;align-items:center}`. Add a Playwright check that every interactive element at 320 px is at least 44 px high.

## Minors

### m1: `(current)` on a case screen can be false in a second tab
**File:** `src/desk/CaseScreen.tsx:56-57`
**Reproduction:** Open case C at rev 1 in tabs A and B. Save a new import in B (rev 2). Tab A still shows "rev 1 (current)" and "Saved on this device · rev 1". The write is correctly rejected later, but the on-screen claim is false until then. Nothing listens for `storage` or `BroadcastChannel`.
**Requirement:** R8 two-tab behaviour, truthful copy.
**Fix:** Drop "(current)" from the Case screen, or re-read `caseRevision` on `visibilitychange` and show "Changed in another tab. Reload."

### m2: A rejected `buildDraft` leaves Intake stuck on "The file is still being read"
**File:** `src/desk/IntakeScreen.tsx:39`, `src/domain/keys.ts:13`
**Reproduction:** Paste a lone surrogate (for example `\uD800`) into "Measurement type" or "Asset context". `keyText` throws `invalid text` inside `buildDraft`, and `.then` has no `.catch`. The draft is never set, Save stays off with the reason "The file is still being read", and the console shows an unhandled rejection. No data is lost and no false Saved appears.
**Requirement:** R1.2 error states.
**Fix:** Validate `isWellFormed()` for the entered texts in `validateMapping` and add `.catch` that sets a visible draft error.

### m3: `commitImport` trusts the draft's digests
**File:** `src/storage/repository.ts:148-186`
**Reproduction:** The method checks only `fileErrors` and `mappingErrors`. It never recomputes SHA-256 of `draft.bytes` or `mappingDigest` from `draft.mapping`. Only `IntakeScreen` constructs drafts today, so there is no user-reachable defect, but a mismatched draft would be stored as a source under the wrong digest. `readSource` also returns bytes without verifying the digest.
**Requirement:** R8.1-2 (immutable source), defence in depth.
**Fix:** Recompute both digests inside `commitImport` before writing, and verify the digest in `readSource`.

### m4: Test fault hook ships in the production bundle
**File:** `src/storage/faults.ts:14-19`, `src/storage/repository.ts:83,125`
**Reproduction:** `readFaults()` reads `globalThis.__EVIDENCE_DESK_FAULTS__` on every write in the shipped `dist` bundle. It is not reachable from an imported file or from the URL, and the CSP stops injected script, so this is not an exploitable path. It does mean any page-script (extension or console) can make the app display "Not saved". The file header says this is accepted.
**Requirement:** R8 (fault injection only by tests).
**Fix:** Gate the hook on `import.meta.env.MODE !== 'production'` so Vite removes it, or document the shipped-hook decision in the plan.

## What did not break

- Revision compare is inside the `readwrite` transaction (`repository.ts:160-165`). "Saved" waits for the transaction's `complete` event. Strict durability is set, and a thrown error or quota error aborts and leaves all six stores unchanged (existing test confirmed by reading the code path).
- Rounding: `0.005 mm` gives 0.01, `0.004` is rejected, `0.7874 in` gives 20.00, `0.787 in` gives 19.99, `00012.345 mm` gives 12.35, `1e3` is rejected. Leading zeroes, NFC and trim are applied in key text only. Case is preserved. Values never enter a key. Dates: Feb 29 on 2100 is rejected, 2000 and 2024 are accepted, and DD/MM versus MM/DD is decided only by the confirmed format.
- Duplicate-anchor scope is asset plus record ID inside one file, and both rows are quarantined as the contract requires. Same grid label under two asset contexts gives different `pointKey`s. The re-map effective-interpretation rule (highest `mappingVersion` per source digest) matches in `commitImport` and `effectiveImports`. The exact-reimport rule writes nothing and keeps the revision.
- Server: `/Desk`, `/desk/`, `/desk?x=1`, `/assets/../package.json`, `/assets/%2e%2e/package.json`, `/%2e%2e/package.json`, `//etc/passwd`, `/assets%2F...`, `/src/domain/keys.ts` and `/.planning/STATE.md` all return 404. `HEAD` and `OPTIONS` return 404. Only a build-time map of emitted files is served. CSP and `nosniff` are present on `/desk`.
- No `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `new Function` or inline `style=` in `src/desk`. Untrusted text is rendered as React text. The only dynamic ids are hex keys and numeric line numbers. Header names are only used with `Array#indexOf`, and `Map` is used for lookups, so `__proto__` and `constructor` headers have no effect.
- Summary claims checked: the 01-03 summary's overflow, axe, focus ring, contrast and reduced-motion claims match test names in `e2e/finish-gate.spec.ts` and `e2e/gate-measure.spec.ts`. It does not claim 44 px targets or screen-reader announcement. The F7 timing miss is disclosed.

## Not verified

The browser suite and screenshots were not re-run, because `test:browser` rewrites tracked evidence. Findings B1, M2, M3 and m1 come from code reading plus the absence of a matching test, not from a live browser reproduction. B2, the rounding values, and the server results were run.

---
_Reviewed: 2026-12-03_
_Depth: deep_
