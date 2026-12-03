# Owner handoff: personal agent definitions and the live hook
Prepared 2026-12-02. These two items sit in your **personal Kiro cloud configuration**, which this session can read but not write (`/projects/.kiro/cloud-cache/...` is a read-only mount). I did not try to work around that. Everything below is exact and mechanical.

## 1. Three agent definitions with invalid YAML
**Defect.** `tools: ["read", "write", "shell", @mcp]` has an unquoted `@mcp` inside a YAML list. A YAML parser rejects it (Ruby `YAML.safe_load`: "found character that cannot start any token", line 3 column 35). The platform then omits the agent from its registry.
**Files, in the personal agents folder.** `gsd-verifier.md`, `gsd-code-reviewer.md`, `gsd-code-fixer.md`. Each has the same line 4.
**Fix, one line each.** Replace line 4 with `tools: ["read", "write", "shell", "@mcp"]`. The repository copies under `.kiro/agents/` already have this exact line (commit e2182cb). You can copy those three files over the personal ones.
**Check before uploading.** From the repo root: `ruby -ryaml -e 'Dir[".kiro/agents/*.md"].each{|f| YAML.safe_load(File.read(f)[/\A---\n(.*?)\n---/m,1])}; puts "35 parse"'`. Expected: `35 parse`, no exception.
**Evidence this is the cause.** Before the fix `run_workflow agent://gsd-verifier` was refused as "not registered" and the registry listed 32 GSD agents (exactly these three missing). After fixing the repo copies it still says "not registered" **in this session**, which is expected because the registry is read from the personal config at session start.
**Verification once you have fixed and restarted.** In a NEW session, run the three probes below. `PROBE-OK <name>` from each is the proof. A refusal quoting "not registered" means the personal copy is still wrong.
```
run_workflow agent://gsd-verifier        prompt: Follow delegation-packets/N03-dispatch-probe-repaired-agents.md exactly.
run_workflow agent://gsd-code-reviewer   (same prompt)
run_workflow agent://gsd-code-fixer      (same prompt)
```
Until then, `gsd-verify-work` and `gsd-code-review` cannot dispatch their named agents. The generic `wf-code-reviewer` can review, but it is **not** the same as native named-agent dispatch and must not be reported as such.

## 2. The hook that actually runs
**What I found, with a control.** The hook that fires in this workspace is the **personal copy** of `replay-tests-after-edit.json`. A marker I put in the repo's copy did not run, while the personal copy fired on the same save and logged its working directory. That was one experiment and its output was not kept, so treat it as an observation and not a proven rule. My reading is that the repo's `.kiro/hooks/` is not loaded because the repository sits one folder below the workspace root. You can confirm it by checking, in a session opened on the repo folder itself, that the repo copy runs. Official docs (kiro.dev/docs/hooks) say command hooks run "in your project root" and receive "the saved file path and session context via STDIN".

**Accepted risk (round 4, X04).** The repo hook command takes the first `*/scripts/run-tests-for-saved-file.sh` it finds one level below the working directory. A decoy folder that sorts first would run its own copy. The helper still picks the repository from the saved file's path, so tests never run in the wrong repository. A personal-config replacement should call the helper through a fixed, owner-chosen path instead.
**Defect.** The personal hook runs `npm test` with the workspace root as its working directory. There is no `package.json` there, so it fails with `ENOENT` every time and runs no tests.
**Repair prepared in the repository.**
- `scripts/run-tests-for-saved-file.sh` reads the saved file path from stdin, finds the repository with `git -C <dir> rev-parse --show-toplevel`, requires a `package.json` there, takes a lock so overlapping saves do not run tests twice, then runs `npm test`. It does not scan the disk and contains no sandbox path.
- `.kiro/hooks/replay-tests-after-edit.json` now calls it. The command looks for the helper in the working directory, then one directory level below, and prints a clear error with exit 2 if it finds neither.
**To make it live,** replace the personal `replay-tests-after-edit.json` with the repo copy, in a new session. A workspace-level hook created in this session reports "will be active on the next session start", so I could not capture a real triggered run now.
**Resolved in the third run:** Kiro's stdin JSON was captured and carries `file_path` at the top level (`evidence/hook-trigger-extract.txt`). **Still unverified:** that the *repo* hook file loads at all, and that the rewritten helper (per-repo lock, queued rerun) runs behind a real trigger.
**What counts as proof.** After the restart, save any `src/` or `test/` file and capture the npm log under `/root/.npm/_logs` (it shows `argv "test"`, the repo as cwd and exit 0) plus the helper's first output line (`run-tests-for-saved-file: repo=... saved=...`). A redacted extract of that belongs in `evidence/hook-trigger-extract.txt`. Until that file exists, the hook repair is **prepared, not verified**.

## Superseding local repair - 2026-12-03
The wildcard personal command above must not be installed. Local review found it could select a sibling helper and run an unrelated repository's tests. The revised repository hook uses a fixed relative helper and the helper rejects a saved file from a different canonical Git root. The obsolete personal hook is disabled; use the repository hook only after a fresh session proves it loads. Three personal agent files are now corrected and saved in cloud settings, but their fresh-session dispatch checks remain open. See 00-LOCAL-RECONCILIATION.md and the local setup/recheck reports.
