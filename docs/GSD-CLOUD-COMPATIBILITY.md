# Evidence Desk Kiro cloud compatibility adapter

## Root cause and scope
The publication combined Kiro-adapted skills/workflows from the local GSD fork with the official @opengsd/gsd-core 1.19.0 command engine. Its capability registry, alias manifest, labels and model-runtime validation omit Kiro. The retained kiro marker therefore caused GSD_UNKNOWN_RUNTIME during planning initialization. This was a cloud packaging defect, not a user approval problem.

This project patch registers the Kiro capability descriptor derived from the local fork (MIT tooling provenance in THIRD-PARTY-NOTICES.md), adds aliases and the Kiro display label, and recognizes Kiro in model configuration validation. It retains upstream runtime-identity; the engine now has this documented local patch and must not be described as byte-identical upstream. No runtime is relabelled Claude. No unknown-runtime guard is disabled.

The descriptor deliberately omits the fork's unverified headless orchestratorExec command, including its trust-all-tools flag. No installer, permission writer or headless CLI functionality is certified by this patch. Existing Markdown agents/skills are already installed. GSD hooksSurface none describes the installer, not the separately imported project hooks.

Project configuration explicitly sets runtime kiro, model_profile inherit and resolve_model_ids omit: Kiro selects the actual session/agent models. Do not interpret omitted model IDs as proof of model quality or invent model names. commit_docs true is the authorized cloud-session resumption policy, not a change to the local fallback preference. Preserve these keys if merging other config.

## Verification
Run from repository root: node test/gsd-kiro-compatibility.cjs
This uses a retained disposable fixture with project agents and planning documents. It checks Kiro paths/label/slash syntax, unknown-runtime refusal, native planning initialization for phases 1-7, omitted researcher/planner/checker IDs, agent discovery, identity and phase-zero exclusion. The test passed on Windows Node 24.14.1. The two starter replay tests also passed. Linux sandbox execution and actual native planning-agent dispatch remain mandatory follow-up checks, not implied by this local result.

Phase 00 stays a documented product/design preflight. Do not renumber phases or claim native phase-zero execution. A successful init command is metadata initialization, not completion of the GSD planning workflow.

## Maintenance
The patch touches the vendored registry export, runtime label table, alias manifest and model-runtime set, plus a separate descriptor JSON. Regeneration or upgrade of upstream artifacts can overwrite it: reapply intentionally and rerun regression checks. Do not run the installer to regenerate agents or alter the local Kiro home. Preserve the repository patch and record its revision in Phase 00 evidence.
