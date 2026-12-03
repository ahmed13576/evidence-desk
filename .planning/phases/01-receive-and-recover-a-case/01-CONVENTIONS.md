# Phase 01 conventions (referenced by plans 01-01, 01-02, 01-03)
- Node 24 explicitly: `export PATH=/root/.nvm/versions/node/v24.22.1/bin:$PATH` before every npm or node command. The PostFileSave hook sets the same PATH and logs `node=` in its output; keep that line in the evidence.
- Domain and storage: TypeScript with erasable syntax only (no `enum`, no parameter properties, no runtime namespaces) and explicit `.ts` import extensions, so `node --test` runs it directly. `tsconfig.json` sets `allowImportingTsExtensions`, `erasableSyntaxOnly`, `noEmit`, `strict`. UI: `.tsx`, built by Vite. If TypeScript 7 rejects a needed option, pin the last 5.x and record why in `evidence/commands.txt`.
- `npm test` stays `node --test` and keeps the 14 existing tests passing. Browser specs live in `e2e/`, outside `test/`. `npm run test:browser` builds, then runs Playwright with the downloaded headless shell (`npx playwright install chromium-headless-shell`).
- Files stay under about 300 lines; components under about 200 lines.
- Imported strings are text: no `dangerouslySetInnerHTML`, `eval`, `innerHTML` or inline `style={}` props. The e2e fixtures listen for `securitypolicyviolation` and fail on any event.
- No safety, compliance, readiness or FlawCheck claim in the UI. No control for a deferred feature (export, compare, decide, restore, request). UI copy contains no phase numbers.
- Wording deviations from LC §5/§6, recorded: save status reads "Saved on this device · rev N" (LC §5); the quota text omits "Export a case" because export does not exist yet.
- Evidence: screenshots and logs under `.planning/phases/01-receive-and-recover-a-case/evidence/`, named `p<plan>-<what>-<width>.png`. Every command, exit status and test count goes into `evidence/commands.txt`. Final-revision screenshots are regenerated in plan 01-03 with the commit SHA recorded.
- GSD state verbs `state advance-plan`, `state update-progress`, `requirements mark-complete` do not fit this repository (evidence/commands.txt, 2026-12-03). Executors do not call them and do not edit STATE.md, ROADMAP.md, REQUIREMENTS.md or tasks.md. The orchestrator owns those files.
- Commit per task (and once more per defect fix) on the current branch with plain `git commit` (no `--no-verify`, no amend, no push, no branch creation).
- Load the skills apple-design, frontend-ui-engineering and emil-design-eng with `load_resource` before writing UI code; follow docs/DESIGN-CONTRACT.md where they are silent: warm paper and ink, thin rules, one blue-green selection accent with a text label and row marker, editorial serif only for the case title, system sans for controls, tabular right-aligned numerals with units visible, inline status beside its cause, `:active` press feedback `scale(0.97)` on pointer only, hover styles only inside `@media (hover: hover) and (pointer: fine)`, no transition on keyboard or list navigation, reduced-motion rules, 44 px targets on narrow screens, identity cells wrap with `overflow-wrap:anywhere`, numbers stay unbroken.

## Canonical mapping (the object that is digested and versioned)
`{ mappingSchemaVersion, columns: { assetContext | null, pointLabel, measurementDate, value, unit | null, sourceRecordId | null }, enteredAssetContext | null, measurementType, sourceSystem | null, dateFormat, valueUnit (a fixed unit, or "column"), identitySchemaVersion }`. Its digest is SHA-256 of the JSON array form with fixed key order. Two imports are "the same interpretation" only when every field is equal. A different entered asset context, date format or unit is a different mapping.

## Decimal grammar
`^[+-]?(\d+(\.\d*)?|\.\d+)$` after trim, no exponent, no thousands separator, no comma decimal. A value of zero or below, or anything not matching, is quarantined as "not a valid thickness".

## Event envelope (LC §1)
`{ eventId (UUID), caseId, type, expectedRevision, resultingRevision, actorLabel (entered text, required at intake, shown as "entered label, not an authenticated identity"), timestamp (local, ISO), refs: [digests and ids] }`.
