# Phase 00 lifecycle and domain contract
Status: proposed by Phase 00, 2026-12-02, revised after two independent reviews (00-REVIEW.md). Where this file is more specific than the Kiro spec it governs, but **requirements.md wins on any conflict**. A conflict is a defect to report, never a silent override. Binding on Phases 01–05 once the owner accepts Phase 00. Nothing here is implemented.
Interaction, motion and view states: docs/DESIGN-CONTRACT.md §"Phase 00 interaction specification". Acceptance wording stays in the Kiro spec; this file supplies the rules and examples that the spec requirements depend on.

## 1. One case lifecycle
| Stage | User action | Domain event(s) appended | Phase | Requirements |
|---|---|---|---|---|
| Receive | Select CSV, confirm context/mapping/units, commit | `SourceReceived`, `ImportConfirmed` (one transaction) | 01 | R1, R2, R5, R8.1–2 |
| Compare | Pick baseline and incoming imports, confirm scope | `ComparisonConfirmed` | 02 | R6, R9 |
| Trace | Select a change; history/source/decision panes follow | none (view state only) | 02 | R6.4, R9.1 |
| Decide | Cite source, record decision bound to candidate set | `DecisionRecorded`, later `DecisionSuperseded`/`DecisionReverted` | 03 | R2, R3, R10 |
| Request | Draft and export a field packet for one point | `RequestExportRequested` (means "download requested", not delivered) | 04 | R7.1, R7.6 |
| Return | Import technician's return file | `ReturnReceived`; a same-ID/different-content return appends `ReturnConflictNoted` with the retained file; other rejections produce a rejection report only | 04 | R7.2–5 |
| Review return | Accept as evidence, reject with reason, or leave open | `ReturnReviewed` | 04 | R7.5, R3 |
| Hand off | Preview blockers/exclusions, export handoff + portable case | `HandoffExportRequested` | 05 | R4.1, R4.3, R11 |
| Restore | Validate bundle, restore as new case | `CaseRestored{restoredFrom}` in the new case only | 05 | R8.4–6 |

Every event carries: event ID (UUID, unique across cases), case ID, `expectedRevision` (case revision it was computed against, the write-conflict token), resulting revision, actor label (entered text, not identity), local timestamp, and references by digest/ID. Events are append-only; a projection is a pure function of sources + events + schema versions.

## 2. Identity: point, observation and evidence anchor
Three keys, never interchanged:
- **`pointKey = [assetContext, pointLabel]`**: where a measurement is taken. This is the key for Selection, History, field requests/returns and comparison counts of "points".
- **`observationKey = [assetContext, pointLabel, measurementType, observationDate]`**: one claimed reading. Candidates and conflicts group under this key. Comparison aligns on it.
- **Evidence anchor = `[assetContext, sourceSystem, sourceRecordId]`**: optional source record ID (WBT-S6 `Reading_ID`). It is used only as a hint for "identity changed". It is never identity.
Keys are canonical JSON arrays, NFC-normalized, trimmed and case-preserved, prefixed with the identity-schema version, then SHA-256. A measured value never contributes to a key.
**`observationDate` is the confirmed calendar date in canonical `YYYY-MM-DD` form**, produced from the raw cell using the date format the user confirmed at intake (R1.1). Raw text stays as evidence and never enters a key. An ambiguous or unparseable date quarantines the row (R1.2). No time of day or zone is invented. Example: baseline `2026-03-15` and incoming `15/03/2026`, confirmed day-first, yield the same observationKey, so the reading is Unchanged and not Added plus Absent (Phase 01 parser test, Phase 02 comparison test).
**Display identity travels with the hash.** Every export that carries a key (packet, return, handoff, bundle) also carries `assetContext`, `pointLabel`, `measurementType` and `identitySchemaVersion` in clear text, so a person can read "WBT-S6 / A5" without the case database. Matching uses the hash and verifies the clear text agrees with it.

| Source | assetContext | pointLabel | measurementType | observationDate | Evidence anchor |
|---|---|---|---|---|---|
| WBT-S6 | `Tank` ("WBT-S6") | `Grid_Position` | "UT thickness" (batch constant confirmed at intake) | `Measurement_Date` | `Reading_ID` (sourceSystem "Pudar 2025 Appendix A") |
| P-17 | Entered batch context, required (e.g. "Synthetic panel set"); blocked until entered (R1.2) | `panel` ("P-17") | "UT thickness" (batch constant) | `date` | none (`sheet-01:A` is a row locator, not a record ID) |
WBT-S6 facts (re-derived by the reviewer): 420 observations, 40 points, 1 asset context, 420 distinct Reading_IDs, 0 duplicate observationKeys, A5 has 10 observations.

| Challenge | Rule | Acceptance example |
|---|---|---|
| Same grid label in two tanks | Different assetContext → different pointKeys; never merged | Synthetic `SYN-T1/A1` and `SYN-T2/A1` → 2 points, 0 conflicts |
| Same anchor, different observationKey across revisions | "Identity changed" **only if** anchor scope matches and value+unit match. Otherwise the rows are shown as unmatched added/absent, with no inference | Rev B moves `Reading_ID 920` (19.33 mm) from A5 to A6 with 19.33 mm → 1 "identity changed" item. A vendor renumbering all IDs → 0 identity-changed items |
| Two anchors swap observationKeys | Each is evaluated independently under the same corroboration rule | IDs 5↔6 with different values → no identity-changed items |
| Same anchor twice within one file | Both rows quarantined: "duplicate source record ID" | Fixture row pair → 2 quarantined rows with lines |
| Different rows, same observationKey, different value | Candidates in one conflict | P-17 C/D on 2026-03-15 → 1 conflict, 2 candidates |
| Same observationKey, same value, two rows | One candidate, two occurrences | Duplicate row → 1 candidate, 2 source lines |
| Leading zeroes / similar labels | Strings preserved; NFC only; no case folding unless the schema says so | `A05` ≠ `A5`; "similar labels" warning, not merged |
| Exact reimport (R2.4) | Same source digest **and** same mapping version and assignments → "Already imported"; no new occurrences or queue items. Same bytes with a different mapping version → a new import marked "Reinterpreted by mapping vN" (§3). Different bytes, same file name → a new revision | Import the same CSV twice → 1 import, 0 added occurrences. Re-map one column → new import, reinterpretation items, no new measurements (01/02) |
| Unit conversion and precision | Normalize to mm at documented precision (0.01 mm demo); keep raw | `0.7874 in` → 20.00 mm equals `20.00 mm` (one candidate); `0.787 in` → 19.99 mm is a distinct candidate |
| Missing date or unit | Quarantined with reason and physical start line (R1.3) | Blank `Measurement_Date` → quarantined, listed, excluded from counts |

**P-17 invariant.** For each of the 24 orders of rows A–D, starting from an empty workspace: 3 observationKeys, 1 pointKey, 4 candidates (7.6, 7.4, 7.2, 6.8 mm), exactly 1 open conflict (2026-03-15). After the cited amendment (row D corrects row C), the conflict is **resolved by a recorded correction**, not deleted. The projected 2026-03-15 reading is 6.8 mm in all 24 orders, and both candidates and the amendment event stay visible. Physical row positions are excluded from the semantic assertion. The exhaustive 24-order proof applies to this four-row fixture only. For larger datasets, test order invariance with a seeded, bounded sample of permutations plus reversed and grouped orders, never factorial enumeration. The current `test/replay.test.mjs` asserts 24 orders, the C/D conflict pair, the 12/12 last-entry split and 6.8 mm in every order after amendment. It does **not** assert identity or candidate counts. Phase 01/03 adds a domain test asserting the full invariant, and the starter test keeps passing until an equivalent replaces it.

## 3. Comparison semantics: absent is not deleted
Comparison requires a confirmed `ComparisonScope`: the same assetContext set, mapping versions shown, and a declared incoming coverage with **two dimensions**: point set (`all baseline points` | listed points | unknown) and observation date range (`from–to` | unknown).

| Category | Condition | Display wording |
|---|---|---|
| Added | observationKey in incoming only | "New in incoming file" |
| Changed | Same observationKey, different candidate set | "Value differs" (both sources shown) |
| Unchanged | Same observationKey and candidate set | Hidden by default, counted |
| Absent from incoming | Baseline-only observationKey whose point **and** date are both inside declared coverage | "Not present in incoming file" |
| Outside incoming scope | Baseline-only observationKey outside the point set or date range, or coverage unknown | "Not covered by incoming file" |
| Identity changed | Corroborated anchor move (§2) | "Identity changed — needs review" |
| Mapping reinterpreted | Same source bytes, different mapping version | "Reinterpreted by mapping vN" — not a new measurement (R6.5) |
| Unmappable | Quarantined in either import | "Could not be compared" with reason |

The product never displays "deleted". Source retraction is out of scope for contract v1. If the asset sets differ, the comparison is refused with the mismatch listed (R6.3). Counts name their unit and scope: "40 baseline points, 420 baseline observations; 23 incoming observations compared; coverage: all baseline points, 2025-01-01 to 2025-12-31; 397 baseline observations not covered".
**Acceptance example (campaign-only file).** Using the real WBT-S6 file as the baseline (420 observations; computed from data/pudar-wbt-s6.csv): 397 are dated before 2025 and 23 are dated in 2025, at 17 of the 40 points. A synthetic incoming file holds only those 23 readings and is declared "all baseline points, 2025-01-01 to 2025-12-31". Expected: the 23 compare (Unchanged if identical); the 397 earlier observations are "Not covered", not "Not present". If the same file is declared "listed points: the 17", then 171 earlier observations at those points are "Not covered" by date and 226 at the other 23 points are "Not covered" by point set, still 397 in total. If the date range is declared unknown, all 397 are "Not covered". Any "Absent from incoming" claim needs both the point and the date inside declared coverage. The incoming file is synthetic and labelled so; the baseline counts are facts about the real file.

## 4. Stale decisions and returns
- **Write-conflict token (R3.3, R8.3):** case revision. **Every** commit whose `expectedRevision` differs from the current revision is rejected visibly, nothing is written, and the draft is kept with a "Reload current case" action. There is no automatic rebase in v1. When rejecting, the message uses per-point information to help the user: "Case changed since you opened it (rev 7 → 8). The change did not touch B2." or "…it changed A5, the point you were editing." The user then reloads and re-submits with one action, which preserves the draft text. Example: tab 1 decides on A5 (rev 8); tab 2 decides on B2 from rev 7 → rejected with "did not touch B2" and a one-step retry. A non-conflicting rebase would need an explicit owner amendment to R3.3 and R8.3; none is proposed.
- **Decision staleness:** a decision binds the `candidateSetFingerprint` of its observationKey. If a later import, accepted return or mapping change alters that candidate set or reinterprets a cited row, the conflict reopens. The decision is shown as "Superseded by new evidence" in history (R3.5, R10.4). Unrelated edits never reopen it.
- **Stale returns (R7.4):** a request records `baseRevision` and `basePointRevision` (the latest case revision at which any event changed a candidate set at that pointKey). If the case revision is later than `baseRevision`, the return is imported into **stale review** and is never applied automatically. The reviewer sees whether the point's effective revision also moved ("case changed elsewhere only" or "this point changed since the request"), which sets how much re-checking is needed. The label tells them what changed. It never auto-accepts or auto-rejects.
- **Return validation order, before any event:** schema version → size bound → packet ID known → case ID accepted (current or a `restoredFrom` ancestor, §6) → pointKey matches → content digest. A return's new observation carries its own date. Matching uses pointKey, never observationKey (R7.2).
- Same packet ID + same digest = "already received" **anywhere in this browser** (see the cross-case index in §6), nothing appended. Same packet ID + different digest = `ReturnConflictNoted` retaining the file for review, never accepted automatically (R7.3).
- Wrong case → "This return belongs to case X"; wrong point → "Packet targets A5; return names A6"; both produce a report only, no event.

- **Request packet v1 (R7.1):** `schemaVersion, identitySchemaVersion, packetId, caseId, baseRevision, basePointRevision, pointKey, assetContext, pointLabel, allowedMeasurementTypes[], question, requestedEvidence[], sourceRefs[] (import digest + physical line), createdAt, enteredByLabel`. The printable packet shows `assetContext / pointLabel` and the question first. Every field is length-bounded and validated on import.
- **Return v1 (R7.5):** `schemaVersion, identitySchemaVersion, packetId, caseId, pointKey, assetContext, pointLabel, observations[] { measurementType, observationDate (YYYY-MM-DD), value, unit, measurementContext (method and free text), originalEvidenceRef? }, enteredByLabel, createdAt`. `measurementType` must be one of the packet's `allowedMeasurementTypes`, so the observationKey is computed, never guessed. A return whose type is not allowed is rejected with a report. A return keeps its stated context and any attached original evidence verbatim. It is new evidence pending review, and it changes no reviewed projection until a reviewer acts (R7.5). `enteredByLabel` is text typed by a person, not an identity (R7.6).

## 5. Readiness without false claims
- Handoff readiness lists **blockers** in the selection: open conflicts, quarantined rows, unresolved "identity changed", unreviewed "mapping reinterpreted", records outside the confirmed comparison scope, stale-review returns, outdated decisions and missing citations. Each blocker links to its evidence (R11.1).
- Without an approved `ExpectedScope`, coverage is "unknown" and counts are "observed records only" (R11.2). The words "ready", "complete" or "safe" never appear alone. The summary sentence appears only after the full blocker category list has been evaluated: "No blockers in the 12 selected records. Coverage: unknown (no expected-point list)."
- An issued handoff keeps its revision and shows "Outdated: case changed after this handoff (rev 7 → rev 9)" when a relevant event follows (R11.3).
- Delivery labels: Draft, Saved on this device, Download requested, Return received, Reviewed. They are never "sent" or "delivered" (R7.6). The starter's "Download requested" wording is kept.
- Handoff package (rules fixed here, examples deferred to the Phase 05 plan): manifest with schema versions, case/revision, selection, the exclusions list with one reason per excluded record (R11.4), unresolved items, source row references (R4.1), citations and source digests, **and the decisions and corrections needed to understand the current projection**: for each, event ID, target observationKey with its clear-text identity, candidate-set fingerprint, decision or corrected value, reason, actor label, prior state, source reference and timestamp. Acceptance test: the exported manifest plus its decisions reproduces the stated current value for every selected record without the case database (Phase 05). FlawCheck export stays disabled and labeled "Receiver contract not verified" until Phase 07 (R4.2–3).
- Readiness describes data preparation only (R11.5, D11).

## 6. Durable writes, partial failure, corrupt restore
| Failure | Required behavior | Test method (Phase) |
|---|---|---|
| Write throws or quota exceeded mid-import | Single transaction; nothing persisted; draft preview retained; "Not saved — storage full. Export a case or free space, then retry." | Injected failing storage adapter (01) |
| Tab closed during write | Atomic; on reopen the last committed revision appears, never a half-import | Aborted transaction (01) |
| Two tabs commit against rev N | §4 rule: every revision mismatch is rejected visibly with the draft kept and a one-step reload-and-retry. The message says whether the other tab touched the same point | Two Playwright pages: same point and different point both rejected (01/03) |
| Schema migration fails | Pre-migration copy retained; app opens read-only with export available | Old-version fixture DB (05) |
| Bundle corrupt/truncated | Rejected before any write; current data untouched | Byte-truncated fixture (05) |
| Bundle digest mismatch | Rejected; message names the mismatching source | Edited source byte (05) |
| Dangling reference, future schema, oversize (>20 MiB proposed) | Rejected with reason; no partial case | Fixtures (05) |
| Restore ID policy | Always a **new case ID** with `restoredFrom = original case ID + revision`; event IDs kept (UUIDs) and namespaced by case. Returns for packets issued before the export are accepted by the restored case through the `restoredFrom` link. If both original and restored cases exist in one browser, a **cross-case index of (packetId, return digest)** is kept. A return already held by any case is reported as "already received in case X (reference)" and appended nowhere, so the same return is never copied into a second case (R7.3). No overwrite path in v1 | Clean and populated profiles; pre-export packet returned to the restored case; same return then imported into the original (05) |
| Source identifier longer than a receiver's limit | Never truncated or hashed silently. The handoff preview lists it as a blocker for that receiver and keeps it in the evidence-only export. The limit comes from a verified receiving contract (Phase 07), and is unknown before then | Fixture with a 200-character ID against a stated 64-character test limit (05/07) |
| Script-like or formula text | Rendered as text; CSV export prefixes formula-leading cells | `<img onerror>`, `=HYPERLINK(` fixtures (01/05) |
**Portable case bundle v1 (R8.4):** `bundleSchemaVersion, caseId, revision, restoredFrom? (full ancestor chain preserved across repeated restores), sources[] { digest, fileName, originalBytes (base64) }, mappings[] with versions, parserSchemaVersion, identitySchemaVersion, events[] in order, requestPackets[] (the exact exported packets), returns[] (the exact received files, including those held by `ReturnConflictNoted` and unreviewed ones), expectedScope? (with provenance), issuedHandoffs[] (manifest, selection, exclusions, digest, revision), manifestDigest`. This is what lets a clean browser establish "packet ID known" for a pre-export return and rebuild unresolved work, stale labels and readiness (R7.2, R7.4, R8.6, R11.2–3). A reader rejects an unknown or newer `bundleSchemaVersion`, any event referencing a missing source or event, and any digest that does not match. Size is bounded (20 MiB proposed, to be measured).
"Saved" appears only after the transaction completes. A digest proves consistency, not authorship (R8.6).

**Proposed bounds (to be measured before any support claim; design.md carries the intake figures).** CSV intake: 5 MiB and 10,000 data rows (design.md), rejected **before parsing into the case** with "File too large (6.1 MiB; limit 5 MiB)" or "Too many rows (10,420; limit 10,000)" and the draft left unchanged. Field request or return file: 256 KiB, 200 observations, each text field at most 2,000 characters. Portable bundle: 20 MiB. Any value above its bound is a rejection with the same wording style, never a truncation. Whether a ~14.7 KB, 420-row sample or a 10,000-row file stays within the 100 ms and 200 ms response targets is a Phase 01 measurement.

## 7. Datasets for the lifecycle
- **WBT-S6 (real, attributed):** intake, history, source tracing, narrow-screen checks. No injected conflicts are presented as real. Approved private samples (R5.3) are out of scope until supplied.
- **P-17 (synthetic):** replay/24-order explanation inside the evidence workbench.
- **Synthetic revision pair + return set (authored in Phase 02/04):** wholly synthetic assets `SYN-T1`/`SYN-T2`, headers marked "SYNTHETIC". Every example row in §2–§6 gets a named fixture. A WBT-S6 derivative needs conspicuous labeling and attribution; the default is wholly synthetic.
- Field-impact claims (R12.4) are out of scope until the Phase 07 pilot.

## 8. GSD/Kiro reconciliation
- gsd-core 1.19.0 reserves phase 0 (`SENTINEL_RANGES = [0, 999]`, gsd-core/bin/lib/phase-id.cjs). D15: keep Phase 00 as a recorded preflight. Native GSD discovers Phases 1–7 = Kiro T01–T07.
- Native `init.*` originally failed because the vendored runtime marker `kiro` was unregistered (PREFLIGHT, first pass, historical). Codex's compatibility patch ce7561e, merged here as 290d1c8, registers it. `init plan-phase 1..7` now returns metadata with `agent_runtime kiro` and empty model IDs (VER §1). That is metadata only and not evidence of an end-to-end native planning run.
- `.planning/config.json` exists with `runtime kiro`, `resolve_model_ids omit`, `model_profile inherit`, `commit_docs true`. The no-Claude-model-ID guarantee depends on those keys (docs/GSD-CLOUD-COMPATIBILITY.md, measured table). D20 is superseded by the patch.
- Spec design.md/T01 assume TypeScript/React/IndexedDB/Playwright. The repo has zero dependencies. Adopting them is an owner decision at Phase 01 start.

## 9. Smallest coherent release slice
**Release slice = Phases 01–05** with one CSV contract (the WBT-S6 six-column layout plus explicit batch context), one synthetic revision pair, one request → return → review loop and JSON portable case with clean-browser restore. Phase 06 adds release evidence. Cut first: atlas, attachments, QR transfer, filter presets, revision-rail pointer scrubbing and the comparison drag handle (named buttons remain). The slice never drops below one complete loop. Two release gates are fixed here and are not marketing estimates: zero wrong-point exports in the verified scenarios, and complete recovery of accepted evidence and decisions in a clean-browser restore. Time or other savings may not be claimed before the Phase 07 measurements (R12.4). **Pilot (Phase 07):** second vendor layout, actual FlawCheck receiver, supervised shift exercise.
