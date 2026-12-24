# Nexus OS 2.0 — isolated host preview readiness and CI scorecard
Stacked successor of qualified PR187 at 1a0106c17d1f8d84dce721b394f4ede5f361632b. Main 06b6a415d5992e94c5ac2f7eb30629f4b1f61214, release v0.9.27-beta.7. PR185, PR186, PR187 and app workstreams remain separate; no merge/deployment approval. The preceding comprehensive run 51474453695 passed 6/6 workflows, 24/24 scripts; artifact 17720704712 independently verified 578 CRC entries, 27 identical LIVE files, both review packs and 16-file primary parity; 250s vs baseline 659s. Source code runtime unchanged.

## Preview preparation
Create early and final host ZIPs from exact canonical fictional demo bytes. Hosted file allowlist: index.html, _headers, robots.txt. No LIVE ZIP, coordination report, credentials, or private evidence inside hosted directory. Keep source/approval evidence separately in authenticated Actions artifact. Headers draft restrictive CSP (no network connections, external code, forms, workers or framing), no referrer, no indexing, no cache. This does NOT create a site, authorize hosting or prove platform-side headers. Robots controls are not access control.

Local Chromium smoke on hosted-demo simulation plus the actual offline launcher: 320/390, light/dark; actual app load, Stash/Today navigation, fictional storage memory override, unrelated native storage sentinel unchanged, no page errors or outbound HTTP requests. Separate smoke artifact leaves original 24 comprehensive commands intact. Final host bundle requires exact candidate/checkout/run/attempt smoke evidence and comprehensive pass. No full deployment or physical iPhone claim. Eight unit cases PASS locally, JS syntax PASS, replayed qualified early artifact PASS. Actual browser CI pending.

## Read-only scorecard
Seven unit cases PASS locally. Read completed known workflow run/job timestamps (run + attempt exact, complete job inventory), elapsed wall window and runner job-seconds separately, percentage vs original, report unavailable/partial data explicitly. Add new completed run IDs via --run, compare only equivalent source/test coverage. Current run cannot be measured by its own in-flight job; next run or independently execute scorecard after completion. Request-to-preview and regression frequency not yet measured longitudinally.

## Publication approval gate (not executed)
1. Owner explicitly authorizes isolated preview hosting only, never production domain or existing production project.
2. Choose separate authenticated preview origin, with access restriction confirmed before exposing any preview. Do not use nexuspeplog.pages.dev or production GitHub Pages. No automatic deploy configured. Upload only the three allowlisted files from qualified final host ZIP; never upload dist or review pack.
3. Independently fetch expected index hash and verify all protective headers, no auth bypass, no production routes or data sharing. Verify actual browser and physical iPhone opening/fixture behavior; revoke/disconnect if any isolation check fails. Never label as production release.
4. Revisit module refactor after PR175/178/184 owner coordination. No runtime code moved here; existing contract checks remain. GitHub Projects board access still unverified. Roadmap not fully complete.

ONE NEXT ACTION: qualify new exact head and inspect host smoke + private scorecard artifacts, then seek scoped approval for separate authenticated preview hosting. Do not merge/deploy without separate approval.

## 2026-12-24 continuation
Separate preview deployed and authenticated; see `NEXUS_DEVELOPMENT_OS_PREVIEW_AUTOMATION.md` for latest checkpoint, automatic candidate packaging and promotion boundary. Previous history above retained.
