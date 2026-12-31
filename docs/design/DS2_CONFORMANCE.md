# Nexus DS2 conformance — mandatory development contract

Owner decision 2026-12-30: every UI feature/fix follows the existing Nexus Design System 2.0. This is a candidate governance rule, not permission to merge or deploy. See [#193](https://github.com/Deidrajw/Peptide-Tracker/issues/193) and [#179](https://github.com/Deidrajw/Peptide-Tracker/issues/179).

## Before implementation
1. Identify affected screens, sheets, controls and states; consult [DS2 screen coverage](DS2_SCREEN_COVERAGE.md), relevant approved PRs and actual reusable markup/styles in the current app. Write a screen/component reuse map in the workstream before coding. Inspect the actual comparable screens, not just a design description.
2. Reuse existing tokens, typography, surface/spacing, primary/secondary buttons, picker/search, step/header/footer, empty/error/loading states, semantic outline icons and chevrons. Match the existing iPhone-first layouts, tap targets, safe areas, light/dark and accessibility. Reuse controls/markup/CSS where possible rather than create lookalikes with one-off inline styles. A narrow extension of an approved pattern is preferred to a new style.
3. For any genuinely new visual pattern or exception, obtain separate product-owner design approval, link it to the workstream, and document the reusable DS2 contract. Do not ask the owner to approve routine reuse of existing patterns.

## Before review or release
- Render the actual full app at 320px and 390px, light and dark. Visually compare the changed screens to their approved reference screens; capture evidence for all four combinations. Include changed and protected flows, sheets, keyboard/safe areas, contrast/labels, 44–48px targets, scrolling. Automated functional success is not design conformance.
- Engineer reviews the actual captures; do not hand an obvious style mismatch to the owner as ready. If uncertain, report the discrepancy and resolve it, not a fabricated PASS. Record comparison findings and evidence links. Physical iPhone/VoiceOver and existing safety/CI gates remain separate requirements.
- A design inconsistency is a blocker even when functionality passes. No red or pending review is release-ready. No merge/deploy without scoped explicit authorization.

## Machine gate
`Nexus DS2 conformance` runs on PR open/sync/reopen/ready/draft changes. It conservatively examines index.html, JS, CSS, and assets. Some of those changes are nonvisual; classify them with specific reasons rather than silently excluding them. Add `docs/design/reviews/pr-N.json` (N = PR number) to the PR. Every changed UI-capable path must have a classification. The exact UI diff digest ties the evidence to the current changes, rather than a stale reviewed version.

Run `node tools/check-ds2-conformance.mjs --print-digest --base BASE_SHA` in the PR checkout to obtain current paths/digest. Use the PR base SHA, with a complete Git history. A missing base or malformed evidence fails closed. Drafts may declare `review.status: pending` after mapping current changes; ready PRs must have complete review evidence. No UI-capable change means no form required. A nonvisual classification is not a visual pass; the reviewer must verify the reason. The machine gate validates evidence structure and freshness, **not visual quality or truth of a review**. Existing exact-head browser tests, actual capture review, independent reviewer judgment, real-device acceptance, and explicit release authorization remain mandatory.

Example (illustration only; never copy fake evidence):
```json
{
  "pr": 123,
  "uiDiffSha256": "<digest from command>",
  "paths": [
    {
      "path": "assets/js/11-nexus.js",
      "classification": "visual",
      "screens": ["Protocol > Quick Protocol wizard"],
      "reuse": ["Full Protocol Builder step header; existing shared sheet actions"],
      "pattern": "reuse",
      "reason": "Align new draft wizard with the existing builder."
    }
  ],
  "review": {
    "status": "pending"
  }
}
```
For a completed visual review set `status` to `complete`, provide a substantive `comparison` and `accessibility` description, and `matrix` objects with `width` (320/390), `theme` (light/dark), `evidence` (actual capture/run reference). All four combinations required without duplicates. For each changed visual path use `pattern: reuse` or `pattern: new`; new patterns require `approval` as an actual GitHub issue/PR owner-approval link. For nonvisual paths use `classification: nonvisual` and a specific `reason` (reviewer verifies source). Completed nonvisual-only review still requires a substantive comparison confirming no UI impact. Do not claim any evidence that does not exist.

Rollout: governance-only draft, no production change. On approved adoption, refresh active PRs against main and supply evidence for their actual changed paths; retain accepted runtime and all preexisting checks. Do not bypass incomplete active branches. If branch protection requires a named check, enable it only with specific approval; this workflow is not itself branch protection.
