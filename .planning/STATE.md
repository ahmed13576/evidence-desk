# Inspection Replay Lab state
Updated: 2026-12-02 (Kiro Web cloud session, second Phase 00 pass). **Status: Phase 00 open. Reviews done (round 3 fixes unreviewed); waiting on owner gates.**
Mode: PHASE 00 ONLY (cloud authorization below)
Milestone: Evidence Desk — closed inspection evidence lifecycle
Baseline: main @ 79e42716da5a23c5e355fd75c03e64166f70e1c0 (earlier local baseline 651a6b6 is historical)
Session branch: kiro/phase-00-planning (not merged to main). Includes Codex compatibility patch ce7561e via merge 290d1c8.
Tested/final revision: the SHA reported with the final status message. A commit cannot contain its own hash, so STATE names the **last committed SHA before this file's final edit** in the "Revision log" below.
Current phase: 00 — product and interaction contract. **Open**; see "Open gates".

## Authorization recorded
1. 2026-12-02 first instruction: execute only Phase 00; planning/design artifacts only; commit on a session feature branch.
2. 2026-12-02 follow-up: complete and verify all Phase 00 gates only; Phase 01+ stays stopped. Publish only `kiro/phase-00-planning` to origin (no main update, force-push, deletion or deployment); if a safety check rejects it, record the exact refusal and stop that action. Incorporate ce7561e; do not set runtime claude; never run an installer or change permissions; no application implementation.
Phase-1 `init` calls were read-only metadata and are not authorization to plan Phase 01. Cloud-only: commit_docs true; the local fallback preference is unchanged.

## Revision log
| SHA | What |
|---|---|
| 79e4271 | Baseline (main) |
| d7ba4c5, 93df03f | Pass 1: preflight, contracts, first review |
| ce7561e → 290d1c8 | Codex compatibility patch, merged |
| e2182cb | Pass 2 review candidate (what rounds 2a and 2b reviewed) |
| 25b10b4 | Fixes for N01–N16 and A01–A09; what round 3 reviewed |
| final commit | Fixes for R01–R09 (not re-reviewed); the SHA reported to the owner in the final status message |

## What exists (evidence in 00-VERIFICATION.md and 00-EXIT-MATRIX.md)
Verified on Linux Node 24.22.1: compatibility test, starter tests, `init` metadata for phases 1–7 with no Claude model IDs, unknown-runtime refusal, roadmap analysis, embedded shim resolution, 148/148 references. Found and fixed: two Linux-only failures in the delivered test; three agent files with invalid YAML. Measured: the no-Claude-ID guarantee depends on `.planning/config.json` (now asserted by the test, with mutation checks). Observed: the PostFileSave hook firing three times, its action failing (wrong cwd). Browser: five widths, keyboard, reduced motion, glyph, contrast on Node 24. Reference pair proposed. Exit matrix built. Three independent reviews (see 00-REVIEW.md).

## Artifacts (phases/00-product-and-interaction-contract/)
00-CONTEXT, 00-PREFLIGHT (first pass, historical), 00-VERIFICATION, 00-LIFECYCLE-CONTRACT, 00-LAYOUT-ALTERNATIVES, 00-DESIGN-REFERENCES, 00-EXIT-MATRIX, 00-01-PLAN, 00-REVIEW and three raw reports, evidence/. Also docs/DESIGN-CONTRACT.md (Phase 00 section), docs/KIRO-EVIDENCE.md, docs/GSD-CLOUD-COMPATIBILITY.md (limits appended), REQUIREMENTS.md, DECISIONS.md D15–D24, ROADMAP.md, PROJECT.md, spec tasks.md (T00 notes, **unchecked**) and design.md.

## Open gates (each is in 00-EXIT-MATRIX.md §H with its closing action)
1. **Reference screens (owner):** approve, replace or reject the proposed pair; and commit a licence-checked screenshot or waive that sub-duty.
2. **Interactive prototype gate:** layouts compared on paper only; a rendered prototype is not permitted in Phase 00 and is assigned to Phase 02. The owner decides whether Phase 00 may close with that deferred in writing.
3. **Deadline (owner):** no date exists in the repo.
4. **Plan shape (owner):** document tasks instead of vertical tasks (A11).
5. **Toolchain (owner, Phase 01 start):** spec says TypeScript/React/IndexedDB/Playwright; repo has none.
6. **Personal agent bundle (owner):** fix three invalid agent files, then verify dispatch in a new session.
7. **Hook (owner):** `npm test` runs from the wrong directory and fails. Not edited.
8. **Adapter (owner/Codex):** descriptor fails the engine validator on four converter names; `orchestrator-worktree` isolation untested; patch is not upstream-certified.
9. **Round 3 fixes (owner):** R01–R09 were fixed after the last allowed review loop and have no independent check. Accept them, or grant one more review pass.
10. **Stale returns (owner question, from round 3 R02):** R7.4 read literally makes every outstanding return stale after any later event (even an unrelated decision). LC §4 keeps that, labels the cause, and lets the reviewer accept after acknowledging it. If you prefer unrelated activity not to make returns stale, that needs an explicit amendment to R7.4 in the spec.

## Not verified
Native Windows dialogs/print, real 200% zoom, screen reader, touch, physical device, Chrome DevTools MCP, headless kiro-cli, end-to-end native /gsd-plan-phase, /gsd-verify-work and /gsd-code-review, dispatch of gsd-verifier/gsd-code-reviewer/gsd-code-fixer, parent/child permission matching, Windows Node 24.14.1 results (Codex's), personal-skill upload completeness, a committed copy of the hook npm logs. Figma and Miro were not used and nothing was repaired.

## Scope boundaries
Standalone repository. No hard deletion, paid call, deployment, installer run, permission edit or application change. Scratch folders `/projects/sandbox/.scratch-gsd` and `.scratch-review` (outside the repo, left in place) hold throwaway copies.

## Completion rule
Check off a task only with matching observed evidence at the tested revision. Kiro spec checkboxes are authoritative; ROADMAP/STATE summarize them. Starter test counts never validate planned features. No SUMMARY or LEARNINGS file is written until Phase 00 actually closes.
