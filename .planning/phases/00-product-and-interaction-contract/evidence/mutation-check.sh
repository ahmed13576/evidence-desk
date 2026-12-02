#!/usr/bin/env bash
# Phase 00 evidence: proves the guards in test/gsd-kiro-compatibility.cjs fail when the patch is broken.
# Works on a COPY of the repo under $MUT (default /projects/sandbox/.scratch-gsd/mut-run). Never edits the repo.
# Usage (from the repo root): bash .planning/phases/00-product-and-interaction-contract/evidence/mutation-check.sh
# NODE defaults to the Node 24 binary used for Phase 00 verification.
set -u
NODE="${NODE:-/root/.nvm/versions/node/v24.22.1/bin/node}"
R="$(git rev-parse --show-toplevel)"
M="${MUT:-/projects/sandbox/.scratch-gsd/mut-run}"
rm -rf "$M" && mkdir -p "$M"
(cd "$R" && tar --exclude=.git --exclude=node_modules -cf - .) | (cd "$M" && tar xf -)
cd "$M" || exit 2
run() { "$NODE" test/gsd-kiro-compatibility.cjs >/tmp/mut.out 2>&1; rc=$?; printf 'exit=%s | %s\n' "$rc" "$(grep -m1 -E 'config.json|unquoted|orchestratorExec|alias manifest|AssertionError.*:' /tmp/mut.out | cut -c1-110)"; }
restore() { cp "$R/$1" "$1"; }
printf 'M0 pristine copy (expect exit=0):   '; run
printf 'M1 config lacks resolve_model_ids:  '; echo '{"runtime":"kiro","model_profile":"inherit"}' > .planning/config.json; run; restore .planning/config.json
printf 'M2 unquoted @mcp in an agent file:  '; sed -i '0,/"@mcp"/s//@mcp/' .kiro/agents/gsd-verifier.md; run; restore .kiro/agents/gsd-verifier.md
printf 'M3 orchestratorExec added:          '; "$NODE" -e 'const f="gsd-core/bin/lib/evidence-kiro-capability.json";const d=JSON.parse(require("fs").readFileSync(f));d.runtime.orchestratorExec={cmd:"x"};require("fs").writeFileSync(f,JSON.stringify(d))'; run; restore gsd-core/bin/lib/evidence-kiro-capability.json
printf 'M4 alias manifest entry removed:    '; "$NODE" -e 'const f="gsd-core/bin/shared/runtime-aliases.manifest.json";const d=JSON.parse(require("fs").readFileSync(f));delete d.kiro;require("fs").writeFileSync(f,JSON.stringify(d))'; run; restore gsd-core/bin/shared/runtime-aliases.manifest.json
printf 'M5 config.json deleted:             '; rm .planning/config.json; run; restore .planning/config.json
printf 'M6 all restored (expect exit=0):    '; run
