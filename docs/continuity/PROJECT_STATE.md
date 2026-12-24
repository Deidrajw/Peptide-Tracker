# Nexus — current project state
Updated 2026-12-23 | Phase 1 candidate; not adopted until approved and merged.

## Current baseline
- Main observed: `06b6a415d5992e94c5ac2f7eb30629f4b1f61214` (PR183 tooling-only merge).
- Primary: https://nexuspeplog.pages.dev/ — v0.9.27-beta.7; [Cloudflare parity](https://github.com/Deidrajw/Peptide-Tracker/actions/runs/51444069102) SUCCESS at main, [Pages integrity](https://github.com/Deidrajw/Peptide-Tracker/actions/runs/51444069121) SUCCESS, [mobile](https://github.com/Deidrajw/Peptide-Tracker/actions/runs/51444069063) SUCCESS, [build/parity](https://github.com/Deidrajw/Peptide-Tracker/actions/runs/51444069131) SUCCESS. Workflow evidence checked; no new direct device or personal-data inspection.
- PR181 naming released; app source 397c0abd; final publication source df7044eb; user-reported physical iPhone 7/7 for naming; VoiceOver/real records not tested. PR183 fixes generated publication metadata guard only.
- Architecture: root index.html, shared CSS, 01–12 ordered JS plus preparation, ledger, writer and historical diagnostic modules. Production records remain untouched.

## Where to resume
- Read [WORKSTREAMS](WORKSTREAMS.md) for current work, [DECISIONS](DECISIONS.md) for durable constraints, [REGRESSION](REGRESSION.md) for reusable test catalogue, [RELEASE_HISTORY](RELEASE_HISTORY.md) for published evidence. Read [operating model](../product/NEXUS_DEVELOPMENT_CONTROL_CENTRE.md) for branch/approval rules. Feature-specific past decisions MUST be consulted in the [preserved archive](archive/2026-12-23-phase1/README.md), relevant issue/PR, roadmap and DS2 coverage before changing behaviour.
- Refresh main, actual PR head and exact-head CI every session; this file is a snapshot, not live telemetry. No chat-to-chat synchronization.
- Active: #177/PR178 pause; PR175 multi-source Undo; #179/PR184 Quick Plans; Phase 1 ops. Detailed work and next action belongs in issue/PR, not copied into all four documents.
- Production approval is release-specific; no pending candidate is approved for merging/deployment in this ops session. No clinical certification implied.

**One next action (ops):** review and verify the Phase 1 draft, including archive equality and scope; seek explicit merge approval. App workstreams continue on their own branches; each consults current main and ownership table before application changes.
