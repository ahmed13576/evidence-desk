# Phase 00 saved-file hook recheck

**Static review passed.** The current changes address both hook findings in `00-LOCAL-SETUP-REVIEW.md`. The review covered the working-tree changes to `.kiro/hooks/replay-tests-after-edit.json`, `scripts/run-tests-for-saved-file.sh`, `test/hook-helper.test.mjs` and `.gitattributes` against recovered baseline `5341667`.

## Hook bootstrap

The command now executes only the fixed path `./scripts/run-tests-for-saved-file.sh` from the hook working directory. A checkout nested in a parent workspace puts that helper outside the path the bootstrap uses. The project hook expects the checkout root as its working directory.

## Saved-file repository check

The helper resolves the Git root from the saved file's directory and independently resolves the Git root from the directory containing the helper. It canonicalizes both with `pwd -P`. For a sibling Git checkout, the mismatch exits with status 2 before inspecting `package.json`, resolving the Git directory for locking, writing a lock or rerun marker, or invoking `npm test`.

## Test coverage and verification limits

The fixture places a copy of the helper inside the temporary trusted checkout and invokes it by absolute path. The sibling test supplies a source path from a separate Git repository and asserts status 2, the repository mismatch message, zero fake npm calls and absent lock directories after the invocation. The existing parent-working-directory test invokes the helper directly and covers a save from the helper's own checkout.

`.gitattributes` specifies LF for shell scripts. Git reports LF in both the index and working copy of this helper. The scoped `git diff --check` passed. This review used static inspection on Windows. The Bash suite and fresh Kiro events, including config source and single-hook activation, remain unverified for this change.
