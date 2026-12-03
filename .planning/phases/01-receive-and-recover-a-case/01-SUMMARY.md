# Phase 01 summary: receive and recover a case
Closed 2026-12-03 on branch `fix/phase00-local-reconciliation`. Authorization: STATE execution policy item 4. Verification: 01-VERIFICATION.md. Plans: 01-01, 01-02, 01-03 (each with its own SUMMARY).

## What a user can do now
Open `/desk` on the starter server (after `npm run build`). Choose a CSV with the file input, or use the published WBT-S6 sample. The desk shows the headers and a preview with the date and millimetre value read from each row, and asks the user to choose every column, the date format, the unit and the asset context. Save stays off, with the reason in text, until all of that is confirmed and an entered label is given. Rows that cannot be read are quarantined with their reason and physical line and are left out of every count. Saving writes the source bytes, mapping, occurrences, quarantine entries and events in one IndexedDB transaction and reports "Saved on this device" only after it completes. After a reload the case reopens with its counts, points, per-observation source lines and conflicts. A second import of the same bytes with the same mapping adds nothing; a changed mapping becomes a new, labelled interpretation. A failed write, a full disk, a stale second tab, unavailable storage and a database from a newer app each have a visible state and keep the draft.

## Delivered against the roadmap criteria
1. Import, confirm units and mapping, reopen the same evidence: met for the supported CSV shape. Verified with the real file input in headless Chromium.
2. Malformed inputs, atomic-write failure and exact reimport: met. See 01-VERIFICATION.md for the fixtures and failure injections.
3. Matching verification and review evidence at the final tested revision: met at the stamped commit, with the limits listed below.

## Numbers
100 unit and integration tests (14 are the starter's), 33 browser tests, 3 plans, 29 commits since the Phase 00 head. All 24 P-17 order checks and the 420-row attributed fixture are preserved.

## Kiro-driven defects and decisions (actual)
F1 events read back in random order, found by re-running a suite the executor had reported green. F2 and F8 evidence columns hidden behind sideways scroll at 320 px, found by looking at screenshots. F5 quarantine preview capped without saying so. Review R1-01: a stale confirmation checkbox, a closing-quote parse hole, case contexts from superseded mappings, lost focus after Save, small touch targets. Review R1-02: a final quoted empty row dropped without a trailing newline. Every one has a failing test first, except where the log says otherwise. See 01-FINDINGS.md.

## Open items for the owner
- **F7:** saving a 10,000-row register takes about 1.87 s in headless Chromium, against the 200 ms target for common interactions. Choose: accept it as a one-time cost, or batch the writes in a later phase.
- Native checks that the cloud sandbox cannot perform: file dialog, real 200% zoom, print, screen reader, touch, a named device. Owner acceptance testing has not happened.
- Hook evidence for Phase 01 file writes is absent (01-VERIFICATION.md, "Not done").
- Minor, disclosed: the fault-injection hook ships in the production bundle; `commitImport` does not cross-check occurrences against bytes.

## Not started
Phase 02 (compare revisions), the P-17 amendment as a recorded correction (Phase 03), export, restore and handoff (Phase 05). No FlawCheck, safety or compliance claim exists in the product.
