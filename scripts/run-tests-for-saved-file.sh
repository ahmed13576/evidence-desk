#!/usr/bin/env bash
# Kiro PostFileSave hook helper. Runs the repository's tests once for a saved source file.
#
# Why this exists: the hook's command runs in the Kiro WORKSPACE root, which in the cloud is the parent of this repository
# (no package.json there), so a bare `npm test` failed with ENOENT. This helper finds the repository from the SAVED FILE's path,
# which Kiro supplies as JSON on stdin (https://kiro.dev/docs/hooks/), instead of hard-coding a sandbox path or scanning the disk.
#
# Behaviour: read stdin JSON -> saved file path -> `git -C <dir> rev-parse --show-toplevel` -> require package.json there ->
# take a per-repository lock in the repo's git directory -> run `npm test` in that root. A save that arrives while a run is in progress queues one rerun, which the running process performs before it exits. Exit code is that of the last `npm test`.
# Exit 2 with a clear message if the repository cannot be resolved. It never scans, and it writes only the lock directory and rerun marker inside the repo's git directory. If the process is killed (the 120 s hook timeout), the lock is treated as stale after 2 minutes; until then saves queue a rerun that nobody performs. Accepted edge cases: a marker written in the microseconds between the last marker check and the lock release is lost, and two processes that both see the same stale lock can each take it over and both run.
set -u
payload="$(cat)"
# The documented contract says the hook receives "the saved file path and session context via STDIN". The exact key is not stated
# on the page, so accept the plausible ones and report what was seen if none matches.
file="$(printf '%s' "$payload" | node -e '
let t="";process.stdin.on("data",d=>t+=d).on("end",()=>{
  let j={};try{j=JSON.parse(t)}catch(e){}
  const walk=(o,d=0)=>{ if(!o||typeof o!=="object"||d>4)return null;
    for(const k of ["file_path","filePath","path","file","uri"]) if(typeof o[k]==="string") return o[k];
    for(const v of Object.values(o)){const r=walk(v,d+1); if(r)return r}
    return null };
  const p=walk(j); if(p) process.stdout.write(p.replace(/^file:\/\//,""));
});')"
if [ -z "$file" ]; then
  echo "run-tests-for-saved-file: no saved file path found in the hook input. Keys seen: $(printf '%s' "$payload" | node -e 'let t="";process.stdin.on("data",d=>t+=d).on("end",()=>{try{console.log(Object.keys(JSON.parse(t)).join(","))}catch(e){console.log("(input was not JSON)")}})')" >&2
  exit 2
fi
dir="$(dirname -- "$file")"
if [ ! -d "$dir" ]; then echo "run-tests-for-saved-file: directory of saved file does not exist: $dir" >&2; exit 2; fi
root="$(git -C "$dir" rev-parse --show-toplevel 2>/dev/null)" || { echo "run-tests-for-saved-file: $dir is not inside a git repository" >&2; exit 2; }
# Trust is bound to the checkout containing this helper, not the event's arbitrary Git root.
helperdir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)" || exit 2
trustedroot="$(git -C "$helperdir" rev-parse --show-toplevel 2>/dev/null)" || { echo "run-tests-for-saved-file: helper is not in a trusted Git checkout" >&2; exit 2; }
root="$(cd -- "$root" && pwd -P)" || exit 2
trustedroot="$(cd -- "$trustedroot" && pwd -P)" || exit 2
if [ "$root" != "$trustedroot" ]; then
  echo "run-tests-for-saved-file: saved file belongs to a different repository; refusing to run tests" >&2
  exit 2
fi
if [ ! -f "$root/package.json" ]; then echo "run-tests-for-saved-file: no package.json at repository root $root" >&2; exit 2; fi
gitdir="$(git -C "$root" rev-parse --absolute-git-dir 2>/dev/null)" || { echo "run-tests-for-saved-file: cannot resolve the git directory of $root" >&2; exit 2; }
# Lock: one directory per repository, inside its own git directory (not a shared /tmp name), created with mkdir (atomic).
# A symlink at the lock path is refused, so a stale-lock takeover can never write through a link.
lock="$gitdir/evidence-desk-tests.lock.d"
rerun="$gitdir/evidence-desk-tests.rerun"
if [ -L "$lock" ] || [ -L "$rerun" ]; then echo "run-tests-for-saved-file: refusing a symlink at $lock or $rerun" >&2; exit 2; fi
if ! mkdir "$lock" 2>/dev/null; then
  if [ -n "$(find "$lock" -maxdepth 0 -type d -mmin +2 2>/dev/null)" ]; then
    rmdir "$lock" 2>/dev/null && mkdir "$lock" 2>/dev/null || { echo "run-tests-for-saved-file: could not take over the stale lock $lock" >&2; exit 2; }
  else
    : > "$rerun"
    echo "run-tests-for-saved-file: a test run is in progress for $root; a rerun is queued and will run when it ends. This trigger itself did NOT run tests, so it is not a pass" >&2
    exit 0
  fi
fi
trap 'rmdir "$lock" 2>/dev/null' EXIT
cd "$root" || exit 2
rc=0
while :; do
  rm -f "$rerun"
  echo "run-tests-for-saved-file: repo=$root saved=$file node=$(node -v)"
  npm test; rc=$?
  [ -e "$rerun" ] || break
  echo "run-tests-for-saved-file: a save arrived during the run; running the tests again"
done
exit "$rc"
