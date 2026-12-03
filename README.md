# Evidence Desk — Kiro cloud edition

Start with [CLOUD-START.md](CLOUD-START.md). The guides below retain local planning history; the cloud adapter supplies portable paths and session-specific execution instructions. Expanded features remain planned until implemented and verified.

# Inspection Replay Lab

A browser-based inspection data review desk. Open a point's thickness history, trace measurements to the source, and prepare a question for the next shift. A fictional worked example demonstrates how source-backed corrections resolve contradictions in a register.

## Run locally

Use Node 24 or newer. From this folder run `npm test`, then `npm start` and open http://127.0.0.1:4173. No dependency install or key is needed. The server binds to loopback and exposes an explicit list of public resources. The interface needs a browser with Web Crypto (loopback or HTTPS).

- **Replay example** shows the original source table, 24 selectable import orders, a deliberately flawed last-entry rule and a separate fictional amendment. Compare both source links and download every run. Only the four-row demonstration uses exhaustive permutations.
- **Point register** opens a licensed public sample of 420 dated UT readings from WBT-S6. Choose a grid location to view its history in chronological order. Type a question for the next shift and download a JSON handoff with the reading IDs, subset source rows, dated measurements, question, and source digest. Switching points preserves questions during that page visit. Download before leaving the page.
- The shipped viewer uses a pinned, known-format CSV. General user-uploaded spreadsheets, editable review events, persistent case storage, and FlawCheck-compatible export are future spec tasks. The point handoff JSON is an evidence file.

## Planning revision: Evidence Desk

The expanded direction is a connected inspection evidence workspace: compare register revisions, investigate a changed point, request a field response, review the return and restore a reproducible handoff. **Status 2026-12-03:** Phase 01 (receive and recover a case) is implemented and verified in a cloud sandbox: run `npm run build`, then `npm start`, and open http://127.0.0.1:4173/desk. It imports one supported CSV with explicit mapping, units and context, saves it locally in IndexedDB, and reopens it. Comparing revisions, review decisions, field requests, handoff export and restore, and FlawCheck are not built. The starter replay and register pages are unchanged. Native dialog, zoom, print, screen reader and touch checks and owner acceptance testing have not been done. See `.planning/phases/01-receive-and-recover-a-case/01-VERIFICATION.md`.

## Where to start

| File | Use |
|---|---|
| [Field product plan](docs/FIELD-PRODUCT-PLAN.md) | Six connected capabilities, three signature interactions, release/pilot scope and impact hypotheses |
| [Design contract](docs/DESIGN-CONTRACT.md) | Apple directness, Emil motion decisions, screen/state contracts and frontend finish gates |
| [GSD roadmap](.planning/ROADMAP.md) | Phases, dependencies, requirement ownership and evidence gates |
| [Agent orchestration](docs/AGENT-ORCHESTRATION.md) | Existing GSD roster, delegation contracts and integration rules |
| [Kiro autonomy proposal](docs/KIRO-AUTONOMY-PLAN.md) | Actual installation context, scoped permissions, headless distinction and no-deletion limits |
| [Adversarial plan review](docs/PLAN-REVIEW.md) | Changes, tradeoffs and residual risks |
| [Kiro runbook and prompts](docs/KIRO-RUNBOOK.md) | Open this folder in the IDE, refine the spec, run the first feature, inspect the hook, review independently and gather genuine evidence |
| [Kiro feature specification](.kiro/specs/inspection-replay-lab/requirements.md) | Acceptance requirements with sibling design and task files |
| [FlawCheck integration](docs/INTEGRATION.md) | File contract, unit and identity mapping, compatibility tests, long-term ownership |
| [Data and field exercises](docs/DATA-AND-FIELD-WORKFLOWS.md) | Dataset licensing, checksums, reproducible extraction and a second independent ultrasonic dataset |
| [Submission scope](docs/SUBMISSION.md) | Prior work and tool attribution, judging journey and packaging |

## Opening prompt in Kiro IDE

> Read the Execution policy section of .planning/STATE.md first. It is the only statement of what is authorized. Then read the planning prompt in docs/KIRO-RUNBOOK.md. Use the existing Kiro GSD skills and agents under LOCAL_KIRO_HOME to refine this Evidence Desk milestone without executing implementation. Read the product, design and orchestration contracts; align the native GSD draft inputs and Kiro spec. Preserve the current starter and system setup. Return the reviewed Phase 00 plan and explicit acceptance gates. Do not write application code, change permissions, install dependencies or deploy.

## Licenses

The starter code uses the MIT license under the same copyright name as the owner's FlawCheck repository. The public data retain their separate CC BY 4.0 attribution. Review ownership and license selection before publishing. All application code here was scaffolded for this project. The upstream MIT license text was reused. No production module or existing private Kiro configuration from FlawCheck is included.
