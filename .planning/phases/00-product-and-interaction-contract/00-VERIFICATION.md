# Phase 00 verification — observed results
Run 2026-12-02 in the Kiro Web cloud sandbox (Amazon Linux 2023, kernel 6.1.190, bash under bubblewrap). Node 24 means the explicit binary `/root/.nvm/versions/node/v24.22.1/bin/node` (v24.22.1). The PATH default is v22.23.4, and probes run by dispatched agents used it.
Tested code/test state: the Linux results in §1–§4 were produced at merge `290d1c8` plus the test-environment fix and three agent-frontmatter fixes (committed in `e2182cb`). The test file gained guards after that (committed in `25b10b4`) and was re-run: `node test/gsd-kiro-compatibility.cjs` and `node --test` passed, with mutation checks in `evidence/mutation-check.sh` and its recorded output `evidence/mutation-check.output.txt`. The final commit SHA is in the revision log at the top of STATE.md. Anything run only on Node 22 is labelled.
All of this verifies the **starter, tooling and planning documents**. It verifies no Evidence Desk feature (R1–R12 implementation acceptance belongs to Phases 01–06).

## 1. Compatibility patch ce7561e (Codex, merged without conflict)
| Check | Command / method | Observed |
|---|---|---|
| Diff inspected | `git show ce7561e` (8 files, +164) | No installer, no permission writer, no `orchestratorExec`, no trust-all-tools flag in the descriptor (`JSON.stringify` search: false/false) |
| Merge | `git merge --no-ff ce7561e` | Clean. `.planning/config.json` = `runtime kiro`, `resolve_model_ids omit`, `model_profile inherit`, `commit_docs true`. No existing keys to preserve (none existed on this branch) |
| Compat test as delivered, Linux Node 24 | `node test/gsd-kiro-compatibility.cjs` | **FAILED**: `missing_agents` listed all 35 roster agents. Cause: GSD only looks in the project `.kiro/agents` if `.kiro/gsd-file-manifest.json` exists, else in `~/.kiro/agents`. The Windows machine has the global dir; this sandbox has neither. |
| Confirmed cause | `GSD_AGENTS_DIR=$PWD/.kiro/agents node … init plan-phase 1` | `agents_installed: true`, `missing_agents: []` |
| Second Linux-only failure | `init plan-phase 0` | `phase_found: true`. Phase 0 is reserved only when no `phases/00-*` directory exists. This branch has one |
| Minimal test fix (test file only) | Fixture copy excludes `phases/00-*`; sets `GSD_AGENTS_DIR` to the fixture's agents | `node test/gsd-kiro-compatibility.cjs` → PASS, exit 0; three fresh-process repeats all 0 |
| Full `node --test` (Node 24) | all test files | 3 tests, 3 pass, 0 fail (2 starter + compat file) |
| Starter tests alone | `node --test test/replay.test.mjs` | 2 pass, 0 fail |
| Identity | `runtime-identity --raw` | `{"packageName":"@opengsd/gsd-core","version":"1.19.0"}` |
| Roadmap | `query roadmap.analyze` | phase_count 7 (numbers 1–7), next_phase "1", checkbox_conflict [], stderr 0 bytes |
| Init for phases 1–7 (read-only metadata) | fresh process each | exit 0, stderr 0 B, `agent_runtime: "kiro"`, researcher/planner/checker models `""`, no `opus/sonnet/haiku/claude-` string |
| plan/verify/execute init | `init plan-phase\|verify-work\|execute-phase 1` | all exit 0, empty model fields, no Claude IDs. No files written (`git status` identical before/after) |
| Unknown-runtime guard | `GSD_RUNTIME=evidence-unknown-runtime … init plan-phase 1` | Still refuses: "Runtime … is not registered in the capability registry" |
| `resolve-model` | planner, plan-checker, code-reviewer, verifier | `model ""`, `profile inherit`, `tier inherit` (efforts xhigh/low/high/high) |
| Default init without override | `init plan-phase 1` | `agents_installed: false`, `agents_dir /root/.kiro/agents`. Harmless to the workflow (plan-phase.md does not branch on the field, grep) but `validate.health` reports W010 |
| Registry validator | `scripts/validate-registry.cjs` | Not applicable: it checks `docs/registries/*.json`, which the repo does not contain. **No schema check of the Kiro descriptor exists** |
| Skill shim | extracted from `gsd-core/workflows/plan-phase.md:77`, run in fresh shells | Repo root and `docs/` subdir: `GSD_IDENTITY_STATUS=ok`, runs identity and roadmap. From `/tmp`: clean error, as expected |
| `@gsd-core/…` references | 148 distinct, trailing punctuation stripped | 0 missing |
| Windows/local-home paths | grep `.kiro/skills`, agents, workflows | None. One prose hit in `ingest-docs.md` is a false positive |
| Invocation-map skills | 13 skills named in KIRO-RUNBOOK | All exist; their workflow references resolve; `/gsd-autonomous` documents `--from N` and `--to N` |
| `validate.health` | after PROJECT.md reconciliation | degraded, 0 errors; W010 (environment) and W019 (DECISIONS.md not canonical, accepted) |
| `verify plan-structure` on 00-01-PLAN.md | | `valid: true`, 0 errors; warning "No <task> elements" (the plan uses a table, see review) |

## 2. Agent files and dispatch
| Check | Observed |
|---|---|
| YAML parse of `.kiro/agents/*.md` (Ruby `YAML.safe_load`) | **3 of 35 invalid** (`gsd-verifier`, `gsd-code-reviewer`, `gsd-code-fixer`): unquoted `@mcp` inside a flow list. 73 skills parse |
| Dispatch before fix | `run_workflow agent://gsd-verifier` → "custom agent 'gsd-verifier' which is not registered". The registry listed 32 GSD agents, missing exactly those three |
| Fix | `"@mcp"` quoted, matching the other 32 files. 35 of 35 parse. Three one-line edits |
| Dispatch after fix | Still "not registered": **this session's registry is fixed at start**. Not verified as working. A new session is required |
| Personal config copy | `/projects/.kiro/cloud-cache/.../agents/` has the same 3 invalid files. That path is read-only here and I did not touch it. **The owner must correct the personal bundle upload** |
| Dispatch probe, `gsd-planner` (workflow wf_0dd190dbf5233cbf) | Dispatched. Model reported by the launcher: `claude-sonnet-5.5`, effort high. All read-only commands ran; its own report states PATH Node is v22.23.4, `init` shows `agents_installed=false` and empty model fields, and references resolve. RESULT: PASS |
| Dispatch probe, `gsd-plan-checker` (wf_81f42fa3c2f6fb1c) | Dispatched, `claude-sonnet-5.5`. Reported `roadmap.analyze` 7 phases, `find-phase 00` found, `plan_count 1`, `plan-structure valid:true`, health W001×2/W010/W019 (W001 since fixed). Model "not observable" in its own context. RESULT: NEEDS_CHANGES, because its packet required Node 24 and PATH had 22 |
| Not tested | Planning/verify/review **hand-off in a real `/gsd-plan-phase` run**. That run would plan Phase 1, which is not authorized. `init` success is not evidence of stable orchestration |
| Not tested | `gsd-verifier`, `gsd-code-reviewer`, `gsd-code-fixer` dispatch (registry), `kiro-cli`/headless (not on PATH), child-vs-parent permission matching |

## 3. Hook (`.kiro/hooks/replay-tests-after-edit.json`, PostFileSave, regex over src/test/tests JS)
| Test | Observed |
|---|---|
| Save of `test/gsd-kiro-compatibility.cjs` at 13:46:46.228 | New npm log at 13:46:46.407: `title npm test`, `argv "test"`, cwd `/projects/sandbox`, `exit -2` |
| Controlled probe: add a comment, save | Save 14:06:01.034 → log 14:06:01.107 (+73 ms) |
| Revert the probe | Log at 14:06:12.026; file hash identical to before (`5aadb00d76d08491…`) |
| Non-matching writes (3 agent `.md`, DESIGN-CONTRACT.md, a new `.md`) | No npm log created |
| Result | **The hook fires, only on matching files.** Its action fails: it runs `npm test` from the workspace root `/projects/sandbox` (no package.json; the repo is in `evidence-desk/`), error ENOENT. So no tests run from the hook in this layout. I did not change the hook or any config. Hook output is not shown to the model; the evidence is the npm log |

## 4. Starter browser checks on Node 24 (Playwright MCP, headless Chromium; server `node src/server.mjs` on v24.22.1)
Evidence: `evidence/n24-*.png` (12 files) plus `evidence/p00n24-*.png`.
| Check | Observed |
|---|---|
| Overflow at 320, 640, 768, 1024, 1440 px, replay and register | `scrollWidth == innerWidth` in all 10 cases; no table beyond viewport |
| Console | 0 errors/warnings/pageerrors |
| Replay tab order | link "Point register" → "Load documented correction" → import-order select → 3 result links → "Download replay JSON". Every stop shows `outline solid 3px` |
| Replay keyboard | ArrowDown on the select changed "Last entry wins" 6.8 → 7.2 mm. Enter on the correction button applied it (6.8 mm) |
| Register keyboard | Tab order: Replay link → attribution link → CC BY link → grid select → Source CSV → question textarea → button. ArrowDown on grid → B3, 13 readings. Typed a question by keyboard; Tab to the button; Enter downloaded `WBT-S6-B3-field-question.json`, message "Download requested for WBT-S6 / B3." |
| Question persistence | Per point: text typed at B2 returned when going back to B2 and was empty at A5 (matches the README) |
| Reduced motion | `emulateMedia({reducedMotion:'reduce'})` matches true; `document.getAnimations().length` = 0. The starter has no motion and no `prefers-reduced-*` rule (CSS grep: 0) |
| `prefers-reduced-transparency` | Chromium here parses the query (media string returned). MDN lists it Limited availability / Experimental, so no product rule may depend on it |
| Glyph | Option text contains U+2192 (DOM). Canvas width of "→" equals width of the missing-glyph code point U+FFFF: **missing glyph confirmed**. Only one font family is installed (Noto Sans). Not a defect proven on user machines |
| Contrast (computed, WCAG 2.x) | body 12.32:1, link 7.05:1 (7.69 on card), button 10.05:1, focus outline 6.20:1, highlight 10.43:1. Disabled button 3.55:1 (disabled controls exempt) and decorative divider 2.67:1 are measurements, not claimed failures |
| 200% zoom | A 640 px viewport approximates 200% of a 1280 px window. It is **not** real browser zoom. Not claimed |

### Starter findings (Before | After | Why). The starter is unchanged; these set targets for the new desk
| Before | After | Why |
|---|---|---|
| Enter on "Load documented correction" disables the focused button; `document.activeElement` becomes `BODY`; next Tab restarts at the top | Keep focus on the control or move it to the status line it updates | Keyboard users lose their place (R9.1 focus rule) |
| `→` in the import-order list renders as an empty box where the font lacks it | Do not rely on one glyph in functional text; verify on target browsers | Missing glyph hides the order |
| Buttons have no `:active` rule (CSS grep 0) | `scale(0.97)`, 100–160 ms, on press | Response on pointer-down (Apple, Emil) |
| "Applied" state shown only by disabling the button and the status sentence | Keep text status; never rely on the disabled look | Contrast 3.55:1 on the disabled style |

## 5. Not tested (stated, not passed)
Native Windows (file dialogs, print), real browser 200% zoom, screen reader, touch, physical device, Chrome DevTools MCP, headless `kiro-cli`, Windows Node 24.14.1 results (Codex's, not reproduced here), exact model for the first review run, personal-skill upload completeness, Figma/Miro (not attempted, no repair attempted), Clean-clone run.
