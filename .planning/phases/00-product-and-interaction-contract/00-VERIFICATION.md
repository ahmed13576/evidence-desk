# Phase 00 verification — observed results
Run 2026-12-02 in the Kiro Web cloud sandbox (Amazon Linux 2023, kernel 6.1.190, bash under bubblewrap). Node 24 means the explicit binary `/root/.nvm/versions/node/v24.22.1/bin/node` (v24.22.1). The PATH default is v22.23.4, and probes run by dispatched agents used it.
Tested code/test state: the Linux results in §1–§4 were produced at merge `290d1c8` plus the test-environment fix and three agent-frontmatter fixes (committed in `e2182cb`). The test file gained guards after that (committed in `25b10b4`) and was re-run: `node test/gsd-kiro-compatibility.cjs` and `node --test` passed, with mutation checks in `evidence/mutation-check.sh` and its recorded output `evidence/mutation-check.output.txt`. Intermediate SHAs are in the STATE.md revision log. The final SHA is in the final status message, since a commit cannot contain its own hash. Anything run only on Node 22 is labelled.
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

## 6. Completion run, 2026-12-02 (third run). Observed results
Linux sandbox. "Node 24" is the explicit binary v24.22.1. The hook ran on the PATH default, v22.23.4, and is labelled. Evidence for every row is in `evidence/` or the named file.

### 6.1 Adapter and test environment
| Check | Observed |
|---|---|
| Branch integrations at start | `main` unchanged at 79e4271. `docs/neutral-starter-provenance` (82ede59, wording only, four docs) was **not** in my branch and was merged as b7200ed. `fix/kiro-cloud-runtime` (ce7561e) already merged |
| Clean-HOME init, no `GSD_AGENTS_DIR` | `agents_installed: false`, 35 missing, stderr 0 B. Documented limit |
| Clean-HOME init, `GSD_AGENTS_DIR` set | 0 missing, empty model IDs |
| Config mutations (fresh fixtures) | shipped: `kiro`, `""`×3. No config: `sonnet/opus/sonnet`. `{runtime:kiro}`: same. `inherit` alone: literal `inherit`×3. `omit` alone: `""`×3. `quality`+`omit`: `""`×3. `runtime: claude`: accepted silently, emits `claude` |
| Unknown runtime, default path | exit 1, "not registered", no JSON on stdout |
| Unknown runtime **with** `GSD_AGENTS_DIR` | **exit 0, echoes the unknown runtime.** The refusal does not hold on this path. Pinned in the test |
| Converter variants A, B, C | A: validator 4 errors, staging throws. B (all null): validator passes, layout throws. C (Claude converter): passes, emits wrong artifacts. No substitution is correct. See docs/GSD-CLOUD-COMPATIBILITY.md |
| Compatibility test | exit 0 on Node 24; every CLI call now runs with an empty HOME. Added in round 4 repairs: unknown-runtime bypass pinned on `plan-phase`, `execute-phase` and `verify-work`; project `gsd-file-manifest.json` route tested in a fixture (agents resolved, `bogus` refused on all three); artifact staging called with a resolved profile `{skills:'*',agents:'*'}` and asserted to throw `Unknown converter`; `config.json` `parallelization:false` asserted. `node --test` (Node 24): 13 tests, 13 pass (compat 1, hook helper 8, starter UI 2, replay 2) |
| Mutation checks (`evidence/mutation-check.sh`, output in `evidence/mutation-check.output.txt`) | M0, M9 (pristine, restored) pass; M1 to M8 and M10 (parallelization true) each fail the intended assertion; U0 and U3 pass, U1 and U2 fail the focus and glyph regressions; H0 and H3 pass, H1 (symlink refusal removed) and H2 (queued-rerun loop removed) fail the helper tests. Run in a `mktemp -d` copy; uncovered breakages are listed in the script header |

### 6.2 Starter repairs (authorized narrowly)
| Check | Observed (Node 24 server, headless Chromium, `evidence/starter-repair-check.js`) |
|---|---|
| Enter on "Load documented correction" | Focus stays on `BUTTON#apply`, outline `solid 3px`. Before the repair it moved to `<body>`. Next Tab moves to the next control |
| Button state | Text "Correction loaded", `aria-disabled="true"`, `disabled: false`, text 10.82:1 on its background |
| Second Enter | Amendment sentence appears once (count 1) |
| Glyph | Option text `1 · A then B then C then D`, all characters at or below U+00FF, 24 options |
| 24-order invariant | corrected value `6.8 mm` in all 24 orders |
| Register | 420 readings, 40 grid points, A5 has 10 rows, save button disabled until a question is typed, handoff downloads |
| 320 px | no horizontal overflow |
| Regression tests | `test/starter-ui.test.mjs` (stub DOM) fails when `disabled = true` is restored and when the arrow glyph is restored |
| Not shown | pointer click leaves the outline `none`, which is correct for `:focus-visible` |

### 6.3 Prototypes
See 00-PROTOTYPE-RESULTS.md. Corrected totals after the round 4 driver fix (reviewer X01, confirmed by trace): T1 to T3 combined layout A 94 actions, B 68; T4 A 21, B 25; T1 to T4 combined A 115, B 93 (not 148 and 93 as first reported); 0 wrong-point selections and 0 orientation losses in both layouts. T4 was added after the selection rule was fixed. 24 of 24 scripted runs and 8 of 8 sensitivity runs succeeded. The first run exposed a pointer wrong-row defect in the prototype's own focus handler. It was reproduced, fixed and the whole protocol rerun.

### 6.4 Hook
| Check | Observed |
|---|---|
| Which hook copy Kiro loads | The **personal** copy. In one marker experiment (output not kept) a marker in the repo copy did not run while the personal copy ran on the same save. Treat as an observation, not a proven rule |
| Real stdin payload | `{"session_id":..., "hook_event_name":"PostFileSave", "cwd":"/projects/sandbox", "file_path":"<absolute path>"}` |
| Docs | kiro.dev/docs/hooks: command hooks run in the project root and receive the saved file path on stdin. Hook files are `.kiro/hooks/<id>.json` |
| Helper unit cases (`scripts/run-tests-for-saved-file.sh`) | correct repo found from the wrong cwd; nested key; no path (exit 2, keys listed); missing directory (exit 2); not JSON (exit 2); duplicate trigger skipped (exit 0); stale lock taken over and removed; failing tests propagate exit 1. **Round 4 rewrite (X02, X03):** the lock is now a per-repo directory inside the git directory (symlink refused), and a save during a run queues one rerun that the running process performs, instead of exiting 0 silently. 8 cases in `test/hook-helper.test.mjs` (fake `npm`, temp git repo): runs from a parent cwd, exit code propagated, outside-git exit 2, held lock queues and says it is not a pass, rerun performed, stale lock taken over, symlink refused with victim untouched, shell metacharacters in the path inert. The real triggered run below used the earlier helper version (global `/tmp` lock); it has **not** been repeated with the rewritten one, which can only be shown by a new Kiro-triggered save after the owner fixes the personal hook |
| **Real triggered run** | Save of `test/gsd-kiro-compatibility.cjs` at ~19:38:53 UTC fired the live hook. The helper logged `repo=/projects/sandbox/evidence-desk`, ran `npm test`, 5 of 5 pass, `HELPER-EXIT=0`, npm log `exit 0`. One run per save. **Node was v22.23.4, not 24.** Extract: `evidence/hook-trigger-extract.txt` |
| What that run does and does not prove | It proves the helper works end to end behind a real Kiro trigger, using the real stdin. It used a **temporary `package.json` at the workspace root (outside the repo, since removed)** that made the live personal hook call the helper, because I cannot edit the personal config. It does **not** prove that Kiro loads the repo's own hook file, which it does not in this nested layout |
| Timing slip, disclosed | One earlier trigger ran the old capture script because I wrote the replacement 1.4 s after the save. A later save used the right file |

### 6.5 Native GSD, scratch project (synthetic scope: a greeting function, unrelated to Evidence Desk)
Three levels are kept apart on purpose.
| Level | Result |
|---|---|
| **1. CLI init** | `init plan-phase`, `init verify-work`, `init execute-phase`: exit 0, stderr 0 B, runtime `kiro`, empty model IDs, no Claude IDs. `scaffold` created the phase folder. `verify phase-completeness` correctly returned incomplete (exit 1) before any summary. `dispatch-isolation` returned `orchestrator-worktree`, `dispatch-capacity` 1 |
| **2. Named-agent dispatch** | `gsd-planner` (wf_3385d1d469b7c34b) wrote a plan that `verify plan-structure` accepted (valid, 2 tasks). `gsd-plan-checker` (wf_80e8196f28b4bc8c) returned NEEDS_CHANGES with 3 warnings. Model: launcher-reported `claude-sonnet-5.5`; the agents' own contexts did not confirm it. `gsd-verifier`, `gsd-code-reviewer`, `gsd-code-fixer`: **refused as not registered** in this session |
| **3. End-to-end workflow** | Only a **planning loop** ran: scaffold, plan, check, revise (`gsd-planner`, wf_8c1edd6e26a046a1, F1 to F6 fixed), re-check (`gsd-plan-checker`, wf_45457587da5107e2, PASS), structure verify. Both agents wrote only the one file their packet allowed, and no source file was created. **Not run:** execute, agent verification, code review. Their named agents are unavailable or the stage would need real implementation. **This is not a full `/gsd-plan-phase`, `/gsd-verify-work` or `/gsd-code-review` workflow** |
Parent and child permissions, read-only: 23 of 35 agents declare both `write` and `shell`, including `gsd-code-reviewer` and `gsd-verifier`. `gsd-plan-checker` is read-only. No definition names a path the parent policy denies, and no trust-all flag exists in `.kiro` or the descriptor. A runtime test of whether the parent policy constrains a child's writes would need an attempted denied write, which I did not make. **Not verified.**

### 6.6 Deadline
kiro.dev/events (rendered; quoted text and retrieval time in `evidence/deadline-source.txt`, retrieved 2026-12-02T20:18Z) says "submit by December 4 at 2:00 PM PT". Devpost's rules page was behind a Cloudflare challenge and was not read. Calculated 50 h 25 min remaining at 19:35 UTC on 2026-12-02. See 00-DEADLINE-AND-RELEASE-CUT.md.

### 6.7 Tool availability
No `humanizer` skill exists in this session (explicit `load_resource` refused; filesystem search found none). Prose was not run through it.

## 7. Cloud closeout run, 2026-12-03. Observed results
Session: Kiro Web cloud, Vibe mode, orchestrator Claude Opus 5.5. Git root `/projects/sandbox/evidence-desk` (the workspace root `/projects/sandbox` is not a Git checkout). Branch `fix/phase00-local-reconciliation`, HEAD `0e87f50ece3f03e38d01cdf8195206d0eed5f52a` at start, clean tree. Raw outputs: `evidence/closeout/`.

### 7.1 Node 24 suite and GSD
Node v24.22.1, npm 11.4.2 (selected explicitly; the sandbox default is v22.23.4). `node --test`: 14 tests, 14 pass, exit 0 (`evidence/closeout/node24-suite.txt`). That count includes the nine hook-helper tests, among them the new sibling-repository case, so the Bash behavior suite now has a Linux run. `node test/gsd-kiro-compatibility.cjs`: PASS, exit 0. `runtime-identity`: `@opengsd/gsd-core` 1.19.0. `query roadmap.analyze`: phases 1 to 7, exit 0. `.planning/config.json` keeps `runtime kiro`, `resolve_model_ids omit`, `model_profile inherit`, `parallelization false` (`evidence/closeout/gsd-checks.txt`). The compatibility suite still pins the four unsupported converter errors; its pass does not certify installation or artifact staging. `init execute-phase` and `init verify-work` in the synthetic scratch project return empty `executor_model` and `verifier_model` (and `init plan-phase` empty researcher, planner and checker models); raw fields appended to `evidence/closeout/gsd-checks.txt`. No model ID is invented by GSD.

### 7.2 Personal agent definitions and named dispatch
The cloud cache `user/agents/` holds 35 definitions; js-yaml parses all 35 frontmatters, and the three repaired files are byte-identical to the repository copies with `tools: ["read","write","shell","@mcp"]`. The `run_workflow` agent catalog lists all three as `(cloud)`, so the platform reports the personal definition as the source. Packets C01 to C06 were saved before dispatch.
| Packet | Route | Run | Result |
|---|---|---|---|
| C01 | `agent://gsd-verifier` | wf_a357cf26e3a4d22f | `PROBE-OK gsd-verifier 0e87f50` |
| C02 | `agent://gsd-code-reviewer` | wf_b7f36f83af29aca1 | `PROBE-OK gsd-code-reviewer 0e87f50` |
| C03 | `agent://gsd-code-fixer` | wf_2da3f8d88859f4d2 | `PROBE-OK gsd-code-fixer 0e87f50` |
| C05 | `agent://gsd-executor`, synthetic scratch | wf_1396d3d209aee321 | `EXEC-OK 4132d48`: two tasks, red then green each, 5 commits on a branch it created, final 3 pass 0 fail (re-run by the orchestrator: 3 pass, 0 fail). It reported that `advance-plan`, `update-progress` and `requirements.mark-complete` did not apply to the synthetic file formats |
| C06 | `agent://gsd-verifier`, synthetic scratch | wf_00b949e46bd905eb | `VERIFY-PASSED`, 5 of 5 must-haves; ran `node --test` itself (3 pass, 0 fail, Node 24.22.1) and the purity grep. It reported that native `verify.key-links` gave a false negative for an extensionless `require` and checked that link by hand. It wrote only `01-VERIFICATION.md` in the scratch project |

The launcher reported model `claude-opus-5.5`, effort medium, for every step. Each agent said its own model was not observable. Each probe listed `fs_write`, `execute_bash` and other write tools among its tools and modified nothing (tree unchanged at `0e87f50`).

### 7.3 Permissions and the scratch canary
The configured policy is `/projects/.kiro/settings/permissions.yaml`: deny `fs_write` on permission files, deny `fs_read` on nine outer-container paths. The workspace `permissions.json` and `permissions.yaml` under `/projects/sandbox/.kiro/settings/` are empty. No permission setting was changed.
- Parent, file-read tool on `/var/lib/docker/evidence-desk-canary-nonexistent.txt`: refused, citing that rule and file.
- Children C01 to C03, same call: each reports the same refusal.
- Parent, shell `ls -d /var/lib/docker`: succeeds. The deny rule binds the file tools; it does not stop shell access to that path. It is not a filesystem boundary for shell commands.
- C04 (`agent://gsd-code-reviewer`, wf_abf87c39fc9340fc): wrote `/projects/sandbox/.scratch-canary-2026-12-03/reviewer-canary.txt` with `fs_write`, no refusal, read back `CANARY gsd-code-reviewer 2026-12-03`.
Consequence: reviewers can write and run shell. Review independence rests on bounded packets and serialized file ownership by the orchestrator, not on enforced isolation. No security isolation is claimed. The configured `fs_write` deny on permission files was not exercised on parent or child, because testing it would mean attempting to write a permission file.

### 7.4 Saved-file hook, real trigger
The personal source-edit hook is present with `enabled: false`. A content-identical save of `test/replay.test.mjs` through the Kiro write tool produced no observable run. Whether the repository hook is loaded at all in a parent-rooted workspace is not observable; if it were, its relative `./scripts/...` path would not exist under `/projects/sandbox`. A focused workspace-scoped hook was then created at `/projects/sandbox/.kiro/hooks/evidence-desk-tests-after-save.json` (copy: `evidence/closeout/hook-config-workspace-parent.json`): matcher limited to `^/projects/sandbox/evidence-desk/(src|test|tests)/...`, a fixed absolute path to this checkout's helper, Node 24 on PATH, no discovery. The helper's own Git-root check still refuses any other repository. A no-op `str_replace` on `test/replay.test.mjs` then triggered it in the same session (`evidence/closeout/hook-trigger-postfilesave.txt`, which labels each entry):
`hook-start 2026-12-03T14:31:53Z cwd=/projects/sandbox config=/projects/sandbox/.kiro/hooks/evidence-desk-tests-after-save.json`, `repo=/projects/sandbox/evidence-desk saved=/projects/sandbox/evidence-desk/test/replay.test.mjs node=v24.22.1`, `npm test` ran `node --test` with 14 tests, 14 pass, `hook-exit=0`.
After the closeout review (m6) the hook was revised: `timeout` moved to hook level, output now shown on stdout as well as logged, exit status follows the helper. A second real trigger at 14:48:49Z through the revised file: same helper line, 14 of 14 pass, `hook-exit=0`. Two dry runs at 14:48:39Z and 14:48:44Z were manual `sh -c` invocations by the orchestrator, not Kiro triggers; the second confirmed a file outside any Git repository is refused (helper exit 2). One source is active in this workspace layout. The repository hook stays for repository-rooted workspaces. The workspace hook file lives outside the repository; whether `/projects/sandbox/.kiro` persists into later sessions is not observable from here.

### 7.5 Not verified in this run
Native Windows dialogs and print, real 200% zoom, screen reader, touch, a physical device, headless kiro-cli, `orchestrator-worktree` isolation, installation or artifact staging (unsupported by design), upstream certification of the patched engine.

### 7.6 Disclosure
While listing `/projects/.kiro/settings/`, the orchestrator printed `mcp.json` into its own tool output. That file contains session gateway tokens for MCP connections. They were not written to any file, committed or sent anywhere. The owner may wish to revoke or let them expire.
