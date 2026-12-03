# 01 plan recheck 2 (gsd-plan-checker, packet P1-03)
Date 2026-12-03. Checked at HEAD a6bcd69 (`git diff 40cbb02..HEAD`): `01-01-PLAN.md`, `01-02-PLAN.md`, `01-03-PLAN.md`, `01-CONVENTIONS.md`, against the findings in `01-PLAN-RECHECK.md` (B4, W-A to W-F). D25 to D33, the stack and earlier fixed items were not reopened.

**Verdict: PASS 0 blockers, 1 warning, 3 info.** The warning is a one-line wording conflict. It does not stop execution. This is the last permitted loop, so it is reported rather than looped.

## What I ran (read-only)
| Command | Result |
|---|---|
| `node gsd-core/bin/gsd-tools.cjs query verify.plan-structure` on plans 01, 02, 03 | all `valid: true`, no errors or warnings; tasks 3 / 1 / 2, each with files, action, verify, done; 01-01 types auto, auto, tracer; exit 0 |
| `git status --short` before writing this file | clean |
| `node --version` (default shell) | v22.23.4. Node 24.22.1 exists at `/root/.nvm/versions/node/v24.22.1`, which every plan `<verify>` puts on PATH first |
| Check that `node --test` collects `.ts` files under Node 24 | not completed: the sandbox refused a scratch directory under /tmp. Not evidence either way. The first execution of 01-01 Task 1 settles it, since its verify cannot pass if the domain tests are not collected |

## Verdicts on the earlier findings
| # | Verdict | Quoted evidence |
|---|---|---|
| B4 | FIXED | 01-01 now has three tasks. Task 1 verify `npm test && npm run typecheck`, fails_when "0.7874 in does not give 20.00, a value changes a key, invalid UTF-8 is accepted, or the server serves any path outside its allow list". Task 2 verify `npm test && npm run typecheck`, fails_when "Bytes or digest differ after reload, a quarantine entry loses its reason or line, a stale-revision commit writes anything, or a mid-transaction error leaves any record". Task 3 adds `npm run test:browser -- e2e/receive.spec.ts`, fails_when "Save enables before every requirement is met ... a loading label never appears". Each task lists its own files and commits ("Commit when the verify passes"). A rounding defect in `units.ts` now fails at Task 1 |
| W-A | FIXED | 01-01 Task 3: 'Loading state "Loading cases from this browser"', '"Reading <file name>" state while parsing', 'loading state "Opening <case name>"', and e2e "assert the loading labels appear (slow the fetch or the open with a route delay)". 01-02: 'Loading: parsing a 10,000-row generated file shows "Reading <file name>" until the preview is ready (asserted with a delayed read)' |
| W-B | FIXED | 01-01 Task 2: "a draft with three quarantine entries round-trips with reasons and lines intact", fails_when "a quarantine entry loses its reason or line". 01-02 `files_modified` now lists `src/storage/repository.ts` and `src/storage/schema.ts`, and says "Quarantine persistence is owned by plan 01-01's repository; this plan only adds a round trip through the real UI and reload" |
| W-C | FIXED | 01-02 malformed-rows no longer lists the lone-surrogate cell. "Lone-surrogate text is covered by the key-function unit test from plan 01-01 and cannot occur in a file that passes fatal UTF-8 decoding." 01-01 Task 1 keys: "A string containing a lone surrogate is rejected by the key function with 'invalid text' (unit test on a string argument)" |
| W-D | PARTIAL | The rule is stated and tested in 01-03 Task 1: "same canonical mapping digest as the import that is currently in effect for that source ... Returning to an earlier, no-longer-effective mapping creates a new import labelled 'Reinterpreted by mapping vN' ... never reported as 'Already imported'. Unit test and e2e cover both." The truth at 01-03 line 30 was not updated and still reads "Importing identical bytes with an identical canonical mapping into the same case adds nothing and says 'Already imported'". See W-G |
| W-E | FIXED | 01-CONVENTIONS: "Commit per task (and once more per defect fix) on the current branch with plain `git commit`". 01-03 Task 2 precondition "Run after Task 1 is committed and the tree is clean" now agrees with it, as does "each in a separate commit" for defect fixes |
| W-F | FIXED (accepted) | 01-02 `size_note`: "21 files, of which 9 are small CSV fixtures"; 01-03 `size_note`: "16 files, all extending existing modules plus four new specs and tests". Both carry a reason, as accepted in the first recheck |

The info items from the first recheck are also closed: the in-memory generated variants are stated in 01-02, and the starter `/` and `/register.html` check is now in 01-01 Task 1 `server.test.mjs` ("`/` and `/register.html` still return 200").

## New problems introduced by the revision
**W-G (warning). The 01-03 must_haves truth contradicts the revised exact-reimport rule.**
- required_property: The must_haves truth and the task behavior for exact reimport state the same rule.
- Evidence: 01-03 line 30 says identical bytes with an identical canonical mapping "adds nothing and says 'Already imported'". Task 1 line 77 says the same applies only when that mapping is the one currently in effect, and that going back to an earlier mapping creates a new "Reinterpreted by mapping vN" import. The scenario A to B then A satisfies the truth's condition and violates its outcome. A verifier reading only must_haves would mark the correct behavior as a failure.
- Example route (non-binding): add "that is currently in effect" to the truth.

**I-1 (info). 01-02 threat T-02-03 still promises a per-cell outcome that cannot occur.** The mitigation reads 'Fatal decoding for the file; per-cell "invalid text" quarantine before keying'. After W-C the lone surrogate is rejected by the key function, tested in 01-01, and is not quarantined from a file. Wording only; no check depends on it.

**I-2 (info). Mapping-error validation has no declared owner file.** 01-02 requires inline errors for a column assigned to two fields and a non-numeric value column. `src/domain/mapping.ts` is not in the 01-02 `files_modified`. The logic can live in `intake.ts`, which is listed, so no edit is necessarily undeclared. If the executor needs `mapping.ts`, it should add the file to the plan summary.

**I-3 (info). Two checks can fail only late.** `vite.config.ts` and `desk.html` are written in 01-01 Task 1 but first built in Task 3, so a build defect shows up at the tracer rather than at Task 1. That is acceptable for a tracer. Separately, 01-03 `fails_when` "screenshots not stamped with the tested SHA" is not decided by the automated command (carried over from the first recheck, unchanged).

## Items checked with no new finding
- Waves: 01 (wave 1) to 02 to 03 chain, acyclic, no same-wave pairs.
- Every file named in a task `<files>` appears in that plan's `files_modified`. 01-02's repository and schema entries are declared. Evidence files under `.planning/.../evidence/` are outside `files_modified` by convention, as before.
- No check was found that cannot fail: each `<verify>` has a `fails_when` naming observable failures decided by the command.
- No contradiction between the three plans and 01-CONVENTIONS.md except W-G. Commit rule, Node PATH, `npm test` scope and executor limits on STATE/ROADMAP files agree.

## Structured issues
```yaml
issues:
  - {plan: "01-03", dimension: verification_derivation, severity: warning, required_property: "must_haves truth and Task 1 behavior state the same exact-reimport rule", description: "Truth line 30 omits 'currently in effect'; A to B to A satisfies its condition and contradicts its outcome", fix_hint: "Add 'that is currently in effect' to the truth"}
  - {plan: "01-02", dimension: claude_md_compliance, severity: info, required_property: "Threat mitigation text matches what can occur", description: "T-02-03 promises per-cell 'invalid text' quarantine for lone surrogates"}
  - {plan: "01-02", dimension: key_links_planned, severity: info, required_property: "Mapping-error validation has a declared owner file", description: "mapping.ts not in 01-02 files_modified; intake.ts is"}
  - {plan: "01-01/01-03", dimension: task_completeness, severity: info, required_property: "Each fails_when is decided by its command", description: "Build config first built in Task 3; SHA-stamp clause in 01-03 not decided by the automated command"}
```

## Recommendation
0 blockers. B4 and W-A to W-F are fixed except W-D, which is partial through one stale truth line (W-G). Execution can proceed. The owner or orchestrator may fix the one line, or record it as an accepted warning.
