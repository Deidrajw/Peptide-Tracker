# Nexus Development OS 2.0 — integrated rehearsal (2026-12-24)

**Draft engineering candidate; no merge, production deployment, or new preview promotion authorized by this document.** Main observed `06b6a415d5992e94c5ac2f7eb30629f4b1f61214`, production v0.9.27-beta.7 last verified unchanged in Cloudflare at prior checkpoint. App workstreams PR175,178,184, historical PR176 and all other PRs preserved.

## Integration rehearsal
Phase 1 PR185 `2d36115fe5db650394b3665cb3d2b548fe77e5b1` (21 paths) and PR188 `437519f95067ec117d673c6c73bbecba41b73141` (17 paths) have zero intersecting changed filenames relative to main. PR186 `42cb052e` is ancestor of PR187 `1a0106c1`, which is ancestor of PR188; don't merge predecessor stack separately. Rehearsal starts from PR188 and imports exact PR185 Git blobs, including all 8 historical archive originals and original templates, updating only concise active pointers and engineering adoption evidence. The dedicated promotion branch and token are **not** incorporated; no PR job may access them. Source/runtime/release manifests stay byte-identical to main. No PR is closed or superseded without explicit approval.

## Roadmap evidence
| Phase | Implemented / verified | Remaining |
|---|---|---|
| 1 governance | Lean snapshot, workstream registry, original archive, templates, main source unchanged; PR185 6/6 CI | adoption on main separately approved |
| 2 speed | Same 24 browser commands, four shards, evidence collector, no weakened test. Comparable run 659s -> 260s (60.5% reduction, prior measured runs); runner-seconds 659 -> 803 (21.9% increase) | longer-term monitoring; no guarantee or cost inference |
| 3 preview | Canonical review packs, isolated Worker artifact; deployment run 51520515604 PASS, Worker cc154d7d; user 5/5 physical iPhone smoke pass | per-feature device qualification; rotate credential before 2027-03-24 |
| 4 architecture | Ordered 18 scripts/4 stylesheets contract, package parity, safe module inventory | incremental extraction only after shared writer/lifecycle/Quick Plans coordination; NOT a refactor. Do not move production paths under this ops workstream |
| 5 coordination | Project #1 14/14 open issues and 8/8 scoped active PRs verified; no duplicates, historical cards untouched; overlap snapshot | status/data sync is manual, not automatically inferred. Audit before subsequent workstream changes |
| 6 release evidence | exact head/checkout/run/attempt, candidate SHA256, browser outcomes, overlap and timing; existing primary parity guards retained | integrated rehearsal CI and explicit production-release approvals; longitudinal request-to-preview and regression rate not yet measured |

## Adoption procedure
1. Compare exact rehearsal against main and source PRs. Verify archive blobs and every protected runtime file unchanged. Run complete exact-head CI and retrieve final canonical artifacts; confirm 24 test commands, browser evidence, exact-source LIVE and isolated DEMO, manifest and archive parity. No secret, deployment job or new platform configuration.
2. Record results to rehearsal PR. Previous physical preview acceptance applies only to cc154d7d; do not infer full new-head feature/VoiceOver acceptance. App source unchanged does not replace engineering integrated test.
3. Seek exact explicit approval for **one** integrated engineering PR if qualified. Do not independently merge PR185–188 or PR176 without fresh comparison and scoped approval. Any eventual merge to main may trigger existing hosting integration, so user must explicitly authorize both merge and associated hosting effects. Current authorization prohibits both.
4. Before touching shared runtime, coordinate PR175/178/184. Continue existing feature workstreams independently. Next architecture prioritization: choose a pure helper outside the overlapping protected writer and lifecycle modules, characterize outputs and side effects on main, and open a separate development-only PR with no app behavior change. Avoid a rewrite, module bundler conversion or a competing ledger.
5. For preview updates, use only reviewed exact promotion manifest on `ops/nexus-preview-promotion`; no automatic unqualified PR deploy. See [separate runbook](https://github.com/Deidrajw/Peptide-Tracker/blob/ops/nexus-preview-promotion/docs/engineering/NEXUS_PREVIEW_PROMOTION_RUNBOOK.md).

**Next:** fresh exact-head qualification of this integrated rehearsal; retain every existing branch, PR and history. No production actions.