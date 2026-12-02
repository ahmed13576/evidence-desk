# Kiro runbook — explicit GSD delivery
Planning revision: 2026-12-01. **What is currently authorized is stated only in the "Execution policy" section of .planning/STATE.md.** This document contains execution prompts; their presence does not authorize code, installations, permission edits, paid requests or deployment.

## One source of truth
- Product intent: FIELD-PRODUCT-PLAN.md. Design bar: DESIGN-CONTRACT.md.
- Acceptance requirements/design/tasks: root .kiro/specs/inspection-replay-lab/.
- Delivery order and status: root .planning/ROADMAP.md and STATE.md.
- Decisions: .planning/DECISIONS.md. Requirements-to-phase index: .planning/REQUIREMENTS.md.
- Per-phase evidence: .planning/phases/NN-name/ with CONTEXT.md, PLAN.md, REVIEW.md, VERIFICATION.md, SUMMARY.md and LEARNINGS.md as those activities actually occur.
- Agent delegation: AGENT-ORCHESTRATION.md. Permissions setup proposal: KIRO-AUTONOMY-PLAN.md.

## Use the installed GSD integration
Read-only inspection confirmed Kiro IDE 1.4.154, the Kiro-adapted gsd-autonomous/gsd-plan-phase skills, the GSD runtime and named agents under LOCAL_KIRO_HOME. The installed adapter recognizes /gsd-autonomous and /gsd-plan-phase and delegates to named GSD agents. Use this existing orchestrator; do not install a second framework.

The supplied Markdown is a draft milestone input, not a claim that native GSD initialization/phase discovery has passed. Before the first native run, reconcile PROJECT/REQUIREMENTS/ROADMAP/STATE with the installed templates and configuration schema, preserve this plan, set the user's no-planning-commits preference, and verify that the runtime discovers the intended phases. Do not auto-execute while doing that planning bootstrap. If the adapter/runtime cannot load, report the missing dependency and remain in planning; do not silently label a manual imitation as native GSD.

The machine-specific record is LOCAL_KIRO_STORAGE/KIRO-SETUP-GROUND-TRUTH.md. The two C: junctions must keep resolving to the expected D: homes. Do not relocate, recreate, clean or upgrade that installation as part of product work.

Kiro's native Feature Spec is the requirements/design/task interface. Use its spec review, task execution and hook UI where available, then record actual evidence in the phase folder. Keep one authoritative spec, not a competing generated copy. [Kiro specs](https://kiro.dev/docs/specs/) · [Steering](https://kiro.dev/docs/steering/)

## Planning prompt — safe to use now
> Act as the planning orchestrator for Inspection Replay Lab's Evidence Desk. Stay within the scope in the Execution policy section of .planning/STATE.md. For a planning-only task that means no application code, runtime configuration, permission changes, dependency installation, paid calls or deployment. Read README, the product plan, DESIGN-CONTRACT, AGENT-ORCHESTRATION, KIRO-AUTONOMY-PLAN, .planning/STATE, ROADMAP, DECISIONS, REQUIREMENTS, and the existing Kiro spec. Inspect the starter without treating planned features as implemented.
>
> Use the installed GSD planning skills without enabling auto-execution. Refine the spec and GSD plan in place around one complete case lifecycle: compare revisions, trace source evidence, request a field response, review the return, issue and restore a reproducible handoff. Preserve the P-17 24-order invariant and the separately attributed WBT-S6 sample. Define screen states, domain rules, failure examples and phase exit evidence before implementation. Include the Apple direct-manipulation principles, Emil frequency-based motion rules and frontend reference/finish gates in DESIGN-CONTRACT.
>
> Challenge scope, identity assumptions, missing-data semantics, stale review decisions, false readiness claims and local-storage recovery. Use a focused design or domain reviewer only when useful; follow the orchestration limits. Record decisions and open risks. Return the smallest coherent release slice, later pilot scope, remaining inputs and a reviewable Phase 00 plan. Stop before implementation.

## Future execution authorization
Once the owner explicitly authorizes implementation, the orchestrator records that instruction's scope in STATE.md and begins the next unchecked phase. Do not repeatedly ask for approval for ordinary actions inside that scope. External publication, paid providers, host permissions and production integration remain separate unless already authorized. A specific OS or tool rejection must be reported accurately, not retried through a different execution route.

## Future implementation master prompt
> Act as the GSD delivery orchestrator for the explicitly authorized phases of Inspection Replay Lab's Evidence Desk. Read .planning/STATE.md first, then ROADMAP, DECISIONS, REQUIREMENTS, the active phase artifacts, the Kiro spec, DESIGN-CONTRACT and AGENT-ORCHESTRATION. Verify the actual branch and dirty files before work. Record the authorization and preserve user changes.
>
> Execute one phase at a time through: context → targeted research → plan → adversarial plan check → implementation → verification → independent review → repair/reverify → summary/learnings → next phase. Use the installed Kiro GSD adapter and native Kiro specs/task interface together. The top-level GSD orchestrator owns phases and delegates to the installed named agents; Kiro specs own feature acceptance. Do not run a competing autonomous loop. On an unavailable runtime, stop native execution and record the dependency.
>
> Before coding each slice, state its user outcome, requirement IDs, dependencies, owned files, explicit out-of-scope items, acceptance examples and expected evidence. Keep source bytes immutable, identity separate from values, corrections append-only, and inspection safety decisions outside this product. Build visible end-to-end slices; do not complete all backend tasks before testing the user's workflow.
>
> Work on a phase branch from the verified local baseline. Use at most two specialist agents when independent work or fresh review warrants it. Assign non-overlapping files and an explicit task contract; only the orchestrator updates shared status or integrates changes. Have a fresh reviewer inspect domain integrity and each substantial UI slice. Do not delegate trivial edits.
>
> Implement the product's linked changes/history/source/decision desk and field return loop according to DESIGN-CONTRACT. Do not substitute a generic dashboard or add decorative features. Keyboard actions and repeated navigation stay instant; gesture motion is interruptible and has a non-gesture alternative.
>
> Run only commands that actually exist. Add the phase's required checks before relying on them. Exercise the app in Chrome DevTools MCP or Playwright by selecting files and using controls. Record expected/actual results, exit codes, screenshots, tested revision, skips and limitations. Test reduced motion, narrow screens, keyboard focus, native zoom, print/export and recovery when the phase affects them.
>
> A phase finishes only after matching acceptance checks and the design finish gate pass, review findings have dispositions, and all blocking defects are repaired and reverified. Add SUMMARY and LEARNINGS with evidence links; update task checkboxes and STATE together. Do not call automated checks owner UAT or a formal security phase. Do not claim a Kiro hook fired until its actual output was captured.
>
> Continue within the authorized phase range. Stop at a missing external decision, failed protection boundary, unavailable required input or exhausted agreed run budget; record the exact next action and affected gate. Do not silently widen scope or reclassify a blocker as passed.

## Per-phase procedure
| Step | Required artifact/action | Exit condition |
|---|---|---|
| Resume | Read STATE, inspect branch/diff and last verification revision | Known baseline; no accidental overwrite |
| Context | CONTEXT: user job, scope, decisions, unresolved inputs | Enough information for the slice; assumptions explicit |
| Plan | PLAN: 2–4 cohesive tasks, requirement IDs, dependencies, ownership and test cases | Independent plan challenge on risky phases; concrete acceptance |
| Implement | Native Kiro spec task + focused branch changes | User workflow executable, not merely component inventory |
| Verify | VERIFICATION: command/results and browser evidence at exact revision | All required checks pass or phase remains open |
| Review | REVIEW: reproducible findings with severity, requirement, impact and disposition | No unresolved blocking correctness/security/data-loss/accessibility defect |
| Repair | Focused fix, affected tests and browser recheck | Reviewer checks the actual final diff |
| Close | SUMMARY, LEARNINGS, task/STATE updates | Evidence agrees with completed status |

Security and UI reviews are required where relevant. A review does not become a “formal GSD secure-phase” result by using the filename; run the installed workflow if later required, or explicitly state the manual review scope.

## Task prompt
> Execute only phase [NN], task [ID] under the recorded implementation authorization. Read its PLAN and cited requirements. Report baseline and owned files, implement acceptance examples, verify through the user interface where relevant, and return the diff summary, actual results, evidence paths and open issues. Do not integrate branches, change permissions, publish, or mark the phase complete yourself.

## Adversarial review prompt
> Review phase [NN] at revision [SHA] independently against requirements and DESIGN-CONTRACT. Attempt wrong-asset association, changed mapping, stale correction, absent-vs-deleted confusion, duplicate return, partial storage write, corrupt restore, inaccessible control and misleading handoff readiness. Find concrete failures, not stylistic preferences. For UI review use Before | After | Why plus evidence. Report severity, reproducible steps, affected requirement, fix expectation and residual risk. Return PASS, NEEDS_CHANGES or BLOCKED. Do not edit product files during review.

## Resume/handoff prompt
> Resume from .planning/STATE.md and the active phase's actual artifacts. Reconcile recorded revision with current Git state. Distinguish implemented, verified and proposed work. Continue the first incomplete authorized task; do not repeat completed paid checks or pretend earlier evidence covers a changed build. If implementation is still unauthorized, remain planning-only.

## Hooks and actual Kiro evidence
The starter contains edit and optional post-task hook drafts. Before relying on them, check installed Kiro schema/version, inspect trigger/action scope and observe a real invocation. Avoid duplicate concurrent test runs and hooks that recursively modify their own trigger files. Proposed hook responsibilities: targeted domain checks after logic edits; phase verification after task execution; evidence reminder at handoff. Native hooks are an aid, not a substitute for the finish gate.

Keep a KIRO-EVIDENCE record only after real Kiro work occurs: date, installed version, task/spec change, commit, output, decision or defect surfaced and screenshot where appropriate. This plan and starter were prepared with an external AI coding assistant; do not attribute that work to Kiro. Capture a genuine Kiro contribution with a before/after defect and its regression test. [Kiro hooks](https://kiro.dev/docs/hooks/)

## Stop/resume discipline
Before ending an unfinished session, record phase/task, baseline/revision, dirty files, tests already run, precise blocker and next action in STATE. No fake completion or busy retry loop. Questions about one blocked task do not stop independent authorized work. A deadline cut changes scope openly and never converts an untested feature into a completed one.

## Native GSD invocation map for this installation
These names were found in the local Kiro skills directory; none was executed in this planning pass.

| Stage | Installed skill to use | Boundary |
|---|---|---|
| Context | /gsd-discuss-phase | Existing user decisions stay locked; ask only unresolved material questions |
| UI contract | /gsd-ui-phase | Feed DESIGN-CONTRACT; no generic-dashboard substitution |
| Plan | /gsd-plan-phase | Invoke for the selected initialized phase, without auto-execute; gsd-planner + gsd-plan-checker |
| Execute | /gsd-execute-phase | Only after implementation authorization |
| Review | /gsd-code-review, /gsd-secure-phase, /gsd-ui-review | Run matching installed workflows; report formal results only after actual execution |
| Verify | /gsd-verify-work | Distinguish agent-run browser checks from actual owner UAT |
| Learn | /gsd-extract-learnings | Extract from completed phase artifacts, not planned outcomes |
| Milestone | /gsd-audit-milestone | Audit acceptance and cross-phase evidence before completion |
| Handoff | /gsd-pause-work, /gsd-resume-work | Preserve no-hard-delete and no-planning-commit instructions |

After bootstrap and explicit implementation authorization, a bounded entry such as **/gsd-autonomous --from 1 --to 6** is supported by the installed skill. Phase 00 is the design/planning preflight; use the actual phase IDs reported by initialized runtime. Do not start an unbounded autonomous run that automatically enters the external-input pilot.

Reconcile artifacts rather than maintaining duplicate task lists: Kiro task TNN maps to GSD phase NN and generated plan IDs; GSD plan completion and Kiro acceptance must agree before the phase is closed. Native workflows may use NN-01-PLAN.md/NN-01-SUMMARY.md rather than the illustrative short names above; retain their actual naming and index those files in STATE.

## Boundaries on native workflow defaults
The scope recorded in the Execution policy section of STATE.md overrides any skill default that auto-executes or commits. Preserve no-hard-delete. Planning commits: cloud sessions commit on the session branch, and the local fallback does not (see STATE). Do not let milestone cleanup remove files, archives or branches automatically; record a reversible archive proposal instead. Read the selected installed skill's actual flags before invocation and never use a gate-skipping flag to force completion.
