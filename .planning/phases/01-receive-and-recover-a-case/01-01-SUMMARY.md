---
phase: 01-receive-and-recover-a-case
plan: 01
status: complete
requirements: [R1, R2, R5, R8]
commits: 3
plan_head_before: 3a0ef8eb8fce4b6aaee6bf69bc6a41d53515a474
plan_head_after: 2d64dd6a8ea685259b16bc5fc41913d300f68959
actuals: {tasks: 3, commits: 3}
---
# Phase 01 Plan 01: Receive WBT-S6, save, reload, reopen
Toolchain (Vite 8.4.1, React 19.3.1, TypeScript 7.0.2, Playwright 1.65.2), a pure domain core, an atomic IndexedDB repository and Cases/Intake/Case screens. The published sample goes through the real file input, is saved with a strict transaction, and reopens after reload with 420 observations at 40 points, A5 with 10, and the CC BY 4.0 attribution.

## Commits
| Task | SHA |
|---|---|
| 1 domain, server | 0f4f7ec |
| 2 storage | 3f3f361 |
| 3 UI and e2e | 2d64dd6 |

## Results (Node v24.22.1)
- npm test: 58 pass, 0 fail (14 starter + 44 new)
- npm run typecheck: exit 0
- npm run test:browser -- e2e/receive.spec.ts: 1 passed; axe 0 violations on intake and case screens; no CSP violation; no console error
- Screenshots: evidence/p01-reopened-1440.png, p01-reopened-320.png (headless viewport emulation, not native)
- npm audit: 0 vulnerabilities

## Files created
src/domain/{types,csv,dates,units,keys,mapping,intake,projection}.ts, src/storage/{schema,repository}.ts, src/desk/{main,App,CasesScreen,IntakeScreen,CaseScreen,MappingForm,PreviewTable,PointList,ObservationTable,Fields}.tsx, src/desk/{types,files,env.d}.ts, desk.css, desk.html, vite.config.ts, playwright.config.ts, tsconfig.json, test/domain/*, test/storage/repository.test.ts, test/server.test.mjs, test/node-shims.d.ts, e2e/receive.spec.ts. Modified: package.json, package-lock.json, .gitignore, src/server.mjs.

## Deviations
- [Rule 3] vite.config.ts, playwright.config.ts, desk.html were created in Task 3, not Task 1: they need the UI entry to build (accepted as I-3 in the plan recheck).
- [Rule 3] No @types/node (not an allowed dependency): test/node-shims.d.ts declares the few Node built-ins the tests use.
- Extra UI files beyond the plan list (MappingForm, PreviewTable, PointList, ObservationTable, Fields, types, files) to keep components under 200 lines.
- server.test.mjs was written together with the server change, not shown red first.
- One revision per commit: SourceReceived and ImportConfirmed share expectedRevision N and resultingRevision N+1.
- Event timestamps are UTC ISO, not local offset.
- Source system is required when a record ID column is chosen; case name defaults to the file stem.

## Unverified / left for 01-02 and 01-03
Oversized-file UI wording (limits are enforced in the domain), malformed CSV list, identical-reimport handling, quota/partial-write in a real browser, two-tab conflict UX, keyboard-only intake pass, 768/1024 screenshots, 200% zoom, response-time measurement. The status glyphs (check, cross) did not render in the headless font; text and the bar carry the status. No known stubs.

## Reproduce
export PATH=/root/.nvm/versions/node/v24.22.1/bin:$PATH; npm test; npm run typecheck; npm run test:browser -- e2e/receive.spec.ts

## Self-Check: PASSED
Commits 0f4f7ec, 3f3f361, 2d64dd6 exist; listed files present.
