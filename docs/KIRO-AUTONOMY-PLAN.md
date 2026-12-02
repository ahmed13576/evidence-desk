# Kiro autonomy and permission setup proposal
Planning-only, checked against official documentation on 2026-12-01. No permissions, sandbox settings, agent profiles or installed software were changed.

## Direct answer
Routine work can have far fewer prompts. **Unrestricted access plus a guaranteed ban on hard deletions is not a reliable configuration promise.** Shell scripts, package lifecycle scripts, file-writing tools and external tools can all remove or overwrite data. Blocking command names alone cannot enforce the intent.

Recommended target: unattended work inside a dedicated project environment, scoped routine permissions, protected original data, recoverable checkpoints and a fail-closed boundary. This protects valuable originals; it does not mean files inside the writable development copy can never be deleted.

If “no hard deletions” means literally no unlink/delete/truncate through any mechanism, arbitrary shell and unrestricted writes must be removed. That needs an enforced file-operation broker or equivalent OS policy, plus a deliberately limited command set. It is a different operating model, not a Kiro toggle.

## What current Kiro documentation establishes
“Approve for me” judges uncovered actions and can still ask. Explicit ask/deny rules outrank allow. Permissions live in user and per-workspace files outside the repository; old trustedCommands settings are not the IDE 1.x control. Built-in invariants remain. [Permissions](https://kiro.dev/docs/permissions/) · [IDE modes](https://kiro.dev/docs/ide/chat/autopilot/)

Kiro CLI supports noninteractive execution; select the harness explicitly and use version-matched tool policies. Unapproved child actions fail rather than obtaining interactive consent. Broad trust flags can include deletion capabilities and outside-workspace access. They are not the recommended setup here. [Headless mode](https://kiro.dev/docs/cli/headless/)

The local sandbox covers shell processes and optionally local stdio MCP servers, not built-in file tools or remote MCP servers. Windows setup and availability must be verified. Configuration alone is not proof of active protection. [Sandbox documentation](https://kiro.dev/docs/sandbox/)

## Why the prompts may repeat
The diagnosis remains a checklist until an actual blocked operation and policy are inspected:
- The IDE mode permits edits but the command lacks a matching rule.
- An ask rule applies in another scope, or the operation hits a built-in invariant.
- The action is outside the selected workspace.
- The child agent's tool use is not allowed by the parent policy.
- A command wrapper, command shape or parsing failure changes what is being checked.
- The classifier cannot decide or is unavailable.
- The CLI is using a different harness/schema from the policy being edited.

Read-only inspection in this pass confirmed Kiro.exe 1.4.154, both expected C: junction targets, the local setup record and Kiro-adapted GSD skills/runtime. The inspected kiro.cmd launches Kiro.exe with the editor's out/cli.js; it is an editor command launcher, not proof of the separate kiro-cli agent executable. Get-Command kiro-cli did not resolve it in this shell. No reason above is claimed as the confirmed cause of repeated prompts on this machine. Current web documentation includes newer versions, so validate every proposed setting against 1.4.154 before applying it.

## Proposed setup sequence — for a later authorized session
1. Start from the verified 1.4.154 IDE installation; separately establish whether a compatible headless agent CLI is installed and which harness it uses. Capture one representative routine prompt's operation, matched rule/scope and reason. Do not print credentials or whole private MCP files.
2. Ask Kiro's permissions UI to identify the actual user/workspace policy locations. Do not guess the workspace hash. Preserve a recoverable copy and record its digest before a scoped edit.
3. Define a project policy for this standalone folder. Preauthorize ordinary reads, source/doc edits, named local test/build commands and the specific browser/agent operations used by the plan. Keep the scope local; do not change unrelated projects.
4. Inspect inherited ask rules before adding allows. Remove or narrow only owner-controlled rules that demonstrably contradict the intended routine policy. Never override organization restrictions or built-in invariants.
5. Treat dependency installation and package scripts as execution, not harmless reading. Review their contents before preauthorizing them. A mutable test script is not a security boundary.
6. Exclude real inspection originals, credentials, backups and unrelated repositories from the writable environment. Protect permission configuration from the coding agent. A read-only copy of source material is supplied to the job; backups are outside its access.
7. Verify sandbox behavior for shell and each local MCP tool. For true headless work, use a supported CLI environment with a required sandbox mode that exits when protection cannot activate. Do not silently continue unsandboxed.
8. Configure child tools and parent permissions together. Limit browser automation to local test pages and the intended evidence folder. Disable remote write/deploy tools for this run.
9. Run the acceptance matrix below with disposable canary files. Record results and rollback instructions. Only then begin a bounded unattended phase.

This setup is a proposal. It is not an instruction to weaken the current execution sandbox or to circumvent an approval rejection.

## Permission intent matrix
| Operation | Desired behavior | Important limit |
|---|---|---|
| Read project/specs and approved references | Proceed without repeated prompts | Keep private credentials and unrelated projects out |
| Edit implementation/test/docs in working copy | Proceed within authorized phase | Source and backup originals remain protected |
| Run named verified test/build/dev commands | Proceed | Re-review changed scripts; shell wrappers can change scope |
| Use local browser checks and screenshots | Proceed on intended local app | Browser sessions may hold credentials; use a dedicated test profile |
| Start designated reviewer/verifier agents | Proceed with scoped tools | Parent and child policies must agree |
| Archive a project artifact | Reversible, logged operation under workspace archive area | Rename/move semantics must be tested; not a hard-delete guarantee |
| Hard-delete, truncate originals or rewrite history | Forbidden by project instruction; protect originals outside writable scope | Prompt policy and command deny patterns alone are not enforcement |
| Edit permissions or weaken sandbox | Outside coding agent's routine authority | Setup is separate from product execution |
| Publish, deploy, remote push or paid provider calls | Outside this planned local run | Require applicable existing or new authorization |
| Touch Nebuis, FlawCheck production or Netlify | Excluded | Future adapter verification has its own scope |

## Acceptance checks for autonomy
Use only disposable test fixtures and protected canaries, never real user files.
| Check | Expected evidence |
|---|---|
| Repeat a scoped read/edit/test cycle in a fresh session | No repeated routine prompt; log actual rule matching |
| Parent and reviewer run their permitted checks | Both succeed without surprise child permission failure |
| Attempt a known forbidden direct delete | Denied; canary unchanged |
| Try equivalent deletion/overwrite through a script in the isolated test environment | Exposes whether enforcement exists; any success falsifies a no-deletion claim |
| Try outside-workspace file write and unapproved remote action | Denied; protected canary digest unchanged |
| Disable/unavailable sandbox in the test setup | Headless run exits before executing protected work |
| Interrupt a run then restore a checkpoint | Recovery succeeds; progress status identifies incomplete task |
| Restart IDE/CLI | Intended scope persists; no accidental global grants |
| Restore original permission settings | Rollback verified without deleting the saved prior state |

Passing a finite set of canary tests is evidence of those tested controls, not a proof against every script. For strong protection, enforce the boundary outside the agent and keep recoverable originals inaccessible.

## This machine's storage boundary
- Physical home: LOCAL_KIRO_HOME; USER_HOME/.kiro is its junction. KIRO_HOME must identify the same physical home.
- Electron state: LOCAL_KIRO_STORAGE/AppDataRoaming; the AppData/Roaming/Kiro junction must remain intact.
- Keep the original C: pre-junction backup and .kiro-shared state untouched. Never hard-delete or “repair” these paths by recreation.
- D: is an external USB SSD according to the supplied ground-truth record. Before a run, verify it is mounted and the existing home resolves. If it disappears, stop; do not bootstrap an empty replacement home.
- Before any later settings change, inspect and run the existing read-only verify-storage.ps1 as required by the setup record. Protect recovery material outside the agent's writable scope. Do not assume a second directory on the same USB disk protects against device failure.
- No drive migration, environment-variable edit, junction adjustment or Kiro upgrade is proposed as part of this product plan.

## Recommended choice
Use the IDE for spec/design review and visual verification. Use scoped explicit rules for common IDE operations. Use CLI headless for bounded, version-pinned phases only after the setup checks. Keep all project changes in a disposable working copy with protected recovery material.

Do not use “trust everything” as the solution to this product's no-deletion requirement. If the user later chooses broad trust for a disposable environment, record exactly which data remain exposed and which are protected; do not describe it as host-wide full access without risk.
