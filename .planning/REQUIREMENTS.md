# Requirement ownership and evidence index
Authoritative acceptance wording: ../.kiro/specs/inspection-replay-lab/requirements.md.
All expanded capabilities are planned, not verified.

| Requirement | Primary phase | Mandatory verification example |
|---|---|---|
| R1 — explicit import | 01 | Quoted/multiline CSV, ambiguous date/unit, source bytes retained |
| R2 — deterministic identity | 01/03 | Wrong tank/same grid, exact reimport, all 24 synthetic orders |
| R3 — append-only review | 03 | Missing evidence, stale candidate set, new evidence reopens |
| R4 — handoff/adapter | 05/07 | Blocked selection, exclusions, actual receiver before compatibility |
| R5 — local verification | 01/06 | Reload, real UI interactions, public dataset attribution/counts |
| R6 — revision comparison | 02 | Added/changed/absent/unmappable; mismatched scope is explicit |
| R7 — field return lifecycle | 04 | Wrong case/point, duplicate packet, stale reply, no automatic acceptance |
| R8 — portable recovery | 01/05 | Failed transaction, two tabs, corrupt bundle, clean-browser restoration |
| R9 — design/accessibility | 00/02/06 | Linked selection, four viewports, keyboard, reduced motion, 200% zoom |
| R10 — evidence history | 03 | Recorded revision replay, preserved source, historical/current distinction |
| R11 — readiness/scope | 04/05 | Missing scope is unknown, stale handoff visible, no safety verdict |
| R12 — truthful release | 06 | Tested revision, Kiro evidence, claims/limits, clean-clone verification |

Record executed evidence links here only after the corresponding checks run.
