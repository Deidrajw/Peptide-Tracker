# PR184 DS2 review — dev.4 (pending actual comparison)
Owner rejected dev.3 style despite 11/11 functional device acceptance. Use the existing established DS2 controls, not novel styling. Governance #193/PR194 not adopted yet; this branch follows its owner direction now.
| Changed screen | Reused references |
|---|---|
| Create a protocol | Stash Open Vial sheet: nx-shared-form-sheet, nx-dose-head, nx-kit-type-choice, nx-open-vial-form-options |
| Quick Protocol schedule | Shared product form header/close, field-label + inp, nx-kit-type-choice selection surfaces, nx-unified-body/footer with native radio and checkbox semantics |
| Review and save | Existing nx-dose-section, nx-shared-review-title and nx-shared-review-grid, btn-primary/btn-ghost |
| Saved draft | Existing nexus-protocol-card, nx-proto-title, statusBadge, nexus-protocol-summary and existing overview-action CSS with separate Edit draft handler |
| Quick Access | Existing shortcut unchanged |
No new visual pattern requested. UI-capable paths: JS11 and CSS (visual); JS02 generated metadata and index version title (nonvisual). No other runtime change. Browser capture and actual reference review pending, not marked Pass. Dedicated workflow exports 320/390 light/dark chooser, Full Builder reference, schedule/review, draft card. Physical iPhone acceptance applies to dev.3 only. No release authorization.

## Exact-head evidence review — 2026-12-30
At 61588a1b459265e2f2b962342eed19244e6203d1 all 10 PR workflows succeeded, including dedicated wizard #52878392596 and comprehensive #52878392611 (24/24 scripts, formerly failing Combo picker now PASS; loopback 4/4). Final artifact 18294781373 CRC all 593 entries; official canonical hashes match its final-review evidence, archived member bytes (28 LIVE, 2 offline) match early, local and dedicated package; standalone identical. ZIP container hashes differ across builds; member bytes match.
Actual review of all eight engine/width/theme contact sheets (48 images, artifact 18294496472): settled flexible schedule, review and draft card use consistent shared hierarchy, selection surface, footer, card/action appearance. However chooser, initial schedule and Full Builder reference captured while entrance animation was in progress and cannot substantiate settled-state visual comparison. Visual review BLOCKED pending corrected captures; no device signoff requested. Capture harness now waits for sheet/backdrop opacity and animation settlement, fonts ready, then uses animation-disabled screenshot; no changes to application bytes, scope or functional assertions. Fresh exact-head CI required. Compare with actual reference Stash sheets (comprehensive artifact includes them), check native date/select behaviour on actual iPhone later.

## Dev.5 follow-up — validation evidence
Settled dev.4 flexible screenshot also exposed stale, internal model error after the user corrected the selection. Reuse existing Full Protocol inline-error geometry and role=alert; preflight, field-specific text for missing compound/type/weekdays/weekly count, clear stale schedule feedback on edits. Full existing model validation and exact save/writer path retained. Dedicated test now checks initial plain-language error, missing schedule and target, clear-on-edit, and captures initial error after settlement. Fresh all-engine CI + visual review and device acceptance not yet complete.
