# Nexus — release ledger
Phase 1 candidate. Pre-cutover ledger preserved in full, byte-for-byte: [historical RELEASE_HISTORY](archive/2026-12-23-phase1/main/RELEASE_HISTORY.md). It includes all prior releases, intermediate checkpoints, failures and exact evidence; no history discarded. For older entries consult that ledger and canonical release manifests. New entries are append-only; one row per published release or documented correction, not every CI attempt. Candidate work belongs on PRs.

| Release | Verified publication / evidence | Scope and limitations |
|---|---|---|
| v0.9.27-beta.7 | PR181 app merge 397c0abd; published metadata df7044eb, [final parity 16/16](https://github.com/Deidrajw/Peptide-Tracker/actions/runs/51439270919); independently recorded 27/27 source parity, candidate 9/9 CI, 8/8 browser and 80/80 synthetic math. PR183 tooling merge 06b6a415; [post-merge parity](https://github.com/Deidrajw/Peptide-Tracker/actions/runs/51444069102) and [build](https://github.com/Deidrajw/Peptide-Tracker/actions/runs/51444069131) SUCCESS. | Optional protocol naming, no migration or saved-data changes. User-reported physical iPhone 7/7 naming; VoiceOver/real data not tested. Tooling fix not a new app version. |
| v0.9.27-beta.6 | PR173 app merge 169cf617; final publication 31906707; [parity 16/16](https://github.com/Deidrajw/Peptide-Tracker/actions/runs/44879888719); prior exact candidate 10/10 CI. | Background-first read-only historical diagnostic, no automatic stock repair. Physical iPhone Stash/Vial Actions and Log Dose user-reported pass in scoped fixtures; VoiceOver/real historical truth not tested. |
| Earlier versions | [Complete preserved ledger](archive/2026-12-23-phase1/main/RELEASE_HISTORY.md) | Historical evidence remains authoritative at its exact version and test date. |

No new production release in Phase 1. Record future release version, app SHA, approved PR, exact candidate checks/artifacts, primary Cloudflare parity workflow, publication metadata, data impact and scope/limits of device acceptance. Do not label a branch candidate or merge as deployed.

## 2026-12-25 — Engineering rehearsal, not a release
PR190 exact-head 52584b76 six workflows PASS, read-only Cloudflare baseline parity 27/27. Integrated module rehearsal builds 28-file source candidate from beta.7 without changing production. No merge, publication or release designation.

## 2026-12-25 — Phase 4B engineering checkpoint, not release
PR191 ff796eac qualification 9/9, 24/24 browser; exact final artifact 17860155947. Subsequent draft continues presentation extraction and coordination discovery. No version change, publication, merge or preview promotion.

## 2026-12-25 — Pending engineering maintenance candidate
Prior e17c74bb qualified 9/9, 24/24, final artifact 17859992530. New pending v0.9.27-beta.7.1 on PR191; beta.7 published history moved into canonical ledger using existing verified publication evidence. Not released; actual publication date/commit null. No production or preview changes.

## 2026-12-25 — v0.9.27-beta.7.1 application publication verified
- User explicitly authorized PR191 only after exact candidate 63f6bb11417e004b2d27f7703eb4dbbc2fb49391 9/9 workflows, 24/24 browser, 4/4 fictional loopback, artifact 17861393232; [physical iPhone 5/5](https://github.com/Deidrajw/Peptide-Tracker/pull/191#issuecomment-8072796567) on Worker 6468ba79. VoiceOver/real records not tested.
- PR191 squash merged 9e0668ccc194af87d56f8cfac7199970c9d4e9b5; entire Git tree equals qualified head (including eight preserved historical archives). 28/28 Git blobs and independent HTTPS source bytes matched both primary https://nexuspeplog.pages.dev/ and secondary https://deidrajw.github.io/Peptide-Tracker/ at 2026-12-25T17:58:11.565Z; [primary workflow](https://github.com/Deidrajw/Peptide-Tracker/actions/runs/51825418493) SUCCESS, artifact 17864575425; [Pages integrity](https://github.com/Deidrajw/Peptide-Tracker/actions/runs/51825418468) and [Pages deployment](https://github.com/Deidrajw/Peptide-Tracker/actions/runs/51825417423) SUCCESS. Publication metadata-only finalization follows verified app deployment; final served metadata parity still to verify.
- PR175,176,178,184,185–190 remain open at original heads. No existing feature branch, data schema, storage, clinical math, or user records modified by release. No charges or hosting configuration changes. Separate preview unchanged.

## 2026-12-25 — final beta.7.1 publication metadata parity
- Publication-only finalization `7b9c1527`: exact-head [Cloudflare production release parity #51825710238](https://github.com/Deidrajw/Peptide-Tracker/actions/runs/51825710238) SUCCESS, verification job logged `verified: true`, immutable artifact 17864341899; Pages integrity #51825710183, build #51825710166 and mobile #51825710226 SUCCESS. Earlier PR191 direct byte comparison remains the independent app-deployment evidence; no additional deployment initiated.
No new production release. PR175 candidate evidence is maintained in the draft and [archived branch ledger](archive/2026-12-25-pr175/RELEASE_HISTORY.md).

## 2026-12-29 — v0.9.27-beta.7.2 pending candidate, not a publication
PR175 accepted app source `7ebfdd89b927362613774aec7860f53bcf94c6de` 8/8 CI, 24/24 browser, 4/4 loopback, official artifact 17890105391; [user-reported physical iPhone 9/9 incl. VoiceOver](https://github.com/Deidrajw/Peptide-Tracker/pull/175#issuecomment-8210355955). Previous published beta.7.1 moved to canonical history with verified publication evidence; beta.7.2 pending/date and commit null. New release notes and title/generated block only; exact-head qualification and distinct release approval pending. No new published release or real-data testing.

## 2026-12-30 — v0.9.27-beta.7.2 app publication verified
- Explicit PR175-only user approval; qualified candidate a9ea8c19e329d30cbcd25b4b12ad74e4a9eca61b 9/9 CI, 24/24 browser, 80/80 synthetic math, 4/4 loopback, final artifact 18212931419 independently 28/28 source, CRC and canonical parity. Physical iPhone 9/9 incl. VoiceOver user reported at unchanged feature source 7ebfdd89.
- Squash merged c1df4b1468584eae9959c20ed4f0da888e74609c; 272-blob tree exact qualified source. Dedicated [primary parity #52689886013](https://github.com/Deidrajw/Peptide-Tracker/actions/runs/52689886013) SUCCESS, artifact 18215293831 verified true 16/16 2026-12-30T05:51:06.331Z; independent primary and secondary 28/28 at 05:52:03.893533Z. Secondary rollout initially 23/28, caught up without intervention. Publication metadata retains verified source commit, date and release-specific changes; final metadata parity separate. No migration or automatic repair; no real records tested. PR178/184 unchanged.

## 2026-12-30 — Final beta.7.2 metadata parity
Published main d81ab927f65afc90ab93753bbaa066b746d19466: [Cloudflare #52690532018](https://github.com/Deidrajw/Peptide-Tracker/actions/runs/52690532018) SUCCESS, immutable artifact 18215059513 verified true 16/16; independent HTTP bytes 28/28 both hosts against source artifact 18214883325. Main comprehensive #52690532027 pending at checkpoint. No new release. PR178 integration only, historical branch ledger [archived](archive/2026-12-30-pr178/RELEASE_HISTORY.md).

## 2026-12-30 — beta.7.2 final CI confirmation; PR178 pending candidate (not a publication)
Main d81ab927 all four final push workflows SUCCESS, including #52690532027. PR178 f3e2747a 8/8 CI, artifact 18216711391 verified, [physical iPhone 10/10](https://github.com/Deidrajw/Peptide-Tracker/pull/178#issuecomment-8225134320). Pending beta.7.3 metadata prepared only; published beta.7.2 preserved in canonical history. No release or deployment authorization, no published date or app commit assigned.

## 2026-12-30 — v0.9.27-beta.7.3 application publication verified
- Explicit PR178-only approval; exact candidate 5662cf566879b4baf18a41f8defc6ce9a9473ffe 9/9 CI, 24/24 browser, 8/8 dedicated pause, 80/80 synthetic math, 4/4 fictional loopback, artifact 18252084149 independently 28/28 exact sources and CRC. [User-reported physical iPhone 10/10 including VoiceOver](https://github.com/Deidrajw/Peptide-Tracker/pull/178#issuecomment-8225134320) at f3e2747a unchanged functional scope.
- Sole squash 29efb6060b22772db627b916d2a0e0a231700424; all 23 changed blobs match candidate. [Primary parity #52823370092](https://github.com/Deidrajw/Peptide-Tracker/actions/runs/52823370092) SUCCESS artifact 18271600882 verified true 16/16 2026-12-30T19:27:21.651Z; independent both-host 28/28 at 19:28:15.214183Z, secondary initial 24/28 transient corrected. No migration or real records tested. Final publication metadata verification separate. PR184 preserved.

## 2026-12-30 — PR184 baseline reconciliation (draft only)
Final published main 4c1e0fceaac305d8cbdfd7845436b1fc9a78f127; independent both-host 28/28 at 22:39:37Z; app merge #52823370018 PASS. Metadata #52823801146 attempt 3 source and four browser jobs PASS; official collector FAIL because name lookup downloaded attempt 2 visual 18284161168 instead of attempt 3 visual 18283557548. Immutable attempt 3 artifact IDs 18284335623, 18283557548, 18284387354, 18284606023, 18283797728, 18284206746 independently CRC verified; unmodified strict collector PASS 24/24 same head/run/attempt, review pack and fictional host smoke PASS, LIVE 28/28 bytes same published expected. Official CI remains red; no gate bypass or additional production release. [Evidence](https://github.com/Deidrajw/Peptide-Tracker/pull/178#issuecomment-8238028274).

PR184 baseline reconciliation is a development checkpoint only, not a published release.


## 2026-12-30 — Quick Protocol discoverability correction (draft only)
Final baseline evidence: main `4c1e0fce` clean metadata CI #52862828658 SUCCESS, official artifact 18286459427 CRC 593 and 24/24 strict browser; both production hosts 28/28 independently. PR184 `f5d989e9` passed 10/10 exact-head CI, 24/24 comprehensive, 27/27 model, 25/25 persistence, 8/8 DEMO + 8/8 LIVE, 4/4 loopback, final artifact 18287570730 (593 CRC; 28/28 LIVE; identical early/final canonical packages). Device feedback: attachment initially could not load, then user could not find Quick Plans; user clarified Quick Protocols. Physical acceptance not passed. See [PR184 evidence](https://github.com/Deidrajw/Peptide-Tracker/pull/184#issuecomment-8238249767) and [feedback](https://github.com/Deidrajw/Peptide-Tracker/pull/184#issuecomment-8239207302). Issue #192 remains open for rerun artifact selection, not a current baseline blocker.

User approved the Quick Protocols naming and single Create protocol chooser (Quick Protocol / Full Protocol). Candidate v0.9.27-beta.8-dev.2, draft-only: existing full builder entry preserved, Quick Protocol drafts surfaced directly below CTA, no empty secondary create section, internal quickPlans storage/model/verified writer unchanged. Native model 27/27, scoped persistence 25/25, existing pause persistence PASS; fresh browser suite updated to actual primary navigation and both chooser routes, cancel, minimum targets/no overflow, draft edit and protected snapshots. Local browser blocked by missing executable; exact-head GitHub CI and device acceptance pending. No activation, lifecycle, schedule ownership, attribution or real-data changes. No merge/deploy.

## 2026-12-30 — PR184 candidate checkpoint only (not a publication)
Prior dev.2 cdbfc751 10/10 exact-head workflow conclusions SUCCESS. Dev.3 adds optional Quick Protocol shortcut; publication remains pending with no date/commit. Main beta.7.3 unchanged, independent 28/28 both hosts 2026-12-31T00:38:33Z. No merge/deploy.

## 2026-12-30 — PR184 dev.3 acceptance and dev.4 candidate (not publication)
Dev.3 a12d2a37 user-reported fictional iPhone functional 11/11, visual consistency unresolved, CI 9/10 with Combo Dose timeout. Dev.4 DS2 reuse and fixture readiness only; pending exact CI and design acceptance. Main beta.7.3 unchanged; no merge/deploy. Governance PR194 7/7 qualified workflow conclusions; not adopted.
