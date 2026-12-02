# Inspection Replay Lab state
Updated: 2026-12-02 (Kiro Web cloud session, second Phase 00 pass). **Status: review candidate, not final.**
Mode: PHASE 00 ONLY (cloud authorization below)
Milestone: Evidence Desk — closed inspection evidence lifecycle
Baseline: main @ 79e42716da5a23c5e355fd75c03e64166f70e1c0 (earlier local baseline 651a6b6 is historical)
Session branch: kiro/phase-00-planning. Includes Codex compatibility patch ce7561e (merge 290d1c8). Not merged to main.
Current phase: 00 — product and interaction contract. **Open**, see "Open gates".

## Authorization recorded
1. 2026-12-02 first instruction: execute only Phase 00; planning/design artifacts only; commit on a session feature branch.
2. 2026-12-02 follow-up: complete and verify all Phase 00 gates only; Phase 01+ stays stopped. Publish only `kiro/phase-00-planning` to origin (no main update, force-push, deletion or deployment). If a safety check rejects it, record the exact refusal and stop that action. Incorporate ce7561e; do not set runtime claude; never run an installer or change permissions; no application implementation.
Phase-1 `init` calls were read-only metadata and are not authorization to plan Phase 01. Cloud-only: commit_docs true; the local fallback preference is unchanged.

## What was done this pass (evidence in VER)
Merged ce7561e cleanly. Found and fixed (test file only) two Linux-only failures in the delivered compat test. Verified on Linux Node 24.22.1 in fresh processes: compat test, starter tests, init phases 1–7 with no Claude model IDs, unknown-runtime refusal, roadmap.analyze. Measured that the no-Claude-ID guarantee depends on `.planning/config.json`. Found 3 agent files with invalid YAML (fixed in repo; dispatch not working this session; personal bundle still bad). Dispatched two read-only probes (gsd-planner, gsd-plan-checker). Observed the PostFileSave hook firing 3 times (its action fails: wrong cwd). Re-ran starter browser checks on Node 24 at 5 widths, with keyboard focus, reduced motion, glyph and contrast checks. Loaded the three design skills and corrected the interaction spec. Reference study proposed (REF). Added missing contract rules (reimport, packet/return/bundle schemas, receiver-limit IDs, bounded permutations, release gates). Built the exit matrix.

## Artifacts (phases/00-product-and-interaction-contract/)
00-CONTEXT, 00-PREFLIGHT, 00-VERIFICATION, 00-LIFECYCLE-CONTRACT, 00-LAYOUT-ALTERNATIVES, 00-DESIGN-REFERENCES, 00-EXIT-MATRIX, 00-01-PLAN, 00-REVIEW (+ 00-REVIEW-RAW), evidence/. Also: docs/DESIGN-CONTRACT.md (Phase 00 section), docs/KIRO-EVIDENCE.md, docs/GSD-CLOUD-COMPATIBILITY.md (limits section appended), REQUIREMENTS.md, DECISIONS.md D15–D24, ROADMAP.md, PROJECT.md (template headings), spec tasks.md (T00 notes, **unchecked**) and design.md.

## Open gates (owner)
1. **Reference screens:** owner must approve, replace or reject the proposed pair in REF.
2. **Interactive prototype gate:** two layouts are compared on paper only. A rendered prototype is not permitted in Phase 00 and is assigned to Phase 02. The owner decides whether Phase 00 may close with that gate deferred in writing.
3. **Deadline:** no date exists in the repo, so the roadmap's "evaluate remaining time after 00" cannot be computed.
4. **Toolchain:** the spec assumes TypeScript/React/IndexedDB/Playwright; the repo has no dependencies. Decide at Phase 01 start.
5. **Personal agent bundle:** correct the three invalid agent files in the personal upload, then start a new session to verify dispatch.

## Not verified
Native Windows dialogs/print, real 200% zoom, screen reader, touch, physical device, Chrome DevTools MCP, headless kiro-cli, native end-to-end /gsd-plan-phase, /gsd-verify-work and /gsd-code-review hand-offs, dispatch of gsd-verifier/gsd-code-reviewer/gsd-code-fixer, parent/child permission matching, Windows Node 24.14.1 results (Codex's), personal-skill upload completeness. Figma and Miro were not used and nothing was repaired.

## Scope boundaries
Standalone repository; nothing outside it touched. No hard deletion, paid call, deployment, publication of main, permission edit or installer run. A scratch folder `/projects/sandbox/.scratch-gsd` (outside the repo) was left in place.

## Completion rule
Check off a task only with matching observed evidence at the tested revision. Kiro spec checkboxes are authoritative; ROADMAP/STATE summarize them. Starter test counts never validate planned features. No SUMMARY or LEARNINGS file is written until Phase 00 actually closes.
