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
