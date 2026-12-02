# FlawCheck integration decision

Base reviewed: Nebuis local master 90ea3732bcd4c5e03b5c9dec938e38f3a6e8b208. Integration owner: future FlawCheck maintainer. Proposed first connection is a user-directed CSV import plus a versioned sidecar kept with the review. No production source or credential was copied from FlawCheck. Its parser, guard and evaluation remain on the receiving side.

| Replay concept | FlawCheck v1 import | Compatibility obligation |
|---|---|---|
| Observation ID | Reading_ID | Unique across the uploaded file, maximum 200 characters. Never substitute an ordinal as a long-lived ID. |
| Component and point | Tank + Grid_Position | One component and explicit grid for a multi-reading point. Preserve case and spelling; flag identities that collide in the receiver’s group key or labels, including delimiter collisions. Receiver point label limited to 100 characters. |
| Observation time | Measurement_Date | Use an explicit ISO calendar date. Do not convert undated/multiple same-day records into invented survey dates. |
| Actual thickness | Measured_Thickness_mm | Convert once from confirmed mm, in or mils. Keep original value and units in the case evidence. Never map Original_Scantling_mm or previous thickness as today's measured value. |
| Review state and source | JSON sidecar, separate from CSV | Carry dataset digest, source ordinals and reading IDs, mapping revision, exclusions, open issues and correction references. FlawCheck currently does not consume this evidence. |
| Assessment parameters | Enter in FlawCheck after import | Material, pressure, dimensions, code applicability and authorized interpretation belong to its existing workflow. |

Keep the conversion function independent of browser state, persistence and React. Proposed interface: prepareFlawCheckExport(caseRevision, selectedPointIds) returns either blocking issues with row references, or canonical UTF-8 CSV bytes plus a sidecar containing the CSV digest. Version the format and adapter independently. Default to blocking unresolved cases within the selection; supply an issue handoff in that state. Encode and validate identifiers safely; avoid spreadsheet formulas without silently modifying IDs. Preserve links to older revision exports after a correction.

## Acceptance before claiming compatibility

1. Use a synthetic three-date input, repeated grid labels across different components, a leading-zero ID and mixed unit fixtures. Verify expected rows, exact identities and canonical values in the receiving UI. Distinguish a chronological tie from a duplicate source upload.
2. Run the exports through the actual production FlawCheck Import and Review stages. Assert remapping, unknown history, same-day conflicts and duplicate rejection. Keep the frozen benchmark exception confined to FlawCheck's actual bundled demo.
3. Re-evaluate the existing synthetic control through the established engine. Compare calculated facts and canonical CSV against the same original input. Verify against the exact commit of each application. A Replay Lab digest identifies bytes; it never authenticates an inspector.
4. Only after a successful file-based pilot, consider embedding the same pure module in a FlawCheck stage. Introduce a shared package when both call sites exist. Record a compatibility table of format version, producer revision, receiver revision, fixture and result.

Reference source in the receiving repository: lib/ingest/session.ts (data types and lengths), map.ts (header aliases), identity.ts (point keys), ambiguity.ts (blocking conditions) and lib/ingest/group.ts (history grouping). This package includes a real CSV and a point-question JSON as integration examples. The case exporter contract described above is proposed.
