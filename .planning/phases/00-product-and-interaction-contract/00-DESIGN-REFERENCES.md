# Phase 00 design references — accepted as interaction research only
Researched 2026-12-02 in the Kiro Web sandbox. **Accepted by the owner on 2026-12-02 as interaction-research references only (decision D26).** They are not infrastructure requirements and not visual branding. Folio character and the Apple/Emil/frontend design contract are retained. DESIGN-CONTRACT "Reference-led method" step 1 asked for one dense review/diff interface and one narrow-screen field task.

**What was studied.** Both are **documentation pages**, not live-product tests. The GitLab page describes the merge-request diff and embeds a documentation screenshot of it. The GOV.UK page is a design-system pattern page with a rendered example. Nothing here records a test of GitLab's or GOV.UK's live services.

**Licences, verified 2026-12-02 from primary pages (rendered in headless Chromium):**
| Source | Licence found | Where |
|---|---|---|
| GitLab docs (docs.gitlab.com) | CC BY-SA 4.0 for content under the repository's `doc/` directory. The LICENSE file says so in those words; copyright GitLab Inc. | https://gitlab.com/gitlab-org/gitlab/-/blob/master/LICENSE |
| GOV.UK Design System | Open Government Licence v3.0 "except where otherwise stated", © Crown copyright | page footer of https://design-system.service.gov.uk/patterns/question-pages/ |
The docs.gitlab.com page footer itself states no licence, so the claim rests on the repository file, not the page. Whether a particular embedded image falls under "except where otherwise stated" or the `doc/` rule was **not** checked.

**Use rule.** I copy no text and no image. Session screenshots of both pages (`ref-gitlab-mr-changes-docs-1440.png`, `ref-govuk-question-pages-390.png`) stay in the session artifacts and are **not committed**, because CC BY-SA is share-alike and the GOV.UK image licence exception is unchecked. The committed illustration of the observations is `reference-observations.svg`, an original diagram drawn for this project with no reference pixels (see below). Only structure and behaviour are studied, and the product is rebuilt in its own tokens (frontend-ui-engineering: "references as evidence, not templates").

## Proposed pair
| Role | Reference | URL | Fetched/loaded |
|---|---|---|---|
| Dense revision/diff view | GitLab Docs, "Changes in merge requests" | https://docs.gitlab.com/user/project/merge_requests/changes/ | Text fetched; page rendered at 1440×1000, HTTP 200, shows a diff screenshot |
| Narrow field-task view | GOV.UK Design System, "Question pages" pattern | https://design-system.service.gov.uk/patterns/question-pages/ | Text and HTML fetched; page rendered at 390×844, HTTP 200 |
Not used: GitLab's Pajamas diffs page (https://design.gitlab.com/patterns/diffs) redirected to a sign-in domain, so I did not follow it. No claim is made about it.

## Observations, GitLab merge-request changes (dense diff)
Observed from the fetched page text and the rendered page:
1. Each file has a header row: path, a copy-path control, a changed-line count (`+2 -2`), a **Viewed** checkbox, a comment control and an options menu.
2. Removed and added lines carry a `-`/`+` sign **and** red/green fill. Colour is not the only signal.
3. Two line-number columns, previous and proposed, sit in the gutter.
4. "Show more context" expands 20 unchanged lines at a time. By default only changed portions show.
5. A file browser (list or tree) lists changed files. The page says F toggles it. A single-letter shortcut.
6. Large or generated files are collapsed by default, with a visible "Some changes are not shown. Expand file" message.
7. The docs list inline and side-by-side modes (image alt text names both).
8. A "Show one file at a time" option exists. I saw it in the page's section list.
Not observed: the live product, keyboard behaviour inside the diff, narrow-screen behaviour, and performance. Those are unknown.

## Observations, GOV.UK question pages (narrow task)
Observed from the fetched HTML and text:
1. One question per page. The question is the `<h1>`, as a fieldset legend or a label.
2. A **Back** link sits at the top of the content, above the question.
3. A single primary button labelled Continue sits under the input.
4. A short caption above the heading names the wider section. The page's own example is "About you".
5. Hint text is a single short sentence. Long explanations go in body text instead, because screen readers read the whole hint.
6. Headings must not repeat across pages. A heading names the information asked for on that page.
Rendered at 390 px, the page itself shows a cookie banner, then header, search and a menu control stacked in one column. That screenshot shows the documentation page, not the pattern's behaviour, so behaviour is taken from the fetched text only. Not observed: the live example's keyboard and error behaviour.

## How they inform the two layout alternatives
| Observation | Informs | Effect | Divergence |
|---|---|---|---|
| GitLab 1, 3 (path, counts, two columns) | Source pane | Baseline and incoming rows side by side with file, physical line and raw cells, and an old/new value pair | Values compared per observation, not per text line. No red/green alone (rule 2) |
| GitLab 2 | Both layouts, design finish gate | Category labels in text with shape; monochrome-safe | None |
| GitLab 4, 6 | Revision-led list (B) | "Unchanged: hidden by default, counted" and "Show more context" analogues; out-of-scope groups collapsed with a scope sentence | Collapsed items show **why** they are collapsed (scope) |
| GitLab 5 | Keyboard map | A file/changes list that can be toggled is useful on narrow screens | **Rejected:** single-letter shortcuts, because they collide with text entry (DESIGN-CONTRACT). Buttons and skip links instead |
| GitLab Viewed checkbox | Decision pane | A reviewed marker per change, kept apart from the decision itself | A "viewed" mark never counts as a decision or a readiness signal |
| GOV.UK 1, 4 | Field packet at 320 px | Point identity as the caption ("WBT-S6 / A5"); the question as the page heading; one answer entry per screen | A packet may hold several questions, so a progress list shows which are answered |
| GOV.UK 2, 3 | Field packet, drill-in detail | Visible "Back to list" link and one primary action | Primary action is "Save answer on this device", never "Send" (R7.6) |
| GOV.UK 5 | Field packet | Short hints only; source excerpt goes in body text | None |
Layout A (register-led) borrows the file-browser idea (a full list with changed items marked). Layout B (revision-led) borrows the collapsed-unchanged and per-change header ideas. Both borrow the field-packet flow. These are inputs to the paper evaluation in 00-LAYOUT-ALTERNATIVES.md. They do not decide it.

## Limits of this reference study
- Two documentation pages were studied, not the live products. This is the minimum evidence DESIGN-CONTRACT step 1 asks for. It is not usability testing.
- Licences verified on 2026-12-02: GitLab docs are CC BY-SA 4.0 (repo LICENSE, `doc/`), GOV.UK content is OGL v3.0. The owner accepted both as interaction-research references only (D26). No reference asset is copied into this repo.
- The study does not show how either reference performs with long IDs, many candidates or missing context. The prototype test is where that gets checked (DESIGN-CONTRACT step 4).

## Owner decision (recorded)
The pair is accepted as interaction research (D26). The committed evidence is the written observations above, the verified licences, and the original diagram. No reference screenshot is committed, deliberately. Reference-screen duty status: see 00-EXIT-MATRIX rows B1 and G1.
