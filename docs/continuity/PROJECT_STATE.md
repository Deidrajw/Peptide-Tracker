# Nexus — current project state
Updated 2026-12-25 | Development OS 2.0 adopted; v0.9.27-beta.7.1 primary app deployment verified.

## Verified baseline and next action
- User explicitly authorized PR191 only after exact candidate 63f6bb11417e004b2d27f7703eb4dbbc2fb49391 9/9 workflows, 24/24 browser, 4/4 fictional loopback, artifact 17861393232; [physical iPhone 5/5](https://github.com/Deidrajw/Peptide-Tracker/pull/191#issuecomment-8072796567) on Worker 6468ba79. VoiceOver/real records not tested.
- PR191 squash merged 9e0668ccc194af87d56f8cfac7199970c9d4e9b5; entire Git tree equals qualified head (including eight preserved historical archives). 28/28 Git blobs and independent HTTPS source bytes matched both primary https://nexuspeplog.pages.dev/ and secondary https://deidrajw.github.io/Peptide-Tracker/ at 2026-12-25T17:58:11.565Z; [primary workflow](https://github.com/Deidrajw/Peptide-Tracker/actions/runs/51825418493) SUCCESS, artifact 17864575425; [Pages integrity](https://github.com/Deidrajw/Peptide-Tracker/actions/runs/51825418468) and [Pages deployment](https://github.com/Deidrajw/Peptide-Tracker/actions/runs/51825417423) SUCCESS. Publication metadata-only finalization follows verified app deployment; final served metadata parity still to verify.
- PR175,176,178,184,185–190 remain open at original heads. No existing feature branch, data schema, storage, clinical math, or user records modified by release. No charges or hosting configuration changes. Separate preview unchanged.
**One next action:** verify final publication-only metadata parity; then continue feature development, starting with refreshing PR175/178/184 against latest main, without merging any additional PR. Reconcile Quick Plans release ledger before feature qualification; no new Development OS phase.

## Preserved historical rehearsal snapshots
# Nexus — current project state
Updated 2026-12-24 | Integrated Development OS 2.0 rehearsal candidate; not adopted until explicitly approved and merged.

## Current baseline
- Main observed: `06b6a415d5992e94c5ac2f7eb30629f4b1f61214` (PR183 tooling-only merge).
- Primary: https://nexuspeplog.pages.dev/ — v0.9.27-beta.7; [Cloudflare parity](https://github.com/Deidrajw/Peptide-Tracker/actions/runs/51444069102) SUCCESS at main, [Pages integrity](https://github.com/Deidrajw/Peptide-Tracker/actions/runs/51444069121) SUCCESS, [mobile](https://github.com/Deidrajw/Peptide-Tracker/actions/runs/51444069063) SUCCESS, [build/parity](https://github.com/Deidrajw/Peptide-Tracker/actions/runs/51444069131) SUCCESS. Workflow evidence checked; no new direct device or personal-data inspection.
- PR181 naming released; app source 397c0abd; final publication source df7044eb; user-reported physical iPhone 7/7 for naming; VoiceOver/real records not tested. PR183 fixes generated publication metadata guard only.
- Architecture: root index.html, shared CSS, 01–12 ordered JS plus preparation, ledger, writer and historical diagnostic modules. Production records remain untouched.

## Where to resume
- Read [WORKSTREAMS](WORKSTREAMS.md) for current work, [DECISIONS](DECISIONS.md) for durable constraints, [REGRESSION](REGRESSION.md) for reusable test catalogue, [RELEASE_HISTORY](RELEASE_HISTORY.md) for published evidence. Read [operating model](../product/NEXUS_DEVELOPMENT_CONTROL_CENTRE.md) for branch/approval rules. Feature-specific past decisions MUST be consulted in the [preserved archive](archive/2026-12-23-phase1/README.md), relevant issue/PR, roadmap and DS2 coverage before changing behaviour.
- Refresh main, actual PR head and exact-head CI every session; this file is a snapshot, not live telemetry. No chat-to-chat synchronization.
- Active: #177/PR178 pause; PR175 multi-source Undo; #179/PR184 Quick Plans; separate Development OS rehearsal. Detailed work and next action belongs in issue/PR, not copied into all four documents.
- Production approval is release-specific; no pending candidate is approved for merging/deployment in this ops session. No clinical certification implied.

- Separate authenticated fictional [preview](https://nexus-fictional-preview.deidra-j-wilson.workers.dev/) Worker `cc154d7d` / candidate `437519f9`; promotion workflow [51520515604](https://github.com/Deidrajw/Peptide-Tracker/actions/runs/51520515604) PASS, physical iPhone smoke 5/5 user reported. Not a production release. See [adoption/runbook](../engineering/NEXUS_DEVELOPMENT_OS_ADOPTION.md).
- Project #1: 14/14 open issues and eight scoped open PRs verified on existing board on 2026-12-24; new items default Todo, no issue state/PR disposition or existing field changes.

**One next action (ops):** qualify the integrated rehearsal exact head, inspect artifacts and request separate explicit adoption approval only after successful checks. App workstreams continue independently; no production deployment or PR merge.

## 2026-12-25 — Phase 4 extraction rehearsal
See [module boundary checkpoint](../engineering/NEXUS_PHASE4_MODULE_BOUNDARY.md). New integrated draft based on PR189 plus PR190 hardening; independent of existing branches. Main and published version unchanged. Next action: verify six exact-head workflows and matching 28-file candidate artifact before further extraction. No production release approval.

## 2026-12-25 — Phase 4B continuation
Main 06b6a415 unchanged; PR191 prior ff796eac qualified 9/9 + 24/24 browser and 4/4 loopback. Same draft now moves one additional read-only disclosure renderer, no new script request, and automatically discovers active PR overlap. Full [adoption route](../engineering/NEXUS_DEVELOPMENT_OS_ADOPTION.md). Next action: qualify the new exact head and validate coordination report. Existing feature drafts untouched. No release approval.

## 2026-12-25 — Finite Phase 4 exit, versioned adoption rehearsal
PR191 continues from qualified e17c74bb (9/9 workflows, 24/24 browser, 4/4 fictional loopback, artifact 17859992530). See [finite exit and adoption criteria](../engineering/NEXUS_DEVELOPMENT_OS_EXIT_AND_ADOPTION.md). Draft v0.9.27-beta.7.1 pending, previous beta.7 publication archived with evidence. No new UI layout or data/permission change. Local 41 Python, 18 readiness, exact helper contracts, 28-file source and offline CRC, strict release gate passed. New exact-head CI pending; no new iPhone acceptance. No merge/deploy/preview promotion or publication approval. Stop Phase 4 engineering once A1–A7 verified; then explicit adoption approval required.
