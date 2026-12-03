---
phase: 01-receive-and-recover-a-case
plan: 02
status: complete
requirements: [R1, R2]
commits: 1
plan_head_before: 6b40a9d
plan_head_after: e75a607
---
# Phase 01 Plan 02: Bad, ambiguous and wrong-identity registers
Malformed, ambiguous and wrong-identity inputs are quarantined or blocked with a reason and physical line, never counted, and survive reload. Task 1 of 1, commit e75a607.

## Built
- Domain: unit-cell contradiction check, date ambiguity detection, duplicate column assignment and non-numeric value column errors, asset-context blocker wording, preview includes every quarantined row (cap 50), size check usable before reading.
- Storage: `loadCase` orders occurrences and quarantine by import revision then file position (index order is random; same lesson as F1).
- UI: `RegisterInput` (reading status, refusal beside the input), `QuarantineList` (links move focus to the row), marker shape plus text on quarantined rows, date-ambiguity note beside the date format, optional unit column to check against a fixed unit.
- Nine `fixtures/csv/SYNTHETIC-*.csv` files; `.gitattributes` marks them `-text` so CRLF and BOM survive Git.

## Results (Node v24.22.1)
- npm test: 81 pass, 0 fail, three consecutive runs (all exit 0). New: 22 tests (intake-quarantine 14, p17-invariant 2, limits 5, plus helper file).
- npm run typecheck: exit 0
- npm run test:browser: 9 passed, two consecutive runs (exit 0): 8 in intake-errors.spec.ts, 1 receive.spec.ts. axe 0 violations on the screens checked; no securitypolicyviolation, dialog or page error.
- P-17: 24 of 24 orders give 3 observationKeys, 1 pointKey, 4 candidates, 1 conflict on 2026-03-15 (table printed in test output). Starter test/replay.test.mjs unchanged and passing.
- Screenshots (headless viewport emulation, not native): evidence/p02-{p17-blocked,error-list,ambiguous-date,oversize,long-ids,p17-conflict-reloaded}-{1440,320}.png

## Files
Created: fixtures/csv/* (9), src/desk/QuarantineList.tsx, src/desk/RegisterInput.tsx (extra, keep components small), test/domain/fixtures.ts (shared helper), test/domain/{intake-quarantine,p17-invariant,limits}.test.ts, e2e/intake-errors.spec.ts. Modified: domain dates/intake/mapping/types/units, storage/repository.ts, desk CaseScreen/CasesScreen/Fields/IntakeScreen/MappingForm/PreviewTable/files/desk.css, test/node-shims.d.ts, .gitattributes.

## Deviations
- Not strictly red-first: domain edits were written before their tests; tests then ran green after two wrong test expectations were fixed. Mutation checks stand in: removing the unit-contradiction line, and removing the quarantine sort, each fail a test.
- [Rule 3] `.gitattributes` and `test/node-shims.d.ts` (Buffer shim) are outside the plan's file list; needed to keep CRLF/BOM fixtures and to typecheck the e2e.
- [Rule 1] Screenshot review found ragged rows shifted under the wrong preview headers; PreviewTable now aligns cells to headers.
- Count text now says "1 point" instead of "1 points".
- Asset-context blocker is shown without waiting for a touch (the file cannot be read without it); other mapping errors show after the control is used. Selects now mark themselves used on change.
- Loading text check uses a patched `File.arrayBuffer` delay (700 ms) in the browser; it proves the status text, not real disk-read time.

## Unverified / left for 01-03
F2 (320 px Source column clipped in the case table) unchanged, not made worse. Quota/partial-write recovery, two-tab conflict, 768/1024 screenshots, 200% zoom, native (non-emulated) checks, response time. Quarantine beyond 50 rows is saved but not listed in the preview. Lone-surrogate and column-unit/UTF-8 cases are in-memory tests only, as planned. No known stubs.

## Reproduce
export PATH=/root/.nvm/versions/node/v24.22.1/bin:$PATH; npm test; npm run typecheck; npm run test:browser -- e2e/intake-errors.spec.ts e2e/receive.spec.ts
