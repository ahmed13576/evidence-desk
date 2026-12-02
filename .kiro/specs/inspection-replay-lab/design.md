# Inspection Replay Lab design

## Architecture

Use a local web app with a TypeScript domain layer, a React UI, IndexedDB transactions, and Playwright browser tests. Supply a deterministic unit suite as the package-level npm test command. The parser and replay engine are pure where possible. Use a real CSV parser so quoting, delimiters inside fields, multiline cells, UTF-8 BOM, and line ending differences are handled. Preserve the original bytes before parsing. Record physical start lines with the parser's supported position tracking or a tested scanner. Present parse errors and any row quarantine in preview.

| Component | Responsibility |
| --- | --- |
| Import and preview | Parse source, apply explicit one-to-one header mapping, preview errors and units, then prepare one atomic write |
| Replay | Validate normalized candidate assertions, derive stable identities, group duplicates, and construct conflicts deterministically |
| Workspace storage | Persist source files, mapping manifests, occurrences and append-only events in versioned IndexedDB stores |
| Review | Explain each issue, display source lines and candidate values, validate corrections and reproject decisions |
| Handoff | Export an evidence-oriented manifest and queue, plus a compatible export through an independently implemented adapter once its contract is verified |

## Identity and normalization

Use the tuple [panel identifier, observation date] for the synthetic fixture, which contains only one thickness measurement context. Confirm the fields that actually identify one reading against the approved ballast mapping. A broader contract may distinguish by explicit inspection context, panel, observation date, location and measurement type. Multiple observations at the same position need a documented distinguishing field when an approved source supplies one. Keep identifiers as strings, including leading zeroes. Trim and apply Unicode NFC by default. Use case folding only for a field whose schema establishes that casing is immaterial. Encode tuple fields as a canonical array and include the identity schema version before hashing. Keep inspection context absent when no source or explicitly supplied batch context establishes it.

Read unit declarations from the configured mapping or explicit row values and report contradictions. Serialize normalized quantities deterministically with fixed decimal representation at documented precision. Millimetres are the demonstration base unit. Preserve the raw decimal string and original unit. A missing unit, malformed decimal, unsupported unit, or missing identity component creates a reviewable quarantined row. A value never contributes to its own identity.

## Evidence, replay and corrections

- A source file is addressed by a SHA-256 digest of original bytes. A frozen import manifest records file digest, canonical mapping and version, parser/identity schema versions, and display name. Content and mapping together identify an import.
- An occurrence is keyed by import identity plus row ordinal. Store physical start line alongside the ordinal for navigation. Distinct rows of identical evidence add provenance to the same candidate without duplicating the candidate.
- Each group has a set of normalized candidates. A group with two or more values and no valid decision is open. Stable sort identifiers, normalized values, and queue items before comparisons or export. Keep physical source positions and session metadata in evidence outputs and omit them from the semantic permutation assertion.
- Record each accepted review action in a transaction under an expected projection revision. The event includes event ID, target, candidate-set fingerprint, decision or validated correction, prior displayed state, actor label, timestamp, reason, and a referenced row. Recompute after each commit. A superseding event identifies the prior event. A changed candidate set needs fresh review.
- Keep quarantine entries linked to their exact import and source row so a reviewer can distinguish malformed rows even when identity is unknown. Preserve audit events and sources for accepted corrections and reported errors.

## Four-row synthetic test case

The replay kit's synthetic reference data is in fixtures/readings.json and fixtures/correction.json. Use those row IDs and values to derive the CSV acceptance fixture, carrying source IDs as evidence.

| Source row | Panel | Date | Thickness |
| --- | --- | --- | --- |
| sheet-01:A | P-17 | 2026-03-01 | 7.6 mm |
| sheet-01:B | P-17 | 2026-03-08 | 7.4 mm |
| sheet-01:C | P-17 | 2026-03-15 | 7.2 mm |
| sheet-01:D | P-17 | 2026-03-15 | 6.8 mm |

For each of the 24 orders, expect three normalized identities, four candidate values across those identities, and one open conflict for March 15 before applying the amendment. With the source-backed synthetic amendment identifying row D as the correction for C, expect a 6.8 mm current reading after replay in all 24 orders. The evidence for both candidates and the correction event remain visible. Each permutation starts with an empty workspace. Add focused fixtures for equivalent values expressed in supported units, exact reimport, quarantined rows, supersession, newly conflicting evidence, and field handoff.

## Real ballast and compatible export

Use the licensed, attributed published subset in data/pudar-wbt-s6.csv for public demonstrations. Keep private field records local. Document its origin, field semantics, mapping decisions, and the exact version used. If the approved source is a workbook, retain it intact and record the authorized sheet-to-CSV extraction before mapping. When the sample lacks an identity field or unit, leave those rows in review or use explicitly supplied, source-backed batch context. Public summaries may contain approved aggregate counts and redacted screenshots.

The FlawCheck adapter maps the replay projection to a separately verified receiving format. Obtain a permitted schema or representative export, document field order, units, precision, nullability and identifier conventions, and validate newly written adapter output against that contract. Keep the integration boundary at the artifact format. A direct compatibility claim requires an actual receiving import or an executed contract test with its scope recorded.

## Verification and field handoff

Use a schema-versioned JSON manifest with source fingerprint references, project metadata, candidates, review queue and correction history. Include a readable CSV issue list with source line and requested field action. Define spreadsheet-safe presentation for text fields and keep original source values in the JSON evidence. Validate exports by parsing them in tests and asserting source references, unresolved items and applied decisions. Browser tests should also assert accessible validation and durable reload state.

## Evidence Desk expansion (planning revision 2026-12-01)
The original architecture remains the foundation. The shipped starter is ES modules/HTML; TypeScript/React/IndexedDB are the planned application evolution, not already-installed capabilities. Use docs/DESIGN-CONTRACT.md for screen and motion contracts and docs/AGENT-ORCHESTRATION.md for delivery ownership.

Phase 00 (2026-12-02) refines identity, comparison categories, staleness, readiness wording and failure handling with acceptance examples in .planning/phases/00-product-and-interaction-contract/00-LIFECYCLE-CONTRACT.md. Where that file is more specific, it governs. Where it conflicts with requirements.md, requirements.md wins and the conflict is a defect to report.

### Domain boundaries
- Case: stable local case ID and revision; explicit asset/context and optional expected-point scope with provenance.
- Source/import: original bytes and digest; versioned mapping/parser/identity contract.
- Projection: deterministic candidate sets and issues from sources/events. Precise normalization must not round distinct measurements into one candidate; document accepted decimal precision and conversion semantics with tests.
- RevisionComparison: baseline/current import references, mapping versions, confirmed scope and added/changed/absent/unmappable classifications. Missing rows never mutate original evidence.
- FieldRequest/FieldReturn: stable packet IDs, base revision, target identity, requested evidence, response evidence and reviewer disposition. Arrival and acceptance are separate events.
- Handoff: immutable output revision, selected rows, explicit exclusions and manifest digest; new relevant evidence marks that output stale.
- ExpectedScope: explicit approved point inventory, optional; absence means unknown coverage, not 100% completion.

Use one case repository and pure projections across desktop and field views. Keep React, browser storage and future FlawCheck adapter outside domain rules. Components use shared selection state so panes cannot disagree about which point is under review.

### Comparison and temporal semantics
Do not equate source row order with chronology. Treat observation date, import time and review-event time as different fields. Do not manufacture times within a date or identify inspection campaigns from gaps alone. A new measurement on a different date is not automatically a correction of an earlier one. Require explicit correction/supersession evidence.

Semantic diff compares aligned identities and normalized candidate sets; source diff shows literal/raw-cell changes. Mapping reinterpretations are their own comparison category. Keep aggregate counts tied to their scope and explain rows that cannot be compared.

### Field packets and recovery
Start with bounded, schema-validated JSON requests/returns and a printable request. No backend delivery or authenticated identity is implied. Duplicate detection binds packet ID and content digest; a reused ID with different content becomes an explicit conflict. A request records a **dependency snapshot** (candidate-set fingerprints at its point, cited imports with their source digest and a `mappingSliceDigest` over the cited rows, and the decisions on the cited observations by `eventId`, the identity-change items involving the point; stored in the `RequestExportRequested` event payload). A return is stale only when a recomputed snapshot differs (candidate-set values, cited mapping slice, cited decisions or the identity-change items involving its point), and the review shows which dependency changed (R7.4 as amended). Unrelated case events never make a return stale.

Portable cases include original bytes, not only fingerprints, so a clean browser can reconstruct evidence. Initially avoid archive extraction and attachments; use bounded encoding and schema validation. A proposed 20 MiB case-bundle limit and 5 MiB/10,000-row intake limit must be measured before release. Reject oversized, unsupported or dangling-reference bundles before writes. Treat imported strings as untrusted text; never execute them. Validate spreadsheet-safe text exports independently.

Implement storage schema migrations with recovery copies and failure checks. Multi-tab writes use expected revision checks in transactions. Browser storage can be evicted; explicit portable export/restore is the recovery path, not a claim that IndexedDB is a backup.

### Offline and deployment stages
Persistence is required before field pilots. Offline after browser closure requires packaged app assets, cache versioning and tested upgrade/recovery behavior; do not describe it as implemented until verified. Static hosting remains possible while the app handles local cases. Identity, remote synchronization and team access need a later architecture decision and cannot be simulated by person-entered names.

### Architectural fit with FlawCheck
The future adapter consumes an eligible domain projection and produces a versioned receiving file plus evidence sidecar. Keep stable case/source/row references independent of React and storage. The host owns engineering computation and acceptance; Evidence Desk owns source provenance and data-review state. A later workspace integration can replace storage/navigation adapters without rewriting identity or event semantics.

### Adversarial examples for the expanded plan
Same grid across two tanks; same raw source under two mappings; baseline missing from a smaller incoming scope; equivalent units versus genuinely distinct values; imported return targets a different case; duplicate packet with changed content; accepted decision followed by new evidence; two tabs race; failed atomic write; corrupted manifest; stale downloaded handoff; future schema bundle; HTML/script-like text; spreadsheet formulas; source identifiers exceeding receiver limits.

All are future acceptance obligations. The current two starter tests do not cover them.
