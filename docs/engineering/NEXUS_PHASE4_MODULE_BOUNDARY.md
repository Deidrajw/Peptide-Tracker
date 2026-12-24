# Phase 4A — compound menu icon boundary (2026-12-24)

## PROJECT_STATE
- Baseline main `06b6a415d5992e94c5ac2f7eb30629f4b1f61214`, Nexus v0.9.27-beta.7. Production main was independently confirmed on Cloudflare at the preceding session; this branch does not change hosting or deploy. Integrated OS PR189 `076558f22b63ce480b7fd33989e40ce4fc294356` remains draft and all six exact-head workflows were rechecked SUCCESS.
- Workstream: independent main-based Phase 4 characterization. This is test-only, not an app refactor/release. No application UI, source, release version, package rules, credentials or production user data changed.
- All nine existing draft PRs (175/176/178/184/185/186/187/188/189) retained. PR184 owns index.html, JS02, JS11, JS12; PR178 owns JS11/JS12 and writer safety; PR175 owns JS01/JS05/CSS. PR185–189 govern CI/continuity. No open scoped PR changes JS08 or either test file in this change. Do not change these existing branches or merge any PR.
- Scope: characterization of the existing `nxCompoundMenuIcon(kind)` in JS08. Six supported fixed shapes; five actual static call sites (Calendar, Schedule Settings, Colour, Pause protocol, Remove from Today). History is defined but currently not called. The helper is isolated in a VM without DOM/storage/network/application globals; no dependencies on a writer or protocol state. Existing status-history test invokes new test, using the already-existing source-validation runner (no extra workflow or runner job).

## DECISIONS
- The first module seam is presentation-only. Keep public renderer name, exact 18px SVG markup (including theme-relative fill and aria-hidden), action classes, visible labels, target attributes and existing 44px minimum for four action buttons. Colour is a label, not a standalone action. Do not change hook ownership.
- Retain original code unchanged. Do not move a production script or edit index.html/packaging while PR184 is active without coordination. No new bundler, module loader, dependencies or public API. Future supported module extraction must preserve classic-script global/initialization order and complete app packaging; independently verify LIVE/DEMO and all existing flows.
- Ordinary unsupported keys output empty decorative SVG; inherited Object prototype keys are outside the supported literal-call API, not hardened or certified by this test. Any hardening must be reviewed separately, not bundled into this characterization.
- Test intentionally flags a new call site or refactored boundary for explicit review. It is source-characterization, not an accessibility, click, clinical, or real-data claim.

## RELEASE_HISTORY
- Engineering-only checkpoint, unreleased. No version bump, runtime changes, new preview promotion, production hosting change, merge or data write. Previous authenticated preview cc154d7d user-reported 5/5 remains separate.

## REGRESSION
- Local Node v24.24.0, exact main JS08 Git blob b036b8124a86fa8681b73e7aa00a56bcedb73eb3. Six exact SVG strings, six deterministic repeat calls, six ordinary unsupported inputs, no leaked globals, five static action hooks and all JS-reference inventory PASS. Existing fictional compound status-history/pause/resume contract PASS. Six deliberately faulty variants rejected (width, shape, storage read, hook, cross-file consumer, dynamic consumer). Test runs only fictional/synthetic inputs.
- Exact new-head CI pending at commit creation. New physical iPhone/VoiceOver and production parity are not independently tested by this test. No new functional UI or feature candidate: earlier verified complete beta.7 DEMO/LIVE remain the application baseline, not evidence of a new release.
- Existing canonical continuity documents are deliberately not edited on this branch because PR189 owns the continuity migration. This independent workstream checkpoint preserves all four evidence categories; link from PR189 discussion. Do not overwrite the main history.

**ONE NEXT ACTION:** Qualify the exact Phase 4A draft head; then coordinate a separately scoped actual extraction with PR184 and the qualified architecture contract (including script order and packaging), only after no active ownership conflict. No merge or deployment without explicit approval.
