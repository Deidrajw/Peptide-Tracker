# Development OS 2.0 — finite Phase 4 exit and adoption packet
2026-12-25 | Main 06b6a415d5992e94c5ac2f7eb30629f4b1f61214 | PR191 prior qualified head e17c74bb4e6d94ba20b3f3cba30f8f3615d22998

## Scope and definition of done

Phase 4 targets safe incremental maintainability, not a rewrite or a target number of modules. The architecture is sufficiently partitioned for this OS initiative when each criterion below passes on one exact candidate. Future improvements are feature-driven and separate.

| ID | Engineering exit criterion | Evidence at draft preparation |
| --- | --- | --- |
| A1 | Complete load order and exact 28-file source package; fail on extra/missing files even if manifest agrees | Review pack inventory now includes all four icons and exact ordered paths; local build, negative tests PASS |
| A2 | Pure presentation helper seam, exact bytes and consumers, no new script requests | Two helpers consolidated, 19 app scripts; exact baseline reconstruction and isolated contracts PASS |
| A3 | High-risk writer, inventory, calculations, scheduling, data schema, storage, UI controls unchanged except generated release metadata | PR191-only adoption guard checks entire assets/index/release changed path set, exact reconstructed JS07/08, exact index and JS02 outside generated block; local actual-source checks PASS. Baseline changes fail closed. |
| A4 | Historical documents and release records preserved | Eight historical originals verified against main/PR176 Git blobs; guard pins all eight. Published ledger keeps all earlier entries and archives exact beta.7. |
| A5 | Scoped open PR coordination complete; no unapproved branch changes | Prior e17c74bb live scan 11/11, 31 overlaps, zero errors. Fresh final scan required. |
| A6 | Strict pending release preparation passes | Draft v0.9.27-beta.7.1 (below Quick Plans beta.8 line), generated notes, previous publication evidence; local strict gate PASS; no published timestamp/commit on new candidate. |
| A7 | Fresh exact-head CI + full artifact proof | Pending until all nine workflows, 24/24 browser, 4/4 loopback, archive integrity and final review evidence verify. |

The new guard runs only on PR191 in the existing source-validation job; permanent packaging, module tests, writer/regression tests and coordination checks remain in the normal workflow. Later feature work is not pinned to this historical baseline. No new workflow job, runtime dependency or credential. No change to dosing/quantity/medical calculations, production data, storage, permissions or hosting configuration. The only new candidate-runtime difference from e17c74bb is generated release metadata/title. A guard pass proves the scoped bytes and metadata, not clinical correctness, physical acceptance or production deployment.

## Adoption sequence (approval gated)

1. Refresh main and all relevant PR heads. Confirm A1–A7 with exact GitHub head and artifact. The earlier e17c74bb candidate remains qualified; this versioned candidate must independently pass.
2. Review PR191 as **one** integrated candidate. PR185–190 and PR176 are retained as historical/parallel drafts, not sequential merges. PR175, PR178 and PR184 are independent feature workstreams. PR184 now shares index/title, generated release metadata and release ledger paths; after any approved adoption rebase its generated release metadata against refreshed main and carry forward both publications. No combined feature QA claimed.
3. Physical iPhone acceptance is separate from Chromium/WebKit. The cc154d7d user pass applies only to that hosted preview. For this candidate, test fictional full-app navigation, Today disclosure/menu, light/dark, release information; no production-data import. New preview promotion, if desired, is a separately approved exact isolated Worker action; no automatic promotion from this PR.
4. **Stop for explicit approval** for exact qualified PR191, version, merge and resulting primary hosting deployment. No merge or deploy is authorized by this plan. Confirm main and CI still match, ensure no competing feature integration, and review release preparation. If main moved, requalify; do not bypass adoption guard.
5. Only after explicit approval, follow existing protected release procedure; verify actual Cloudflare and GitHub Pages served bytes for all 28 files, publication metadata, and history, then separately record/verify the publication state and reconcile feature workstreams. Never mark an unverified deployment published. Preserve original PRs/archives; closure or cleanup is separate approval.

After A1–A7 pass, Phase 4 engineering is complete and further extracts stop. Official adoption remains blocked until physical acceptance/release approval and verified deployment. Next priority after adoption: feature delivery, not another roadmap expansion.

## Candidate release note
v0.9.27-beta.7.1 is pending, engineering-only maintenance: same screens, helper markup, storage, calculations and explicit user-confirmed actions. No migration or new permissions. All prior versions remain in the published ledger. Previous e17c74bb exact CI 9/9 and artifact 17859992530 do not qualify new candidate. Local 41 Python tests, 18 release tests, exact presentation and status contracts, versioned build and strict release preparation PASS; current GitHub CI pending.

## 2026-12-25 — Verified adoption supersedes preparation status
A1–A7 PASS; scoped physical iPhone 5/5 PASS. - User explicitly authorized PR191 only after exact candidate 63f6bb11417e004b2d27f7703eb4dbbc2fb49391 9/9 workflows, 24/24 browser, 4/4 fictional loopback, artifact 17861393232; [physical iPhone 5/5](https://github.com/Deidrajw/Peptide-Tracker/pull/191#issuecomment-8072796567) on Worker 6468ba79. VoiceOver/real records not tested.
- PR191 squash merged 9e0668ccc194af87d56f8cfac7199970c9d4e9b5; entire Git tree equals qualified head (including eight preserved historical archives). 28/28 Git blobs and independent HTTPS source bytes matched both primary https://nexuspeplog.pages.dev/ and secondary https://deidrajw.github.io/Peptide-Tracker/ at 2026-12-25T17:58:11.565Z; [primary workflow](https://github.com/Deidrajw/Peptide-Tracker/actions/runs/51825418493) SUCCESS, artifact 17864575425; [Pages integrity](https://github.com/Deidrajw/Peptide-Tracker/actions/runs/51825418468) and [Pages deployment](https://github.com/Deidrajw/Peptide-Tracker/actions/runs/51825417423) SUCCESS. Publication metadata-only finalization follows verified app deployment; final served metadata parity still to verify.
- PR175,176,178,184,185–190 remain open at original heads. No existing feature branch, data schema, storage, clinical math, or user records modified by release. No charges or hosting configuration changes. Separate preview unchanged.
Engineering roadmap closed; verified production app adopted. Final publication-only metadata parity remains the last operational check. Resume product work; no extra module extraction phase.
