# Requirement ownership and evidence index
Authoritative acceptance wording: ../.kiro/specs/inspection-replay-lab/requirements.md.
All expanded capabilities are planned, not verified. Phase planning rule (D28): Phase 00 may use document and research tasks; every implementation phase (01 onward) must be planned as vertical user workflows that cross storage, domain, UI and verification, not as horizontal layers. Rules and examples behind each row: phases/00-product-and-interaction-contract/00-LIFECYCLE-CONTRACT.md (LC §n) and docs/DESIGN-CONTRACT.md "Phase 00 interaction specification" (DC).

| Requirement | Primary phase | Mandatory verification example | Rule source | Evidence location (when run) |
|---|---|---|---|---|
| R1 — explicit import | 01 | Quoted/multiline CSV, ambiguous date/unit, source bytes retained, physical start line on quarantine (R1.3), 0.7874 in = 20.00 mm (R1.4); P-17 blocked until batch context entered | LC §2 | phases/01-*/ |
| R2 — deterministic identity | 01/03 | Wrong tank/same grid, corroborated vs uncorroborated anchor move, duplicate anchor in one file, exact reimport, all 24 P-17 orders (3 identities, 4 values, 1 conflict, 6.8 mm after amendment) | LC §2 | phases/01-*/, 03-*/ |
| R3 — append-only review | 03 | Missing citation, stale expectedRevision, new candidate reopens decision | LC §4 | phases/03-*/ |
| R4 — handoff/adapter | 05/07 | Blocked selection, manifest contents, exclusions; FlawCheck export disabled and labeled until receiver verified | LC §5 (package rules; examples deferred to Phase 05 plan) | phases/05-*/, 07-*/ |
| R5 — local verification | 01/06 | Reload, real UI interactions, WBT-S6 420/40 counts + attribution; R5.3 approved real sample deferred until supplied | LC §7 | phases/01-*/, 06-*/ |
| R6 — revision comparison | 02 | Added/changed/absent/outside-scope/identity-changed/reinterpreted/unmappable; campaign-only file shows "Not covered"; never "deleted" | LC §3 | phases/02-*/ |
| R7 — field return lifecycle | 04 | Wrong case/point, same-ID different digest (ReturnConflictNoted), duplicate across two cases, stale-review only when a recorded dependency changed (observation-key set and candidate values at the point, cited import mapping slice and source integrity; decisions and identity-review items alone do not make it stale), with the cause named; unrelated event then return is current; return to a restored case; no automatic acceptance (R7.4 as amended, 43 examples in LC §4) | LC §4, §6 | phases/04-*/ |
| R8 — portable recovery | 01/05 | Injected write failure, two tabs same point and different point (both rejected visibly, draft kept), corrupt/truncated/digest-mismatch/future-schema bundle, clean-browser restore as new case | LC §6 | phases/01-*/, 05-*/ |
| R9 — design/accessibility | 00/02/06 | Linked selection, keyboard map, four viewports, reduced motion, 200% zoom, no stale pane | DC | phases/00-*/ (contract), 02-*/, 06-*/ |
| R10 — evidence history | 03 | Historical banner, decisions known at revision only, superseded labeling | LC §4, DC | phases/03-*/ |
| R11 — readiness/scope | 04/05 | Full blocker categories, unknown coverage wording, outdated handoff, exclusion reasons (R11.4), no "ready/safe" alone | LC §5 | phases/04-*/, 05-*/ |
| R12 — truthful release | 06 | Tested revision, Kiro evidence separate from externally prepared starter, claims/limits, clean clone; R12.4 field impact deferred to Phase 07 | docs/KIRO-EVIDENCE.md, LC §7 | phases/06-*/ |

## Executed evidence
| Date | Revision | Scope | Location |
|---|---|---|---|
| 2026-12-02 | 79e4271 (app files) | Starter readiness only: 2/2 tests (Node 22 and 24), replay + register click-through (Node 22; core steps re-run on Node 24), 320 px overflow (Node 22). Does **not** verify R1–R12 | phases/00-product-and-interaction-contract/00-PREFLIGHT.md |
| 2026-12-03 | tested revision stamped in `phases/01-*/evidence/tested-revision.txt` (code last changed e7fc18e) | Phase 01 (R1, R2, R5, R8 Phase 01 parts): 100 unit and integration tests x3, 33 Playwright tests x2 in headless Chromium, three plan checks, three code reviews, finish gate at 320/768/1024/1440. Agent verification, not owner acceptance. Limits: F7 save time for 10,000 rows, no native dialog, zoom, print, screen reader or touch checks | phases/01-receive-and-recover-a-case/01-VERIFICATION.md |
