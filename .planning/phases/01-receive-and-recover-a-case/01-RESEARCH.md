# Phase 01 research: tooling and platform facts
Date 2026-12-03. Sources: Context7 (`/vitejs/vite`, `/nodejs/node`, `/microsoft/playwright`), npm registry versions read on 2026-12-03, and sandbox probes. Decisions here are tooling only (D32); product rules come from 01-CONTEXT.md.

## Chosen tooling (only what Phase 01 needs)
| Need | Choice | Version read | Basis |
|---|---|---|---|
| UI | React, react-dom | 19.3.1 | D32; create-vite React TS template |
| Bundler for the browser app | Vite with `@vitejs/plugin-react` | 8.4.1, 6.3.1 | Context7 Vite docs: React TS template config, `build.rolldownOptions.input` for HTML entries. Engines `^20.19.0 || >=22.12.0` |
| Types | TypeScript (`tsc --noEmit` type check), `@types/react`, `@types/react-dom` | 7.0.2, 19.3.3, 19.3.0 | Template pairing |
| Unit and integration tests | Node 24 built-in `node --test` on `.ts` files | Node 24.22.1 | Context7 Node docs: type stripping is on by default in v24; `.ts` test files match the default pattern; only erasable syntax (no `enum`, no parameter properties, no namespaces with code); explicit `.ts` import extensions; tsconfig is ignored at run time |
| IndexedDB under Node tests | `fake-indexeddb` | 6.2.8 | Lets storage transactions run in `node --test` |
| Browser verification | `@playwright/test` behind `npm run test:browser` | 1.65.2 | steering tech.md; Context7: `webServer`, `setInputFiles` for file inputs, `filechooser` event for a button-opened chooser |
| Automated accessibility supplement | `@axe-core/playwright` | 4.14.1 | DESIGN-CONTRACT finish gate: automated checks supplement manual checks |
No CSV library: design.md allows "a tested scanner" for physical start lines; a small RFC 4180 scanner with its own tests keeps start-line tracking exact. No state library, router, CSS framework or IndexedDB wrapper.

## Sandbox facts that shape verification
- Node 24.22.1 must be selected explicitly (`/root/.nvm/versions/node/v24.22.1/bin`); the default is 22.23.4.
- Playwright 1.65.2 launches its downloaded headless shell (159.0.8154.6, revision 1255) after `npx playwright install chromium-headless-shell`. A preinstalled Chrome for Testing 151 under `/inner_container/opt/playwright/chromium-1232/` crashes at launch (crashpad `--database is required`); its headless shell runs. Probe: `/projects/sandbox/.scratch-pw-2026-12-03/`.
- `/tmp` is not reliable between shell calls in this sandbox; scratch files go under `/projects/sandbox/.scratch-*`.
- Native file dialogs cannot be shown; `setInputFiles` and the `filechooser` event exercise the real `<input type=file>` change path, which is the browser-level check available here.
- `node --test` with no arguments matches `test/**/*`. Browser specs therefore live outside `test/` (in `e2e/`) so the unit suite does not try to run them.

## Serving
The starter server (`src/server.mjs`) serves an explicit route list on 127.0.0.1:4173 and must keep doing so. The built app (`dist/`) is added through an explicit allow list built from the files Vite emitted, with content types by extension and no path joining from the request URL.

## Risks
- TypeScript 7 is new; if `tsc` rejects a needed option, pin the last 5.x and record why.
- fake-indexeddb models transactions but not real quota; quota and partial-write behavior must be proven in the real browser through an injected fault that aborts a real IndexedDB transaction after some writes.
