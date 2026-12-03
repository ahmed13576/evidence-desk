# Phase 01 learnings
Extracted 2026-12-03 from the Phase 01 artifacts. Each item names where the evidence is.

## What worked
- Plan checking before execution caught real gaps: the re-map rule was undefined, two-tab coverage was missing, and one plan was too large for a single check (01-01-PLAN-CHECK.md). Splitting plan 01-01 into three checked tasks gave early failure points.
- Mutation checks (remove the fix, see the test fail) made new tests trustworthy: the event-order test, the unit-contradiction test, the quarantine sort, the context guard.
- Reading the screenshots found defects the passing tests did not: hidden columns twice, and the conflict with no marker beside the values.
- A finish gate that refuses to run on a dirty tree stopped a stale-evidence claim at least twice.

## What to do differently
- Do not accept "N of N passed" from an executor. The orchestrator re-ran everything three times and found an intermittent failure (F1). Ask executors to run suites repeatedly, and re-run them before believing the result.
- Do not rely on an overflow assertion scoped to some regions. The F8 defect sat on a region the assertion never visited. Test by user task and screen, not by component list.
- Old tests can encode a defect. The B1 fix broke a test that expected Save to stay ready after the asset context changed. When a repair changes behavior, read the tests it breaks.
- Reviewers found real bugs in code the executors had just tested: both the closing-quote hole and the trailing quoted-empty row. Hand-written scanners need end-of-file and line-ending cases written down before the first review, not after.
- Random UUID keys give random read order. Any list the product treats as ordered needs its own sequence field.

## Platform facts
- The downloaded Playwright headless shell runs in this sandbox; the preinstalled Chrome for Testing crashes at launch.
- `node --test` runs TypeScript with erasable syntax directly on Node 24; the unit suite needs no extra runner.
- GSD's `state advance-plan`, `state update-progress` and `requirements mark-complete` do not fit this repository's STATE and REQUIREMENTS formats. The orchestrator edits those files by hand; the native `verify phase-completeness` works.
- The session model changed from Claude Opus 5.5 to Sonnet 5.5 partway through; the launcher reported the model of each dispatched step, and no agent could confirm its own.
