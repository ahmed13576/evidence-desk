# Delegation packets
AGENT-ORCHESTRATION requires every assignment to carry: phase/task, baseline, inputs, permitted outputs, invariants, checks, tools, budget, and a PASS/NEEDS_CHANGES/BLOCKED signal. These are the packets issued in Phase 00.

| File | Issued | Agent | How the text was saved |
|---|---|---|---|
| P01 | 2026-12-02, pass 1 | gsd-plan-checker (wf_21c91a01271f2a4b) | **Reconstructed from the session transcript.** The `prompt` input of `run_workflow` was this text. It was not written to disk at the time |
| P02, P03 | pass 2 | gsd-planner (wf_0dd190dbf5233cbf), gsd-plan-checker (wf_81f42fa3c2f6fb1c) | Reconstructed from the transcript, same reason |
| P04 | pass 2 | wf-design-reviewer (wf_fd9022bd1ef18538) | **Not saved and not recoverable.** The original prompt was never written to disk and I no longer hold its text. I will not re-type it from memory because that would present invented wording as a record. The agent's report (`00-REVIEW-FINAL-DOCS-RAW.md` and related raw files) survives |
| P05 | pass 2 | wf-code-reviewer (wf_03a15bcfbcb38af1) | **Not saved and not recoverable.** Same reason as P04. Report: `00-REVIEW-ADAPTER-RAW.md` |
| P06 | pass 2, round 3 | wf-design-reviewer (wf_35e0490024bacbf9) | **Not saved and not recoverable.** Same reason as P04. Report: `00-REVIEW-ROUND3-RAW.md` |
| N01 to N05 | third run | gsd-planner, gsd-plan-checker (scratch GSD probes), repaired-agent dispatch probe | **Saved to disk before dispatch.** The agent was given only the path, so the file is exactly what it read |
| R01, R02 | third run, round 4 | fresh reviewers | Saved to disk before dispatch, same method |
| R03, R04 | third run, round 5 | fresh recheck reviewers | Saved to disk before dispatch, same method |
| R05 | third run, round 6 (narrow recheck) | fresh reviewer | Saved to disk before dispatch, same method |
| R06 | third run, round 7 (very narrow recheck of LC §4) | fresh reviewer | Saved to disk before dispatch, same method |
| R07 | third run, round 8 (last recheck) | fresh reviewer | Saved to disk before dispatch, same method |
| C01 to C07 | 2026-12-03 cloud closeout run | gsd-verifier, gsd-code-reviewer, gsd-code-fixer probes; reviewer write canary; synthetic gsd-executor and gsd-verifier scratch runs; one closeout review | Saved to disk before dispatch, same method. Run IDs in 00-VERIFICATION.md section 7 |

Reconstructed means: re-typed from the conversation, with the same fields, limits and questions. Wording may differ in places from the original string. They are a faithful record of what was asked, not byte-exact copies. I did not save them as files at the time, and that is a process gap the saved-before-dispatch method now closes.
