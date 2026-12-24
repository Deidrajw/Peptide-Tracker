# Open work audit — 2026-12-23
Source: GitHub repository GET pulls?state=open&per_page=100 (page 2 empty) and issues?state=open&per_page=100. Main 06b6a415d5992e94c5ac2f7eb30629f4b1f61214. 50 open PRs, 14 open non-PR issues. Inventory only; no closures, labels, branch deletions, status changes, or approval inferred. Candidate duplicate families (nasal 147/149/150/151/152; search/calculator 136/143/144/146; historical release/doc branches) require exact diff/successor evidence review before any closure. Do not treat a title as proof of release. PR169 reference explicitly documented by PR175/176; PR142 reference pending reconciliation. PR176 predecessor candidate remains open.

| PR | Title | Head | Disposition |
|---|---|---|---|
| [#184](https://github.com/Deidrajw/Peptide-Tracker/pull/184) | Quick Plans #179 — isolated schedule and attribution foundation | `c8200ecd146813f43d93dee01fc7ae2754e49f0e` | Active / coordination, draft |
| [#178](https://github.com/Deidrajw/Peptide-Tracker/pull/178) | fix(protocol): individual and bulk pause/resume durable persistence (#177) | `4865a7ceedb2a1006ad6f569a1ab19b33f7b175b` | Active / coordination, draft |
| [#176](https://github.com/Deidrajw/Peptide-Tracker/pull/176) | docs(ops): establish Nexus cross-chat Development Control Centre | `8fb4517017e34a1ffefb9083d0fcfa7615799901` | Active / coordination, draft |
| [#175](https://github.com/Deidrajw/Peptide-Tracker/pull/175) | DRAFT: integrate PR169 exact multi-source Undo safely on Nexus beta.6 | `0f9589a8eaa5271c3b335be2e0a944d1341100cf` | Active / coordination, draft |
| [#169](https://github.com/Deidrajw/Peptide-Tracker/pull/169) | fix(dose): multi-source Review and exact atomic Undo | `b4b1e956e22e15d80937957fa11e9cbfe333413c` | Reference, no independent merge, draft |
| [#168](https://github.com/Deidrajw/Peptide-Tracker/pull/168) | docs: populated full-app UI/UX audit evidence | `5dae0d9f3821b205f321f565496a0c175a3b5f23` | Historical open; review required, draft |
| [#167](https://github.com/Deidrajw/Peptide-Tracker/pull/167) | docs: reconcile v0.9.27-beta.3 post-release evidence | `464c48e2b837faa488b49ccfd5f5babf1c816879` | Historical open; review required, draft |
| [#161](https://github.com/Deidrajw/Peptide-Tracker/pull/161) | Fix false expiry warnings on sealed-only kits | `3c2b9756619c579629b6f283daa41c596ab9a411` | Historical open; review required, draft |
| [#152](https://github.com/Deidrajw/Peptide-Tracker/pull/152) | DRAFT v0.9.26-beta.1: enable prepared nasal LIVE logging with exact-source protections | `e8e1769f60c16e9231030b14318b11ed906a0615` | Historical open; review required, draft |
| [#151](https://github.com/Deidrajw/Peptide-Tracker/pull/151) | DRAFT — guarded LIVE nasal logging activation and full-app release qualification | `4f7afda0900ff344c6a364daf9f21f4d816e057d` | Historical open; review required, draft |
| [#150](https://github.com/Deidrajw/Peptide-Tracker/pull/150) | DRAFT P0 integration: preserve PR146 UI, PR142 writer safety, PR149 nasal fail-closed preflight | `8c3a2808fe011da36bf9dd51b2e63ab6e1570ef5` | Historical open; review required, draft |
| [#149](https://github.com/Deidrajw/Peptide-Tracker/pull/149) | DRAFT P0 #148: prevent false LIVE nasal save invitation; keep safety gate off | `f89e8155e93e65231c3e6f7b7c534f76e962890a` | Historical open; review required, draft |
| [#147](https://github.com/Deidrajw/Peptide-Tracker/pull/147) | DRAFT: Explain disabled LIVE nasal save before dose confirmation | `410e7bd2e0bc661c3ebdf4d1f44b9b1225a18c66` | Historical open; review required, draft |
| [#146](https://github.com/Deidrajw/Peptide-Tracker/pull/146) | DRAFT: Combined search clear + injection recovery + read-only nasal calculator preview | `5738e3bae589398191a358b218f9a5da3b85333f` | Historical open; review required, draft |
| [#144](https://github.com/Deidrajw/Peptide-Tracker/pull/144) | Issue #138: Independent read-only nasal spray calculation mode | `ba9b1a314cf4a1d1ed52c8fd5b3c321afedbe357` | Historical open; review required, draft |
| [#143](https://github.com/Deidrajw/Peptide-Tracker/pull/143) | Issue #140: Accessible search-clear controls and DS2 icon refinement | `cbbcc8c0bd6d5f50f97a1d96576184a7c893557d` | Historical open; review required, draft |
| [#142](https://github.com/Deidrajw/Peptide-Tracker/pull/142) | P0: restore backed-dose saves with transient UI state and correct false device-storage warnings | `d99f1c98ba2a93b5809bc0f2b7c84d2a63407634` | Reference, no independent merge, draft |
| [#137](https://github.com/Deidrajw/Peptide-Tracker/pull/137) | Draft: gated publication-only release verification (no LIVE marker change) | `1bf1ebc6b1f4fca58b5fa596ce50507f3f883c66` | Historical open; review required, draft |
| [#136](https://github.com/Deidrajw/Peptide-Tracker/pull/136) | Fix calculator syringe capacity recovery without weakening draw safety | `4c39ce3512f9a4a9395d95155f47c33d387c4493` | Historical open; review required, draft |
| [#134](https://github.com/Deidrajw/Peptide-Tracker/pull/134) | fix(release): align PR132 release metadata and preserve stale-notes gate | `8f7d9712951f4646a2ed4cb22286b6406576941e` | Historical open; review required, draft |
| [#133](https://github.com/Deidrajw/Peptide-Tracker/pull/133) | docs: record PR #132 Cloudflare deployment and release-readiness blocker | `7af3e5419c146254ce11d731b2e590ca8e04df1d` | Historical open; review required, draft |
| [#128](https://github.com/Deidrajw/Peptide-Tracker/pull/128) | release: publish v0.9.22-beta verified Cloudflare metadata and continuity | `94d798827067a3c868f520837e19f079d6d24291` | Historical open; review required, not draft |
| [#122](https://github.com/Deidrajw/Peptide-Tracker/pull/122) | docs(product): Nexus future discovery and UX inspiration register | `93a293fac352d266c3312d51ce816c6f5e73d9a4` | Historical open; review required, draft |
| [#121](https://github.com/Deidrajw/Peptide-Tracker/pull/121) | audit: v0.9.20 medical and calculator claims matrix (docs only) | `9017d0f5642c02e4d723f81668277fadbb7ea01d` | Historical open; review required, draft |
| [#118](https://github.com/Deidrajw/Peptide-Tracker/pull/118) | design: reduce redundant detail dividers and fix pale light-theme modal actions | `e2d97a1c7bd1d8818ca8e04dae9f37f256372aab` | Historical open; review required, draft |
| [#110](https://github.com/Deidrajw/Peptide-Tracker/pull/110) | WIP: Issue #109 exact kit experience parity for premixed blends | `682414872d998f80b335a8278f8e95dd9065d7b5` | Historical open; review required, not draft |
| [#108](https://github.com/Deidrajw/Peptide-Tracker/pull/108) | docs: finalize deployed v0.9.19 blend and Protocol iPhone fixes | `cb3c49263191d76b8b0128e1eaf40ef1963699b4` | Historical open; review required, not draft |
| [#107](https://github.com/Deidrajw/Peptide-Tracker/pull/107) | docs: finalize v0.9.19 published release and iPhone QA handoff | `3f5a09d4b313c1c63e78eb2f8a08b1d70684264a` | Historical open; review required, not draft |
| [#95](https://github.com/Deidrajw/Peptide-Tracker/pull/95) | v0.9.18-beta: activate verified What's New + finalize Cloudflare release record | `9072ba5b8e8f3a8d7e5680f0722f18f4d9af19d6` | Historical open; review required, not draft |
| [#93](https://github.com/Deidrajw/Peptide-Tracker/pull/93) | Preview setup: Nexus consolidated readiness branch | `2be967ea16b27f0f76d6979d2944c68d6b9703d3` | Historical open; review required, draft |
| [#92](https://github.com/Deidrajw/Peptide-Tracker/pull/92) | Plan: consolidated Nexus product and store-readiness improvement batch | `bab19c8e05f77223bad1de24b47a8b8d5e26ed3e` | Historical open; review required, not draft |
| [#91](https://github.com/Deidrajw/Peptide-Tracker/pull/91) | Draft privacy information screen | `87b1967566e376de6c79b86da9dd1f490eb0442a` | Historical open; review required, draft |
| [#90](https://github.com/Deidrajw/Peptide-Tracker/pull/90) | docs: reconcile v0.9.17 release and begin privacy / permission data-flow audit | `c56c3b2481aa9876c0ff39b1109ba997af6fdb0f` | Historical open; review required, not draft |
| [#88](https://github.com/Deidrajw/Peptide-Tracker/pull/88) | docs: reconcile v0.9.16-beta onboarding merge and actual QA | `2d20b5878341eddf80f8e918a6e2a1a68c440066` | Historical open; review required, not draft |
| [#83](https://github.com/Deidrajw/Peptide-Tracker/pull/83) | docs: record verified card-header parity release and iPhone acceptance gate | `68484aea74f0fcdee3608d086971d869c5a7e41e` | Historical open; review required, not draft |
| [#81](https://github.com/Deidrajw/Peptide-Tracker/pull/81) | docs: reconcile verified unified UX release and remaining validation | `7a3741a5b281f04dc4db4b72504e93dff6abbe96` | Historical open; review required, not draft |
| [#79](https://github.com/Deidrajw/Peptide-Tracker/pull/79) | docs: reconcile A6a merged release and verified CI evidence | `0253113d4e9065abb9be59f45a2827befb4ed74c` | Historical open; review required, not draft |
| [#77](https://github.com/Deidrajw/Peptide-Tracker/pull/77) | docs: reconcile A5 merge and audit safe A6 Journal / Insights linking | `e0de2f1882ef6c7f1174e60252bb0a442cf59a58` | Historical open; review required, not draft |
| [#75](https://github.com/Deidrajw/Peptide-Tracker/pull/75) | Continuity: record A4 merged, tests and next Goals evidence links | `4fab47d0cffd44e108e8cb4b75ba040f2e7ba594` | Historical open; review required, not draft |
| [#73](https://github.com/Deidrajw/Peptide-Tracker/pull/73) | Connected Goals A4 (stacked): four flexible goal progress models | `941461e56f888497ce2bb4a235f38e8e6d823670` | Historical open; review required, not draft |
| [#70](https://github.com/Deidrajw/Peptide-Tracker/pull/70) | Continuity: record Protocol filters A1 merged and next Goal links | `deda8a19117f2d92c1955359eadbbb8d8f37df22` | Historical open; review required, not draft |
| [#67](https://github.com/Deidrajw/Peptide-Tracker/pull/67) | REVIEW ONLY: Rebase Measurement Calculator safety corrections onto current Nexus | `be9104ab2fbc54fad4caf7ffed57e87c95cc535c` | Historical open; review required, not draft |
| [#66](https://github.com/Deidrajw/Peptide-Tracker/pull/66) | Continuity: record Stash empty-state PR #65 merge and release evidence | `5fa7508188b874308a1286b94d6b5214ad1cf2f7` | Historical open; review required, not draft |
| [#64](https://github.com/Deidrajw/Peptide-Tracker/pull/64) | Continuity: record merged Stash PR #63 and remaining Cloudflare verification | `db8c4f5984e3168c0b0a217264a60822c556aeeb` | Historical open; review required, not draft |
| [#61](https://github.com/Deidrajw/Peptide-Tracker/pull/61) | Stash: unify kit management headers and fix clipped Sort chevron | `4580c8537b4e2ceee67a513bb4a0c39153630cb5` | Historical open; review required, not draft |
| [#59](https://github.com/Deidrajw/Peptide-Tracker/pull/59) | docs: record v0.9.15 Plans merge and calculator safety gates | `35650a26263e542e5023e30bc0592b50c2686475` | Historical open; review required, not draft |
| [#58](https://github.com/Deidrajw/Peptide-Tracker/pull/58) | DRAFT: approved Nexus neon prism app icon (asset upload required) | `bbbfc23c64cb23d9a4e6d62fbf76fc9503819e63` | Historical open; review required, draft |
| [#41](https://github.com/Deidrajw/Peptide-Tracker/pull/41) | DESIGN REVIEW ONLY: Stash cards, Add Kit and scalable Combo Dose | `5f0d86a270af0d8e7b2755e2afe36a2874ccc730` | Historical open; review required, draft |
| [#40](https://github.com/Deidrajw/Peptide-Tracker/pull/40) | REVIEW ONLY: Measurement Calculator arithmetic safety candidate | `52c074ed0a97d0234b5a2d10333d84c86d57d47c` | Historical open; review required, not draft |
| [#2](https://github.com/Deidrajw/Peptide-Tracker/pull/2) | Nexus: modularize deployed application into ordered assets | `5a5c10b630a6d2efad238d1fa592ea3bf2f18370` | Historical open; review required, not draft |

## Open issues
| Issue | Title |
|---|---|
| [#179](https://github.com/Deidrajw/Peptide-Tracker/issues/179) | Future UX: Quick Plans — lightweight recurring and as-needed tracking |
| [#177](https://github.com/Deidrajw/Peptide-Tracker/issues/177) | bug(protocol): intermittent individual and bulk pause storage-save warning |
| [#171](https://github.com/Deidrajw/Peptide-Tracker/issues/171) | bug(stash): vial preparation details disagree with Edit Reconstitution BAC volume |
| [#170](https://github.com/Deidrajw/Peptide-Tracker/issues/170) | bug(stash): premixed blend vial unexpectedly becomes empty / no open source |
| [#157](https://github.com/Deidrajw/Peptide-Tracker/issues/157) | Protocol Builder — End on date option and simplified Phases UX (DS2 preview) |
| [#148](https://github.com/Deidrajw/Peptide-Tracker/issues/148) | P0: Enable guarded LIVE prepared nasal spray logging only after shared-writer acceptance |
| [#145](https://github.com/Deidrajw/Peptide-Tracker/issues/145) | Future UX: protocol-first multi-compound creation, management and overlap visibility |
| [#141](https://github.com/Deidrajw/Peptide-Tracker/issues/141) | P0 data integrity: backed-dose save falsely warns of device storage failure; persistent banner; missing Today visibility |
| [#140](https://github.com/Deidrajw/Peptide-Tracker/issues/140) | App-wide search UX audit: accessible clear-query controls |
| [#139](https://github.com/Deidrajw/Peptide-Tracker/issues/139) | App-wide search audit: one-tap clear X on every searchable field |
| [#138](https://github.com/Deidrajw/Peptide-Tracker/issues/138) | Nasal spray dose calculator — independent read-only calculation mode |
| [#112](https://github.com/Deidrajw/Peptide-Tracker/issues/112) | App-wide light/dark contrast: modal actions, muted text, protocol and calendar audit |
| [#109](https://github.com/Deidrajw/Peptide-Tracker/issues/109) | P0: Exact UI parity for premixed blends and regular kits — Prepare, Open Vial, Log Dose, Stash |
| [#48](https://github.com/Deidrajw/Peptide-Tracker/issues/48) | Cross-screen UI coherence: duplicate chevrons, Stash/Plans density, Combo Dose blend eligibility and picker clipping |

Live project membership not verified: connector rejected Projects endpoint; signed-out browser 404. Historical PR176 evidence confirms 12 earlier issues. Do not mutate board until authenticated review. New #177 and #179 membership must be checked without duplication.
