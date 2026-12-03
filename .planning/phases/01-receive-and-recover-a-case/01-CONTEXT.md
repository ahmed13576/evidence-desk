# Phase 01 context: receive and recover a case
Date 2026-12-03. Authorization: STATE Execution policy item 4. Native GSD phase 1 = Kiro task T01. Requirements R1, R2, R5, R8 (Phase 01 parts as indexed in `.planning/REQUIREMENTS.md`).

## User job
A field data lead selects one supported CSV register, sees exactly how its columns, dates and units will be read, confirms the batch context, saves it as a local case, and later reopens the same evidence after a reload. A failure at any point leaves the previous saved state intact and the draft visible.

## Decisions carried in (locked, not rediscussed)
Autonomous smart-discuss is replaced by the decisions already recorded. Nothing below is new product scope.
| Topic | Decision | Source |
|---|---|---|
| Stack | TypeScript domain, React UI, browser IndexedDB, Playwright browser checks; only the tooling this phase needs | D32, design.md Architecture, steering tech.md |
| Identity | `pointKey [assetContext, pointLabel]`, `observationKey [assetContext, pointLabel, measurementType, observationDate]`, optional evidence anchor `[assetContext, sourceSystem, sourceRecordId]`; RFC 8785 JSON array with identity-schema version, NFC + trim, case kept, SHA-256; a value never enters a key | D16, LC §2 |
| Dates | The user confirms one date format at intake; every row must match it or is quarantined with its physical line; the canonical `YYYY-MM-DD` date is shown beside the raw cell | LC §2 |
| Units | Explicit, confirmed per value column or from a unit column; supported mm and in; normalize to mm at 0.01 mm with documented rounding; keep raw text and unit. `0.7874 in` = 20.00 mm = `20.00 mm`; `0.787 in` = 19.99 mm | R1.4, LC §2 |
| Batch context | A source with no asset column (P-17) is blocked until the user enters an asset context; measurement type is a confirmed batch constant | LC §2 table |
| Quarantine | Missing date/unit/value/identity part, malformed decimal, unsupported unit, wrong date format, duplicate source record ID within one file: quarantined with reason and physical start line, excluded from counts | R1.2, R2.3, LC §2 |
| Reimport | Same source digest and same mapping version and assignments: "Already imported", nothing appended. Same bytes, different mapping: a new import labelled as a reinterpretation. Different bytes: a new import | R2.4, LC §2 |
| Events | `SourceReceived` and `ImportConfirmed` in one transaction with the source bytes, manifest, occurrences and quarantine entries | LC §1, §6, R8.1 |
| Write token | Case revision is the write token; a mismatch is rejected visibly, the draft is kept, one-step reload and retry | D22, R8.3, LC §6 |
| Failures | Throw or quota mid-write: nothing persisted, draft kept, "Not saved" message with recovery. Tab closed mid-write: last committed revision on reopen. Storage unavailable: visible state, no false Saved | LC §6, R8.2, DC failure states |
| Limits | CSV intake 5 MiB and 10,000 data rows, rejected before parsing into the case with the stated wording | LC §6 bounds, design.md |
| Untrusted text | Imported strings are rendered as text, never executed | design.md, LC §6 |
| Datasets | WBT-S6 published sample (420 observations, 40 points, CC BY 4.0 attribution shown); P-17 four-row synthetic fixture, all 24 orders; later fixtures labelled SYNTHETIC | LC §7, docs/DATA-AND-FIELD-WORKFLOWS.md |
| Design | Folio-inspired DESIGN-CONTRACT: Cases and Intake screen contracts, inline status beside cause, instant keyboard and list navigation, no Saved before commit, 320/768/1024/1440, reduced motion, text plus shape for status | docs/DESIGN-CONTRACT.md |
| Claims | No safety, compliance or FlawCheck claim. Readiness wording is not part of this phase | D05, D11, R11.5 |

## In scope
Cases screen (empty, saved cases, storage unavailable, unsupported schema), Intake (headers, preview, mapping, units, date format, batch context, navigable error list, oversized file, identical reimport), a case view sufficient to prove reopen (identity bar, imports with digests, observed counts with scope, points and their observations with raw and normalized values and source line, quarantine list), durable storage with transactions, failure injection for verification, two-tab rejection.

## Out of scope (owning phase)
Revision comparison and the linked comparison desk (02), decisions and the P-17 amendment as a recorded correction (03; the starter keeps its 6.8 mm check until then), field packets (04), portable export, restore, schema migration and handoff (05), release evidence (06), FlawCheck (07).

## Inputs and unknowns
- The starter server serves an explicit route list on 127.0.0.1:4173. The new app must be served the same way, without exposing the repository.
- No measurement exists yet of the 100 ms / 200 ms response targets; this phase measures the published sample in headless Chromium and labels it as such.
- Native Windows file dialog, real 200% zoom, screen reader and touch are outside what the cloud sandbox can prove.
