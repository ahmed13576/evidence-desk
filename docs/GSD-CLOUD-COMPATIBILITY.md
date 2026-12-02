# Evidence Desk Kiro cloud compatibility adapter

## Root cause and scope
The publication combined Kiro-adapted skills/workflows from the local GSD fork with the official @opengsd/gsd-core 1.19.0 command engine. Its capability registry, alias manifest, labels and model-runtime validation omit Kiro. The retained kiro marker therefore caused GSD_UNKNOWN_RUNTIME during planning initialization. This was a cloud packaging defect, not a user approval problem.

This project patch registers the Kiro capability descriptor derived from the local fork (MIT tooling provenance in THIRD-PARTY-NOTICES.md), adds aliases and the Kiro display label, and recognizes Kiro in model configuration validation. It retains upstream runtime-identity; the engine now has this documented local patch and must not be described as byte-identical upstream. No runtime is relabelled Claude. No unknown-runtime guard is disabled.

The descriptor deliberately omits the fork's unverified headless orchestratorExec command, including its trust-all-tools flag. No installer, permission writer or headless CLI functionality is certified by this patch. Existing Markdown agents/skills are already installed. GSD hooksSurface none describes the installer, not the separately imported project hooks.

Project configuration explicitly sets runtime kiro, model_profile inherit and resolve_model_ids omit: Kiro selects the actual session/agent models. Do not interpret omitted model IDs as proof of model quality or invent model names. commit_docs true is the authorized cloud-session resumption policy, not a change to the local fallback preference. Preserve these keys if merging other config.

## Verification
Run from repository root: node test/gsd-kiro-compatibility.cjs
This uses a retained disposable fixture with project agents and planning documents. It checks Kiro paths/label/slash syntax, unknown-runtime refusal, native planning initialization for phases 1-7, omitted researcher/planner/checker IDs, agent discovery, identity and phase-zero exclusion. The test passed on Windows Node 24.14.1. The two starter replay tests also passed. Linux sandbox execution and actual native planning-agent dispatch remain mandatory follow-up checks, not implied by this local result. **[Superseded: the Linux run and planning-agent dispatch were done in the Phase 00 sections below; execute, agent verification and code review were not.]**

Phase 00 stays a documented product/design preflight. Do not renumber phases or claim native phase-zero execution. A successful init command is metadata initialization, not completion of the GSD planning workflow.

## Maintenance
The patch touches the vendored registry export, runtime label table, alias manifest and model-runtime set, plus a separate descriptor JSON. Regeneration or upgrade of upstream artifacts can overwrite it: reapply intentionally and rerun regression checks. Do not run the installer to regenerate agents or alter the local Kiro home. Preserve the repository patch and record its revision in Phase 00 evidence.

## Linux sandbox verification and limits (Kiro Web session, 2026-12-02)
Added by the Phase 00 cloud session. The text above is Codex's and is unchanged. Results and commands: `.planning/phases/00-product-and-interaction-contract/00-VERIFICATION.md`.

**Verified on Linux, Node 24.22.1:** `node test/gsd-kiro-compatibility.cjs` passes after one test-environment correction (below). Fresh-process `init plan-phase` for phases 1–7 exits 0 with no stderr, `agent_runtime: kiro`, empty model fields and no Claude model ID. `GSD_RUNTIME=evidence-unknown-runtime` is still refused. `roadmap.analyze` reports phases 1–7 with no checkbox conflict.

**Test correction.** The delivered test failed on Linux with all 35 agents listed as missing, and also reported phase 0 as found. GSD only reads project agents when `.kiro/gsd-file-manifest.json` exists, else it reads the global `~/.kiro/agents`, which exists on the Windows machine and not in the cloud sandbox. The test now sets `GSD_AGENTS_DIR` to its fixture copy of the project agents. It also leaves `phases/00-*` out of the fixture, because phase 0 is reserved only while no such directory exists. Both changes touch only `test/gsd-kiro-compatibility.cjs`. The Windows result was therefore not exercising project-agent discovery.

**Fragility measured (fresh fixtures).** The "no Claude model IDs" guarantee depends on `.planning/config.json`:
| Config | researcher / planner / checker model |
|---|---|
| shipped (`runtime kiro`, `resolve_model_ids omit`, `model_profile inherit`) | empty, empty, empty |
| file missing | `sonnet`, `opus`, `sonnet` |
| only `{"runtime":"kiro"}` | `sonnet`, `opus`, `sonnet` |
| `model_profile: quality` | `opus`, `opus`, `sonnet` |
| `GSD_RUNTIME=kiro`, no config file | `sonnet`, `opus`, `sonnet` |
| `{runtime: kiro, model_profile: inherit}` without `resolve_model_ids` | the literal string `inherit` three times |
`resolve_model_ids: omit` is the load-bearing key; quality plus omit also gives empty strings.
So `config.json` is a required part of the patch, not an optional file. Anything that recreates or replaces it must keep the three keys. The `kiro-cli` alias is registered, but the config validator warns that `runtime: "kiro-cli"` is an unknown value, so use `kiro`.

**Provenance and maintenance limits.**
- `evidence-kiro-capability.json` states `version: 1.19.0` and `engines.gsd >=1.6.0`. Those describe the engine it patches, not the local fork (`@aslan_z/gsd-core-kiro`) it was derived from. No fork version is recorded in the descriptor.
- Its top-level keys differ from the shipped codex descriptor: it has no `reviewer` or `config` object, and its runtime block has no `hookEvents` or `orchestratorExec`. The `orchestratorExec` omission is deliberate. The effect of the missing `reviewer` and `config` objects on review-lane and config features was not tested.
- **Correction to an earlier statement here:** the script `scripts/validate-registry.cjs` checks `docs/registries/*.json`, which this repo lacks. But the engine's own `capability-validator.cjs` does exist, and `validateCapability(runtimes.kiro)` returns four errors beyond the harmless folder-name one that every runtime gets in this call shape: the converters `convertClaudeCommandToKiroSkill` and `convertClaudeAgentToKiroAgent` are not known converter names (independent reviewer finding A01, reproduced by the orchestrator). ~~Setting those four `converter` fields to `null` would make the descriptor pass.~~ **[Corrected below, variant B: it passes the validator only. Layout resolution then throws for skills, so nulling is not a repair.]** Init, query and dispatch paths do not resolve converters, so every command run this session works. An installer or artifact-layout path would throw `Unknown converter`. This was not changed, because it alters Codex's descriptor; the owner or Codex decides.
- The patch appends to a generated registry file and edits three other runtime tables. A regenerate or upgrade of `gsd-core` overwrites it silently. The regression test is the only guard. Reapply deliberately and rerun it.
- Existing agent frontmatter: `gsd-verifier`, `gsd-code-reviewer` and `gsd-code-fixer` had an unquoted `@mcp` that is invalid YAML. They are fixed here in the repository. The personal cloud bundle still has the invalid files. Until it is corrected and a new session starts, these three agents are not dispatchable (observed: "not registered").
- `validate.health` still reports W010 in the cloud sandbox because there is no global `~/.kiro/agents`. Project agents resolve through `GSD_AGENTS_DIR` or a manifest only.
- `hostIntegration.dispatch.isolation` is `orchestrator-worktree` while the descriptor has no `orchestratorExec`. The code reads that as isolation `none` with a null exec, and a source comment says some execute-phase flows treat a null exec as fatal after a worktree exists. `query dispatch-isolation` returned `orchestrator-worktree` without error in a scratch copy, but no execute-phase wave was run. Check this before any Phase 01+ execution. **[Mitigation added in the Phase 00 completion run: `.planning/config.json` sets `parallelization: false`, which `init execute-phase` reports and the test asserts. Isolation itself is still unexercised.]**
- Overwrite paths: re-vendoring or replacing `gsd-core/` from npm, or copying `scripts/` or `lib/` from upstream. The registry generator reads `capabilities/<id>/capability.json`, which this repo does not have, so a regenerate here is unlikely to reproduce the registry at all. The only detector is the compatibility test.
- The derived registry tables (`bySkill`, `byAgent`, `profileMembership`, `requiresClosure`) are not updated for kiro. `profileMembership` also lacks the other runtimes, so this matches shipped behaviour.
- The descriptor's `version: 1.19.0` and `engines.gsd >=1.6.0` follow the engine's version convention. They do not identify the local fork (`@aslan_z/gsd-core-kiro`), whose package, version and commit are not recorded in the repository, so "derived from the local fork" cannot be checked from here. THIRD-PARTY-NOTICES.md names only the engine, the diagram skill and the cloud CLI repair; it has no fork notice.
- Success of `init` is metadata initialization. This session did not run a native `/gsd-plan-phase`, `/gsd-verify-work` or `/gsd-code-review` end to end, since that would start work on a later phase.

## Phase 00 completion run (2026-12-02): supported boundary, converter analysis, provenance
Added by the Kiro Web cloud session. Codex's text above is unchanged. Evidence: `.planning/phases/00-product-and-interaction-contract/00-VERIFICATION.md`, `evidence/mutation-check.output.txt`, `test/gsd-kiro-compatibility.cjs`.

### What this patch is certified to do, and what it is not
**Supported (each observed on Linux Node 24.22.1 with an empty HOME, no personal `~/.kiro`):** `runtime-identity`; `query roadmap.analyze` for phases 1 to 7; `init plan-phase`, `init verify-work` and `init execute-phase` returning metadata with `agent_runtime kiro` and empty model IDs; dispatch of the named agents that the platform registers (`gsd-planner`, `gsd-plan-checker` observed in a scratch GSD project). **Which copy of the definition the platform loaded was not established**: the repo copy and the personal copy of those two agents are byte-identical, so the observation cannot tell them apart; native `verify plan-structure`, `verify phase-completeness` and `phase-plan-index`; the scaffold verb creating a phase folder.
**Not supported, not certified:** installation of skills or agents (artifact staging throws, see below); `orchestrator-worktree` isolation and parallel execution waves (declared in the descriptor, never exercised, `dispatch-capacity` reports 1); headless `kiro-cli` orchestration (no `orchestratorExec`, deliberately); a descriptor that passes the engine's own validator; any claim that the vendored engine is byte-identical to or certified by upstream.
**An `init` success is metadata only.** A scratch project showed the planning loop working through named agents. That is the only end-to-end workflow observed. No execute, verify-by-agent or code-review stage was run end to end.

### The converter question, answered with experiments
The descriptor names two converters, `convertClaudeCommandToKiroSkill` and `convertClaudeAgentToKiroAgent`. The engine's allowlist (`VALID_CONVERTER_NAMES` in `capability-validator.cjs`) does not contain them, and the engine exports no function with those names. Three variants were run against the real validator and the real layout code:
| Variant | Validator | `resolveRuntimeArtifactLayout` | Staging |
|---|---|---|---|
| A. current (fork names) | 4 errors, "not a known ConverterName" | resolves | **throws** `Unknown converter ... refusing to dispatch`, writes nothing |
| B. all `converter: null` | passes | **throws** `skills entry ... has converter=null (converter is required for skills)` | not reached |
| C. skills use `convertClaudeCommandToClaudeSkill`, agents `null` | passes | resolves | runs, but emits the **wrong artifacts** |
Variant C was compared with the committed Kiro adapters. The Claude converter output lacks the `<kiro_skill_adapter>` block and keeps Claude frontmatter fields, and an identity copy of an agent keeps Claude tool names (`Read, Write, Edit...`) where the committed Kiro agent has `["read", "write", "shell", "web", "@mcp"]`. So **no converter substitution is correct**. `null` is valid for agents and invalid for skills, so nulling everything only moves the failure from the validator to the layout code. The correct state, adopted here, is to leave the descriptor as Codex wrote it, **declare installation unsupported**, and pin that state in the test so it cannot be "fixed" silently. A real fix means writing Kiro converters in the engine, which is new installer work and is not authorized.

### Test coverage added in this run (`test/gsd-kiro-compatibility.cjs`)
Clean `HOME` with no `.kiro`; the default no-override path reports 35 agents missing (documented limit) and the `GSD_AGENTS_DIR` path reports none; config mutations with observed expectations (missing config gives `sonnet`/`opus`/`sonnet`, `inherit` alone gives the literal string `inherit`, `resolve_model_ids: omit` is the load-bearing key, `runtime: claude` is silently accepted so the repo config is asserted to be `kiro`); unknown-runtime refusal; the validator pin (exactly the four known errors); the artifact-layout refusal pin. Nine adapter mutations (M1–M8, M10), two UI mutations and two hook-helper mutations (`evidence/mutation-check.sh`; M0, M9, U0, U3, H0, H3 are unmutated baselines). The script lists the breakages it does not cover show each guard failing when its target is broken.
**A guard that does not hold everywhere.** With `GSD_AGENTS_DIR` set, `GSD_RUNTIME=bogus` and a project config `runtime: bogus` are **not refused**: the process exits 0 and echoes the unknown runtime with empty model fields. The refusal only holds on the default path. Sessions that export `GSD_AGENTS_DIR` (the recommended workaround for the missing global `~/.kiro/agents`) lose that guard. The test pins both behaviours, on all three init paths (`plan-phase`, `execute-phase`, `verify-work`).

**Preferred way to resolve project agents (not adopted, owner decision).** A project file `.kiro/gsd-file-manifest.json` containing `{"version":"1","files":{}}` makes GSD read `.kiro/agents` and keeps the unknown-runtime refusal. The test exercises it in a fixture copy only: `agents_installed true`, no missing agents, `bogus` refused on all three init paths. It has not been tested with the installer or with real dispatch, and committing it adds a file to the repository, so it is left to the owner.

### Provenance and maintenance, as far as the repository can show
- Descriptor `version: 1.19.0` and `engines.gsd: >=1.6.0` follow the engine's convention. They do not identify the local fork `@aslan_z/gsd-core-kiro`, whose package, version and commit are not in the repository. "Derived from the local fork" cannot be verified from here.
- Four files carry the patch (`capability-registry.cjs` tail, `model-catalog.cjs` tail, `runtime-name-policy.cjs` label, `runtime-aliases.manifest.json`) plus the descriptor JSON and `.planning/config.json`. Replacing `gsd-core/` from npm, or copying `lib/` or `scripts/` from upstream, removes them. The test names the missing layer. Rerun `node test/gsd-kiro-compatibility.cjs` after any such change.
- The registry generator reads `capabilities/<id>/capability.json`, which this repository lacks, so a regenerate here would not reproduce the registry. The registry's own derived tables (`bySkill`, `byAgent`, `profileMembership`, `requiresClosure`) are not updated for kiro.
- No local Windows file, junction or Kiro home was read or changed by this work.
