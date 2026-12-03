# 01 plan recheck (gsd-plan-checker, packet P1-02)
Date 2026-12-03. Checked: `01-01-PLAN.md`, `01-02-PLAN.md`, `01-03-PLAN.md`, `01-CONVENTIONS.md` (revised, committed at `40cbb02`) against `01-01-PLAN-CHECK.md`, 01-CONTEXT, LC §2/§4/§6, REQUIREMENTS rows R1/R2/R5/R8. D25 to D33 and the stack were not reopened.

**Verdict: NEEDS_CHANGES 1 blocker, 6 warnings.**

## What I ran (read-only)
| Command | Result |
|---|---|
| `gsd-tools query verify.plan-structure` on plans 01, 02, 03 (Node 24.22.1) | all exit 0, `valid: true`, no errors or warnings; tasks 1 / 1 / 2, each with files, action, verify, done; 01-01 task type `tracer` accepted |
| `package.json` scripts | `"test": "node --test"` with no path, so `e2e/*.spec.ts` is not collected by `npm test` (matches CONVENTIONS) |
| `git status --short` | clean |

## Earlier blockers
| # | Status | Quoted fix |
|---|---|---|
| B1 re-map | FIXED | 01-03 truth: "the projection uses only the latest import record per source digest, so the re-map adds no candidates or conflicts from the superseded interpretation, and the case view states which mapping is in effect"; Task 1: "Unit test: re-mapping the WBT-S6 value column to the original-scantling column keeps 420 observations and adds no conflict" and label "Reinterpreted by mapping vN" |
| B2 two tabs | FIXED | 01-03 Task 1: 'Scenario "same point" ... Scenario "different point": ... "The other tab did not change any point in your draft. Your draft is kept."'; "computed from pointKeys of the committed occurrences, not guessed" |
| B3 unsupported schema | FIXED | 01-03: "`newer-schema` (the test pre-creates a database with a higher version)" and "This browser holds data from a newer version of the app (found vN, this app supports vM). Nothing was opened or changed." |
| B4 size | PARTIAL, still a blocker for 01-01 | see below |

### B4 judgment
The split worked for plans 02 and 03, but 01-01 is the old single-task monolith with its own label. It lists 30 concrete files, one `<task>`, and one `<verify>` at the end. The task covers toolchain, server, seven domain modules, storage, three screens, CSS, five unit/server suites and an e2e spec. `size_note` says why the plan is large. It does not say why one task and one end-of-plan check is safe. A scaffold-plus-tracer plan can reasonably exceed 15 files. A single executor context holding 30 files and a single pass/fail signal at the end is the failure the original B4 named, and nothing in the revision reduces it. Intermediate defects (for example a wrong rounding rule in `units.ts`) will surface only after the UI and e2e are written on top of them.
- required_property: The scaffold-plus-tracer work has intermediate pass/fail checkpoints, so an early defect is caught before later layers are built on it.
- Example route (non-binding): keep one vertical plan and one `size_note`, but split the task into three or so (toolchain, server and domain with their tests; storage; UI and e2e), each with its own `<verify>` and `<fails_when>`. Any route that gives intermediate gates is acceptable.
- Acceptable as is: the file count itself, given the stated reason.

## Earlier warnings
| # | Status | Quoted fix |
|---|---|---|
| W1 units | FIXED | 01-02 units fixture: "a blank cell in the unit column; and a file variant where the declared column unit is mm but a row's unit cell says `in` (reported as a contradiction, row quarantined)" |
| W2 dates | FIXED | 01-02: "`15/03/26` and a date-time `2026-03-15T10:00` when `YYYY-MM-DD` is confirmed"; dayfirst "assert key equality in a domain test"; ambiguous "These dates read validly as day first or month first. Choose the format." |
| W3 anchor/mapping | FIXED | CONVENTIONS "Canonical mapping" lists columns, entered asset context, measurement type, sourceSystem, dateFormat, valueUnit; 01-02 "full anchor scope [assetContext, sourceSystem, sourceRecordId]" |
| W4 equivalence fixtures | FIXED | 01-02: "`0.7874 in` and `20.00 mm` at one observationKey (one candidate, two occurrences, normalized `20.00`)"; "an identical duplicate data row without a record ID (one candidate, two occurrences, two source lines)" |
| W5 bytes | FIXED | 01-01: "reads the source bytes back through a fresh instance and compares bytes and SHA-256"; "`TextDecoder('utf-8', {fatal: true})`" |
| W6 in-tx compare, envelope | FIXED | 01-01: "reads the case revision inside it, aborts if it differs from `expectedRevision`"; CONVENTIONS "Event envelope (LC §1)"; actor label input in Intake |
| W7 reload queue | FIXED | 01-02: "Reload (e2e): save P-17 ... and the malformed-rows file, reload, open each case; ... 'Conflict: 2 candidates' ... both source lines (C and D) ... quarantine list with its reasons and lines" |
| W8 states | PARTIAL | Recovery-available deferred with reason (01-03). Mapping errors and oversize states are covered (01-02). The loading state is only specified for Cases ("Loading cases from this browser"). DC requires a labelled loading state in every view; Intake parsing (up to 10,000 rows) and case opening have none. See W-A below |
| W9 add to case | FIXED | 01-01: button "Add a register to this case" and key link CaseScreen to IntakeScreen |
| W10 finish gate | FIXED | 01-03 Task 2: "the check FAILS below 4.5:1 for normal text, 3:1 ..."; long-ID fixture "included at 320"; "generated 10,000-row register"; "Actual 200% browser zoom ... are NOT performed here"; "Every screenshot is regenerated in this run" |

## Info items
I1 done (01-02 lone-surrogate quarantine, but see W-C). I2 done (CONVENTIONS decimal grammar; `19,4x`, `-1`, `0`). I3 done (CSP listener, `%2e%2e` tests). I4 done (`createServer`, PORT 0, 404 text). I5 done (CONVENTIONS tsconfig options). I6 done (`durability: 'strict'`). I7 done (CONVENTIONS wording deviations; no phase numbers in UI). I8 done (01-02 separate line assertion). I9 done (CONVENTIONS hook `node=` line).

## New problems introduced by the revision
**W-A (warning, W8 remainder). A labelled loading state exists for every Phase 01 view.** Evidence: only the Cases state is specified. Parsing a 10,000-row file and opening a case have no state. Route example: add one sentence each to Intake and Case behavior, with an assertion in an existing e2e.

**W-B (warning). Quarantine persistence and readback has an owner.** Evidence: 01-01 says quarantine entries are "empty in this plan" and `src/storage/repository.ts` and `schema.ts` are not in 01-02 `files_modified`, yet 01-02 requires a reload to show quarantine reasons and lines. Either 01-01 already writes and reads quarantine (then no check in 01-01 proves it) or 01-02 edits undeclared files. Route example: declare the repository files in 01-02, or add a quarantine round-trip assertion to 01-01's repository test.

**W-C (warning). The lone-surrogate fixture can be produced.** Evidence: 01-02 malformed-rows includes "a lone-surrogate cell (quarantined 'invalid text')". A lone surrogate has no valid UTF-8 encoding, and 01-01 makes invalid UTF-8 a file-level error with `fatal: true`. The file would be rejected whole and the per-cell outcome cannot occur through a CSV file, so that check cannot reach its stated result. Route example: test it as a domain test on a string passed to the key function, and remove it from the file fixture.

**W-D (warning). Returning to an earlier mapping has a stated outcome.** Evidence: 01-03 says same source digest and same mapping digest "reports 'Already imported'". After a re-map A to B, re-importing with mapping A matches import 1 but B is effective. "Nothing was added" would then be false about what the case shows. LC §4 item 3 leaves this to Phase 01/02. Route example: state the rule (refuse with a message naming the effective mapping, or create "Reinterpreted by mapping v3") and test it.

**W-E (warning). Commit rule agrees with plan 01-03.** Evidence: CONVENTIONS "Commit per plan on the current branch"; 01-03 Task 2 starts with `test -z "$(git status --porcelain)"` "after Task 1 is committed" and expects defect fixes "each in a separate commit". Under a per-plan reading the Task 2 gate fails on its own precondition. Route example: allow per-task commits in CONVENTIONS.

**W-F (warning). Plan sizes after the split.** Evidence: 01-02 has 21 files in one task (9 are small data fixtures); 01-03 has 16 files in two tasks (14 and 4). Both exceed 15 and carry a `size_note`. Accepted in principle because 01-02 is mostly data and 01-03 is two checked tasks; recorded so the count is visible.

Info: fixture "variants" in 01-02 (unterminated quote file, column-unit contradiction) are not in the nine listed files, so say they are generated in memory. The starter `/` and `/register.html` still-load claim in 01-01 `<verification>` has no automated check. 01-03 "screenshots not stamped with the tested SHA" in `fails_when` is not decided by the automated command.

## Items checked with no new finding
Wave and `depends_on` chain 01 to 02 to 03 is acyclic and consistent; no same-wave pairs. No requirement example lost its owner: exact reimport and re-map in 01-03, 24 orders, equivalence and quarantine in 01-02, WBT-S6 420/40 and strict commit in 01-01, two tabs and write failure in 01-03, 10,000-row measurement in 01-03. No deferred feature controls, no safety or FlawCheck claim.

## Structured issues
```yaml
issues:
  - {plan: "01-01", dimension: scope_sanity, severity: blocker, required_property: "Scaffold-plus-tracer work has intermediate pass/fail checkpoints", description: "One task, 30 files, one end-of-task verify", fix_hint: "Split into several checked tasks in the same plan"}
  - {plan: "01-01/01-03", dimension: failure_state_coverage, severity: warning, required_property: "Every Phase 01 view has a labelled loading state", description: "Only Cases specifies one"}
  - {plan: "01-02", dimension: key_links_planned, severity: warning, required_property: "Quarantine persistence and readback has a declared owner and a check", description: "repository.ts and schema.ts absent from 01-02 files_modified; 01-01 quarantine empty"}
  - {plan: "01-02", dimension: task_completeness, severity: warning, required_property: "Every stated fixture outcome can occur", description: "Lone-surrogate cell cannot exist in a file that passes fatal UTF-8 decoding"}
  - {plan: "01-03", dimension: domain_rules, severity: warning, required_property: "Re-selecting an earlier mapping has one defined, tested outcome", description: "'Already imported' is ambiguous after a re-map"}
  - {plan: "01-03", dimension: claude_md_compliance, severity: warning, required_property: "Commit rule and plan 01-03 gate agree", description: "Commit per plan vs Task 1 committed and clean before Task 2"}
  - {plan: "01-02/01-03", dimension: scope_sanity, severity: warning, required_property: "Plan sizes are stated and justified", description: "21 and 16 files, size_note present"}
```

## Recommendation
1 blocker and 6 warnings. Revise 01-01 task structure and the listed warnings, then recheck only those properties.
