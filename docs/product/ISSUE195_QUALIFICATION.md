# Nexus issue195 — candidate qualification
Date 2026-12-30 Toronto. Version v0.9.27-beta.7.4-dev.1, baseline 4c1e0fceaac305d8cbdfd7845436b1fc9a78f127. Unmerged and not deployed.
- Full builder: explicit goal/template, compound/route, valid date/schedule/day/time, each dosing phase positive finite amount and valid duration, required name. Existing optional fields and valid defaults retained. Shared validation before saves and Start Now. No storage schema or automatic data correction.
- Today: when countdown ring absent, timing facts fill available card width; existing paused state, next dash, history, tabs unchanged. No unrelated redesign.
- Native structural checks 26/26; existing naming unit suite PASS; syntax PASS. Browser, WebKit, real iPhone and VoiceOver not yet verified. Local Chromium wrapper points to missing binary. Full-package build and 28 LIVE source files/ZIP CRC and offline/standalone byte parity verified locally; require exact-head CI before release.
- Source review: PR184 f3780555 diff adds separate Quick Protocol code after existing builder, two hybrid CSS edits in protocol overview only; no peer branch writes. R02–R05/R08–R14 protected by existing CI, not newly certified.
- Next: exact-head CI, actual render/design inspection, full-app fictional physical iPhone acceptance, separately approved release process only.
