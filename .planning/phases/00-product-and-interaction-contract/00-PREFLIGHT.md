# Phase 00 cloud readiness preflight — observed results
**First-pass record (historical).** Run 2026-12-02 before Codex's patch ce7561e was merged. Its "GSD runtime blocked" findings are true for that revision only. The current state, the Linux Node 24 rerun and the corrected facts are in 00-VERIFICATION.md. Tested revision for this first pass: `79e42716da5a23c5e355fd75c03e64166f70e1c0` (application files unchanged on `kiro/phase-00-planning`). Environment: Kiro Web cloud sandbox (Linux, bash under bubblewrap).
Every row below was executed in this session. Nothing is inferred from file presence.

## Capability and version inventory
| Item | Observed | Notes |
|---|---|---|
| Repository / branch | ahmed13576/evidence-desk; baseline `main` @ 79e4271; session branch `kiro/phase-00-planning` | Single commit on main: "Prepare Evidence Desk starter and portable Kiro cloud workspace" |
| Default Node | v22.23.4 | Below README/CLOUD-START "Node 24 or newer" |
| Node 24 | v24.22.1 at /root/.nvm/versions/node/v24.22.1 (not default on PATH) | All Node 24 claims below use this binary explicitly |
| Other Node | v18.20.8, v20.20.2 | Unused |
| GSD runtime | `node gsd-core/bin/gsd-tools.cjs runtime-identity` → `{"packageName":"@opengsd/gsd-core","version":"1.19.0"}` exit 0 (Node 22 and 24) | gsd-core/VERSION = 1.19.0, gsd-core/.gsd-runtime = `kiro` |
| Kiro project config | 72 GSD skill adapters + diagram-design = 73 dirs under .kiro/skills; 35 agents under .kiro/agents; 2 hooks | Counts match CLOUD-START |
| Kiro model | Session reports "Auto (model selected dynamically on the server)"; no fixed model ID observable | No model ID is claimed for any review |
| Browser | Playwright MCP power (headless Chromium) — worked | No chromium/google-chrome/playwright binary on PATH; Chrome DevTools MCP not tested |
| Context7 MCP | `resolve-library-id` for Playwright returned /microsoft/playwright (High reputation) | Available for Phase 01 version-pinned research |
| kiro / kiro-cli executables | Not on PATH | No headless CLI claim |
| Workflow agents | gsd-plan-checker and other GSD agents listed in Kiro Web catalog | gsd-plan-checker ran once (workflow wf_21c91a01271f2a4b) and wrote .agents/tasks/phase-00-plan-check.md; dispositions in 00-REVIEW.md |

## Commands and results
| Check | Command | Result |
|---|---|---|
| Starter tests, Node 22 | `npm test` | 2 tests, 2 pass, 0 fail, exit 0 |
| Starter tests, Node 24 | `/root/.nvm/versions/node/v24.22.1/bin/node --test` | 2 tests, 2 pass, 0 fail, exit 0 |
| Server, Node 24 | `node src/server.mjs` then curl | `/`, `/register.html`, `/data/pudar-wbt-s6.csv`, `/src/register.mjs` → 200; `/package.json`, `/.git/config`, `/../package.json` → 404 (allow-list holds) |
| Roadmap analysis | `gsd-tools.cjs query roadmap.analyze` | 7 phases discovered (1–7), next_phase "1", checkbox_conflict [] — **Phase 00 not discovered** |
| Phase lookup | `query roadmap.get-phase 00` / `0` | `found: false` |
| Phase dir | `query find-phase 00` | found `.planning/phases/00-product-and-interaction-contract` |
| Native init | `query init.plan-phase 1` | **Error:** `Runtime "kiro" is not registered in the capability registry.` |
| Health | `query validate.health` | `degraded`: PROJECT.md missing "## What This Is"/"## Core Value"; config.json not found; DECISIONS.md non-canonical |

## Browser click-through (Playwright MCP, server on Node 22.23.4)
| Step | Expected | Observed |
|---|---|---|
| Open replay at 1440×900 | 24 import orders; conflict visible | 24 options; summary "Last-entry selection gives 6.8 mm in 12 orders, 7.2 mm in 12 orders"; With amendment "Awaiting source amendment" |
| Select order 2 (A→B→D→C) | Last entry changes | Last entry wins = 7.2 mm |
| Load documented correction | 6.8 mm, both sources kept | "Amendment 01 identifies sheet-01:D as the correction for sheet-01:C."; With amendment = 6.8 mm |
| Cycle all 24 orders after amendment | Single corrected value | Distinct values: ["6.8 mm"] |
| Download replay JSON | File with digests | panel-p17-replay.json, 7,386 bytes; keys format, sourceSha256, rows, selectedOrder, amendment, amendmentSha256, runs |
| Open Point register | 420/40 | Status "420 published readings across 40 grid locations…"; 40 grid options; default B2 with 18 rows |
| Select grid A5 | Chronological history | 10 rows, 2016-07-01 → 2025-03-04, dates non-decreasing: true |
| Type question, download handoff | JSON with 10 measurements | WBT-S6-A5-field-question.json, keys format, source, subsetSha256, tank, point, question, measurements(10); message "Download requested for WBT-S6 / A5." |
| 320 px width | No page-level horizontal overflow | scrollWidth 320 on register and replay |
| Console | No errors | 0 errors/warnings/pageerrors |

Evidence (this folder): `evidence/p00-01-replay-initial-1440.png`, `p00-02-replay-order2-1440.png`, `p00-03-replay-corrected-1440.png`, `p00-04-register-initial-1440.png`, `p00-05-register-question-1440.png`, `p00-06-register-320.png`, `p00-07-replay-320.png`, `replay-download.json`, `point-handoff-download.json`. The point handoff contains only the owner-typed test question and public CC BY data.

**Re-run on Node 24.22.1 (review F17):** server started with `/root/.nvm/versions/node/v24.22.1/bin/node src/server.mjs`. Order 2 last-entry = 7.2 mm. After the amendment, all 24 orders gave the single value 6.8 mm. Register: 420/40 status and 40 grid options. A5 = 10 rows. Handoff download WBT-S6-A5-field-question.json with "Download requested for WBT-S6 / A5.". 0 console errors. Evidence: `evidence/p00n24-replay-corrected-1440.png`, `evidence/p00n24-register-a5-1440.png`. The 320 px checks were run on the Node 22 server only. The server code is Node-version-independent static serving, but that was not re-run.

Observation: the import-order select renders "→" as missing-glyph boxes in the headless Chromium screenshot (p00-03). The DOM option text contains U+2192, so the cause is the font set in this sandbox, not app text. Future visual evidence must name the rendering environment.

## Skill/agent runtime reference check
- 151 distinct `@gsd-core/...` references across .kiro/skills and .kiro/agents. All resolve relative to the repository root. A first pass reported 4 missing, but those matches had captured a trailing period from prose. The files exist.
- The runtime shim embedded in skills/agents resolves `${git rev-parse --show-toplevel}/gsd-core/bin/gsd-tools.cjs` first, which is the vendored runtime. Fallback home list includes `${CLAUDE_CONFIG_DIR:-.kiro}` and `$KIRO_HOME`. No Windows paths in adapters.
- Agent frontmatter resources include `skill://~/.kiro/skills/**/SKILL.md` (personal skills). Personal upload completeness was not verified.

## Sandbox limitations found
- Each shell call runs in its own PID namespace. Background processes do not survive the call. Browser checks need the server in a parallel foreground call with `timeout`.
- `/projects` outside the workspace is read-only. Scratch work went to `/projects/sandbox/.scratch-gsd` (outside the repo).
- Not tested: native Windows file dialogs, native print, real 200% browser zoom, screen reader, touch.

## Readiness verdict
Starter: **ready** (tests, server and both browser flows pass). Native GSD: **blocked for `init.*` workflows** by the unregistered `kiro` runtime id; roadmap parsing works. Phase 00 is not natively discoverable by design (see 00-LIFECYCLE-CONTRACT §GSD reconciliation).
