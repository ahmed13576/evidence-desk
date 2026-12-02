#!/usr/bin/env bash
# Phase 00 evidence: proves the guards in test/gsd-kiro-compatibility.cjs fail when the patch is broken.
# Works on a COPY of the repo in a fresh `mktemp -d` directory. Never edits the repo and never deletes anything.
# Usage (from the repo root): bash .planning/phases/00-product-and-interaction-contract/evidence/mutation-check.sh
# NODE defaults to the Node 24 binary used for Phase 00 verification. Output files are created with mktemp too.
# NOT covered by any mutation (a breakage here would pass the test): hostIntegration.dispatch fields, commit_docs, the kiro-cli alias,
# localConfigDir, and a config with an unknown runtime on the default path (the last is asserted, but not mutation-tested).
set -u
NODE="${NODE:-/root/.nvm/versions/node/v24.22.1/bin/node}"
R="$(git rev-parse --show-toplevel)"
M="$(mktemp -d "${TMPDIR:-/tmp}/evidence-mut-XXXXXX")"
OUT="$(mktemp "${TMPDIR:-/tmp}/evidence-mut-out-XXXXXX")"
echo "work copy: $M"
(cd "$R" && tar --exclude=.git --exclude=node_modules -cf - .) | (cd "$M" && tar xf -)
cd "$M" || exit 2
run() { "$NODE" test/gsd-kiro-compatibility.cjs >"$OUT" 2>&1; rc=$?; printf 'exit=%s | %s\n' "$rc" "$(grep -m1 -E 'config.json|unquoted|orchestratorExec|alias manifest|AssertionError.*:' "$OUT" | cut -c1-110)"; }
restore() { cp "$R/$1" "$1"; }
printf 'M0 pristine copy (expect exit=0):   '; run
printf 'M1 config lacks resolve_model_ids:  '; echo '{"runtime":"kiro","model_profile":"inherit"}' > .planning/config.json; run; restore .planning/config.json
printf 'M2 unquoted @mcp in an agent file:  '; sed -i '0,/"@mcp"/s//@mcp/' .kiro/agents/gsd-verifier.md; run; restore .kiro/agents/gsd-verifier.md
printf 'M3 orchestratorExec added:          '; "$NODE" -e 'const f="gsd-core/bin/lib/evidence-kiro-capability.json";const d=JSON.parse(require("fs").readFileSync(f));d.runtime.orchestratorExec={cmd:"x"};require("fs").writeFileSync(f,JSON.stringify(d))'; run; restore gsd-core/bin/lib/evidence-kiro-capability.json
printf 'M4 alias manifest entry removed:    '; "$NODE" -e 'const f="gsd-core/bin/shared/runtime-aliases.manifest.json";const d=JSON.parse(require("fs").readFileSync(f));delete d.kiro;require("fs").writeFileSync(f,JSON.stringify(d))'; run; restore gsd-core/bin/shared/runtime-aliases.manifest.json
printf 'M5 config.json deleted:             '; rm .planning/config.json; run; restore .planning/config.json
printf 'M6 descriptor converters set to null: '; "$NODE" -e 'const f="gsd-core/bin/lib/evidence-kiro-capability.json";const d=JSON.parse(require("fs").readFileSync(f));for(const sc of ["global","local"])for(const e of d.runtime.artifactLayout[sc])e.converter=null;require("fs").writeFileSync(f,JSON.stringify(d))'; run; restore gsd-core/bin/lib/evidence-kiro-capability.json
printf 'M7 skills use the Claude converter:  '; "$NODE" -e 'const f="gsd-core/bin/lib/evidence-kiro-capability.json";const d=JSON.parse(require("fs").readFileSync(f));for(const sc of ["global","local"])for(const e of d.runtime.artifactLayout[sc]){if(e.kind==="skills")e.converter="convertClaudeCommandToClaudeSkill"}require("fs").writeFileSync(f,JSON.stringify(d))'; run; restore gsd-core/bin/lib/evidence-kiro-capability.json
printf 'M8 unknown-runtime guard removed:    '; sed -i 's/throw new UnknownRuntimeError(runtime);/return;/' gsd-core/bin/lib/runtime-name-policy.cjs; run; restore gsd-core/bin/lib/runtime-name-policy.cjs
printf 'M10 parallelization set to true:    '; sed -i 's/"parallelization": false/"parallelization": true/' .planning/config.json; run; restore .planning/config.json
printf 'M9 all restored (expect exit=0):    '; run
# --- starter UI regressions (test/starter-ui.test.mjs), same copy ---
cp "$R/src/browser.mjs" src/browser.mjs; cp "$R/src/replay.mjs" src/replay.mjs
uchk() { "$NODE" --test test/starter-ui.test.mjs >"$OUT" 2>&1; rc=$?; printf 'exit=%s | %s\n' "$rc" "$(grep -E '^✖' "$OUT" | head -1 | cut -c1-90)"; }
printf 'U0 starter UI test, pristine (expect 0): '; uchk
printf 'U1 original disabled=true restored:      '; sed -i "s/apply.setAttribute('aria-disabled', 'true')/apply.disabled = true/" src/browser.mjs; uchk; cp "$R/src/browser.mjs" src/browser.mjs
printf 'U2 original arrow glyph restored:        '; sed -i "s/join(' then ')/join(' \\\\u2192 ')/" src/replay.mjs; uchk; cp "$R/src/replay.mjs" src/replay.mjs
printf 'U3 restored (expect 0):                  '; uchk

# --- hook helper tests (test/hook-helper.test.mjs), same copy ---
hchk() { "$NODE" --test test/hook-helper.test.mjs >"$OUT" 2>&1; rc=$?; printf 'exit=%s | %s\n' "$rc" "$(grep -E '^✖' "$OUT" | head -1 | cut -c1-90)"; }
H=scripts/run-tests-for-saved-file.sh
printf 'H0 helper tests, pristine (expect 0):    '; hchk
printf 'H1 symlink refusal removed:              '; sed -i 's/if \[ -L "\$lock" \] || \[ -L "\$rerun" \]; then/if false; then/' $H; hchk; cp "$R/$H" $H
printf 'H2 queued-rerun loop removed:            '; sed -i 's/  \[ -e "\$rerun" \] || break/  break/' $H; hchk; cp "$R/$H" $H
printf 'H3 restored (expect 0):                  '; hchk
