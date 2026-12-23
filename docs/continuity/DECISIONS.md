## 2026-12-23 — Quick Plans qualification boundary
- Exact ea3bec00 automated isolated wizard verified 8/8; no implied approval or device acceptance. Before activation, preserve existing full/legacy owners without silent transfers. A new compound log, Track, tuning, or full-protocol save can create an active legacy record; never reuse those default-schedule paths for flexible or PRN Quick Plan logging. Reverse ownership checks must be enforced before mutation and under the same verified writer; distinguish historical dose container from schedule ownership explicitly, without guessing or migrating existing records. No runtime activation until PR175/178 coordination and tests. Additional LIVE browser QA is test-only; no production deployment authorized.

## 2026-12-23 — PR183 merged / Quick Plans draft wizard candidate
- User explicitly approved PR183 only; merged 06b6a415, primary verified. PR184 remains draft and unapproved for release. Two-step Quick Plans create/edit draft with separate Protocol entry; existing full button unchanged. No activation, schedule/dose/inventory changes. Draft identity immutable; existing scoped writer and in-memory demo. Dev-only version beta.8-dev.1, not a reserved production release.

## 2026-12-23 — Final beta.7 primary publication verified; release-gate follow-up
- Primary Cloudflare FINAL published-metadata parity PASS 16/16 at df7044ebaa58a00a7ada92b1b17874840cad731c workflow #51439270919 evidence #17708111821, verified 2026-12-23T21:12:37.077Z. PR181 merged and deployed, 9/9 candidate CI plus exact artifacts. GitHub Pages integrity #51439270972 PASS. Postpublication build #51439270963 failed stale-release readiness guard (pending→published metadata-only transition). New tooling issue #182 / branch fix/publication-metadata-release-gate-20261223: 14 self-tests and strict local replay PASS; deliberately mutated JS02 runtime rejected. No application changes in tooling branch; draft, separate approval required. PR175/178 unchanged; Quick Plans #179 approved not implemented. ONE NEXT ACTION: qualify tooling PR, then resume Quick Plans after release safety gates reconciled.

## 2026-12-23 — Quick Plans ownership and scoped draft persistence (draft)
- Quick Plans draft storage candidate top-level quickPlans inside existing single shared state record; actual reload migration preserves it, nested plans would erase it. Exact canonical identity, normalized legacy/full status, conservative active/planned/paused ownership, no silent transfer; draft saves only with explicit revision and shared writer CAS; no activation or amount defaults. PR183 qualified, separate approval needed. No app release authorized.

## 2026-12-23 — Quick Plans #179 pure domain foundation (draft)
- Quick Plans foundation uses explicit fixed/flexible/as_needed kinds, local day keys, inclusive optional end; Sunday–Saturday matches existing Protocol calendar. No invented schedule or dose, no catch-up; count stable explicitly linked log IDs only, ignore reversed, reject conflicts, reserve active/planned/paused ownership. Pure code not loaded; normalized full/legacy owner completeness and pause history require integration. No release authorization.

## 2026-12-23 — PR181 beta.7 merged and primary production verified
- PR181 released under user’s scoped authorization; merge 397c0abd independently verified on primary Cloudflare. Metadata publication only after confirmed source parity. Do not merge PR175/178 or Quick Plans under this consent. No changes to dosing, inventory or schedule ownership.

## 2026-12-23 — PR181 beta.7 release preparation
- User authorized proceeding with PR181 release, conditional on verified release gates, then Quick Plans separately. Reserve beta.7 for PR181; preserve PR175/178 and their separate QA; do not merge them under this authorization. No clinical recommendations or scheduling changes in naming release.

## 2026-12-23 — User accepted PR181 naming on a physical iPhone
- User explicitly supplied seven PASS outcomes at application source 1d5f7b3f. Accept naming UX scope, not release approval, not VoiceOver/real data proof. No changes to approved UI needed. Coordinate release sequence with PR175/178; Quick Plans #179 remains separate.

## 2026-12-23 — PR181 acceptance boundary
- Optional naming approved and automated qualification passed on application/test source 1d5f7b3f005914ecb7880ffbc9feec0e7d061b0b; physical iPhone must confirm actual Review experience. No implied release approval. Do not treat naming as Quick Plans implementation; #179 remains approved and distinct. Preserve manual names, history, schedule ownership and PR178/175 lifecycle/writer coordination.

## 2026-12-23 — Quick Plans and protocol names approved
- User approved #179 compact fixed/flexible/as-needed concept and #180 optional name suggestions. Naming is local, editable, only explicit selection changes builder draft; no new wizard step, clinical claims, automatic rename, API, data migration or schedule change. Full builder preserved. Name helper reusable when #179 is implemented. Independent PR for smaller naming work to avoid lifecycle changes in PR178; coordinate before merging. No merge/deploy approval.

## 2026-11-21 — PR173 released as background-first UX under scoped consent
- User authorized PR173 release and confirmed physical iPhone Stash/Vial Actions and Log Dose worked in isolated full-app demo. Merged app commit 169cf617; Cloudflare 16/16 exact merged-file parity #44879719038 PASS.
- No approval for automatic stock corrections, historical inventory reconciliation, migration, rewriting old doses, or PR169. Pure historical evidence reader keeps uncertainty; physical remaining is Unknown unless separately verified. No new automatic exception handler/prompt was implemented. Separate final published-metadata parity required. VoiceOver not tested.

## 2026-11-21 — PR173 user physical iPhone acceptance and scoped release consent
- User confirmed that the updated PR173 demo was tested on physical iPhone; Stash/Vial Actions and Log Dose both worked without issue. This is user-reported acceptance of these two protected flows, not proof of VoiceOver or other unreported cases.
- Previous "let's go" is explicit permission for a gated PR173 merge/release, provided exact-version automated QA and integrity checks pass. Version candidate v0.9.27-beta.6 staged with publication=pending; archive prior beta.5 history. No consent for modifying previous Deadpool history/inventory, auto-reconciliation, destructive migration or PR169. Production evidence separate from a successful merge.

## 2026-11-21 — Explicit PR173 release authorization is CONDITIONAL on gates
- User answered "let's go" to final release approval/deployment question. This authorizes PR173 release once documented requirements are met, not immediate bypass of required iPhone QA nor any historic stock write. No permission for PR169, automatic stock correction, historical inventory reconciliation, destructive migration, or unreviewed feature.
- Since device-specific acceptance was not recorded and current manifest remains published v0.9.27-beta.5 for prior PR174, release withheld pending iPhone acceptance, distinct versioned candidate preparation and exact-source QA. Keep PR173 draft/unmerged until evidence.

## 2026-11-21 — Background-first PR173 qualification excludes automatic stock repair
- User authorized removal of routine historical audit tasks, not auto-reopening, stock reconciliation, data migration or merge/deploy. Exact app-source 6b2b956f has 10/10 CI and verified isolated full-app artifact; the pure reader remains internal. No new background auto-repair or action-blocking prompt is implemented.
- Preserve exact source and per-vial BAC records, unknown physical remainder, released PR174 safeguards, and separate PR169 draft. Future exception prompt is warranted only at a genuinely blocked operation needing facts Nexus cannot know and requires separate implementation/testing/approval.

## 2026-11-20 — User-approved PR173 background-first UX supersedes contextual audit CTA
- Explicit decision: keep routine historical discrepancy analysis invisible. Nexus must not require a user to open Stash, review historical records, copy an audit or certify automated tracking. Ask only for genuine missing real-world information at the moment an important action cannot safely proceed.
- Supersedes the earlier 2026-11-20 contextual "Inventory needs review" design. Draft PR173 removes routine UI entry/modal; pure read-only evidence analysis retained internally. Automatic background reconciliation, automatic stock correction, existing-history mutation, silent opening or stock restoration remain prohibited and are **not implemented**.
- Unknown historical physical remainder stays Unknown; incomplete or mismatch allocations are not trusted. Existing released PR174 same-vial Deadpool guards and BAC behaviour remain unchanged. PR169 independently drafted and untouched. This is development direction approval only: **no merge, release, deployment, destructive migration or user-data correction approval**.

## 2026-11-20 — Approved contextual PR173 development QA qualified, release still needs approval
- Invisible-first inventory UX remains scoped to contextual Vial Actions read-only inspection and non-invasive evidence; completed 10/10 automated workflow families after WebKit retry. Existing historical stock and allocations must not be silently corrected, and user development approval is not approval to merge or deploy. Physical iPhone acceptance remains required before any release decision.

## 2026-11-20 — Approved invisible-first historical inventory UX on PR173 (development only)
- Approval applies to changing the draft PR173 presentation, NOT to merge, deploy, automatic inventory reconciliation or historical rewrites. Keep pure read-only investigation; in Vial Actions show contextual “Inventory needs review” only for unresolved dose evidence involving the exact vial, or a finished/empty single-vial kit with unresolved history. Do not mark each vial in a multi-vial kit based only on unassigned kit-wide history. Fully linked history gets no routine review CTA. Physical remaining is Unknown unless independently confirmed. Preserve released PR174 exact-vial guards and independent draft PR169; feature must not silently alter records.

## 2026-11-18 — PR173 iPhone review uses separate fixture, no inventory correction
- Approved-source behaviour stays unchanged; create a dedicated fictional FULL_APP_DEMO fixture with one historical premixed-vial example for physical device review, separate from standard release demo and production. Do not insert any private historical records, infer remaining quantity, or enable experimental stock-correction engine. Exact app navigation is Stash > [blend kit] > Details > Vials > vial ellipsis > Review historical vial records; 'View vial' itself displays separate preparation details. No merge or release consent inferred. Old menu can normalize in-memory kit shape; test no-write contract against state after menu and against storage before menu.

## 2026-11-17 — Historical review stays source-evidence-only and unmerged
- Preserve current v0.9.27-beta.5 PR174 safeguards while inspecting past data. A historical dose has verified source linkage only when every allocation has a positive amount, exact vial and existing ledger ID. Missing or mismatched rows remain unresolved; the physical amount is always Unknown without independent verification. Review UI and Copy do not save to production storage. Experimental Stage B correction remains unmounted/disabled. New PR173 candidate is development-only; no release consent or PR169 merge.

## 2026-11-17 — Preserve released PR174 safeguards while continuing PR173 read-only development
- PR173 development continues on updated main source as an unmerged draft. A historical dose is confirmed source-linked only when every relevant allocation contains a positive amount and exact existing vial/ledger match; partial/unmatched sources remain unresolved. Review screen is for inspection and copy only. No historical Deadpool balance correction or stock status write is authorized. Experimental correction engine must remain unmounted and disabled. PR169 separate.

## 2026-11-17 — PR174 release authorized and shipped, but historical stock correction prohibited
- Explicit user merge/deployment approval applied to PR174 only; verified primary Cloudflare source parity 16/16 at merge SHA 597d262d (#44033882596). Publication metadata updated on main after verified deployment. Preserve immutable historical Deadpool inventory and dose evidence; no silent reopening, inferred remaining stock, backfill or migration. PR169/PR173 untouched. Other approvals are not implied.

## 2026-11-17 — Explicit release approval for PR174 only
- User authorizes final-gated merge/deployment of PR174 exact-vial automatic-finish safeguards. This approval does NOT authorize changes to old personal Deadpool inventory, automatic reconciliation, reopening/credit, or merging PR169/PR173. Versioned release candidate v0.9.27-beta.5 has pending publication status until independent production verification. Preserve old records.

## 2026-11-17 — User physical iPhone acceptance of PR174 fictional full-app DEMO
- User reported PASS on six iPhone UX checks: navigation, Log Dose readability, Review/Confirm accessibility, vial source/remaining clarity, no overflow/trapped scrolling, both themes. Mark as user-reported physical iPhone UI acceptance; do not claim VoiceOver or persistent browser-reload acceptance on standalone in-memory DEMO.
- Acceptance of testing is NOT approval to merge/deploy or alter personal historical stock. Exact-vial safeguards remain additive, no automatic data correction or new manual recovery flow. Explicit separate release authorization remains required.

## 2026-11-16 — Real-browser fictional next-day validation does not authorize release or history repair
- User's reported Deadpool next-day false finish is addressed by additive exact-vial safeguards in draft PR174. Actual browser test through normal Log Dose and exclusive localStorage persistence passed for fictional historical-shape inventory, including full reload and next-day dose. This is evidence of tested workflow, NOT proof that original real-data incident happened under current deployed version.
- Personal stock stays unknown; no forced reopening, no historical ledger backfill, no silent inventory restoration, no extra correction UI. A separate physical iPhone acceptance and explicit merge/deploy authorization remain required.

## 2026-11-16 — Prior bug versus unproven recurrence
- Historical Deadpool backup contains stale zero remainingMg alongside partial same-vial ledger; consistent with the pre-v0.9.27-beta.4 Combo Dose write issue already addressed in PR172. No timestamp of actual transition, so do not assert live bug persisted after deployment. Exact-vial non-destructive safety guards on draft PR174 remain additive protection. Preserve historical records, do not auto-correct balances or misrepresent true physical on-hand stock.

## 2026-11-16 — Prepare Dose rollover cannot bypass physical blend ledger
- For premixed blends, do not allow generic legacy Prepare Dose > Open New Vial action to retire the current vial before the actual preparation/withdrawal is committed in the single physical blend ledger. Block exceptional action without mutation rather than infer amount or force a visible manual recovery workflow. Normal daily Log Dose and Combo Dose are protected. PR174 draft, no merge/deploy consent.

## 2026-11-16 — Automatic blend vial finish consistency
- Premixed blend dose withdrawal and partial physical outflow may each retire a vial only with exact-vial ledger evidence; kit-wide estimate alone does not prove physical vial exhaustion. Do not auto-reopen or modify historical user records, and do not make a user-facing correction wizard the routine fix. Draft PR174 only, awaiting QA and explicit release approval.

## 2026-11-16 — Unattributed historical records cannot automatically finish specific vial
- Design safeguard: only vial-specific ledger withdrawals/waste justify automatic premixed status=EMPTY. Date-only records are uncertain and must not be silently assumed to be from the current vial. No automatic reopening or stock credit; user rejects visible correction wizard as routine solution. Separate from any independently verified historical reconciliation.

## 2026-11-16 — Recurring Deadpool false finish: invisible safeguard rather than manual correction UI
- User explicitly wants no click, repair wizard, or visible correction for a vial that repeatedly becomes Finished before the next day's dose. Focus on fixing the writer/accounting path. Historical records and actual physical stock remain unknown; do NOT automatically reopen, restore calculated remainingMg, or rewrite private records.
- Independent draft PR174 isolates one code safety property: kit-wide ledger cap alone cannot automatically retire a specific premixed vial without verified depletion of its own physical-vial ledger. This is a candidate safeguard, NOT proof of the original real-world trigger or release approval. PR169 and PR173 stay separate.

## 2026-11-16 — Approved PR172 release completed; preserve user-data boundaries
- User approved deployment only of PR172 after confirming fictional Deadpool combo and repaired vial ellipses/BAC flow. Version v0.9.27-beta.4 was merged at 3a77b4f0 and verified on Cloudflare 16/16 at publication SHA 7876dc0f (#43800872866 SUCCESS), following initial app SHA parity #43800686509 SUCCESS.
- No approval to alter real Deadpool historical records, correct disputed remaining amounts, or merge separate draft PR169. Future historical corrections must be explicit, individually confirmed and non-destructive; recorded kit BAC defaults at Log Reconstitution count as user confirmation of actual amount.

## 2026-11-15 — User approved PR172-specific release
- User explicitly requested deployment after confirming corrected fictional Deadpool/BPC-157 menus and BAC-water behaviour. Authorizes deploying tested PR172 fixes through normal gated merge/verification, not unrelated PR169 or automatic stock data reconciliation. New version v0.9.27-beta.4, publication unverified until Cloudflare parity.

## 2026-11-15 — Confirmed default counts as confirmed BAC for newly opened vial
- Product decision from user: displayed kit BAC amount becomes *actual recorded BAC for that physical vial* upon Log Reconstitution, even if the user leaves the default untouched. Changing amount before confirmation records changed value. This is distinct from historic kit defaults on previously opened vials where there is no exact per-vial evidence; those remain clearly unverified and should not be silently backfilled.
- Preserve per-vial history and source identity (vial.bacMl + kit.reconHistory with vialId) for both premixed blend and standard kits, and use user-facing "Recorded for this vial" label for exact source value. Implementation on PR172 JS09 f5276a17 + JS04 ba869231. Demo fixture string IDs were a testing-only construction bug, corrected in separate fictional HTML; no production migration.

## 2026-11-15 — Historical BAC without historical date (PR172 draft)
- A prior EMPTY/FINISHED vial may have actual BAC amount confirmed individually even if the historical reconstitution date is unknown. Preserve date as unknown, do not require/fabricate one, never reopen vial, adjust remaining balance, or rewrite current kit BAC/reconstitution date. Open vials still require a date. Sealed/transferred ineligible.
- Show unverified kit default distinctly from per-vial and linked-history BAC. Private backup read-only pattern (58/61 kit-only) does NOT authorize automatic historical backfill. Preserve old entries. No release approval or production correction consent.

## 2026-11-15 — Historical per-vial BAC correction allowed without inventory effects (PR172 draft)
- User requested historical vial BAC display consistency. Read-only November 15 backup has many prior reconstituted vials with kit-only defaults; no evidence that every prior vial used the current kit default. Never bulk backfill as confirmed.
- For ACTIVE/OPEN and EMPTY/FINISHED vials, Edit Reconstitution may explicitly record the actual per-vial BAC amount and append linked history. For EMPTY/FINISHED, preserve vial status, remaining amount, current kit BAC default and kit active reconDate; only historical preparation metadata may change. Sealed or transferred vials cannot acquire historical prep data through the action.
- View Vial continues to show exact vial BAC or linked history if known, otherwise a clearly labelled UNVERIFIED kit default. Preserve DS2 screen layout, storage, doses, blend ledger and other flows. No permission to alter production user records or merge/deploy PR172.

## 2026-11-15 — Deadpool and BAC historical integrity design rules (ISSUES #170/#171, candidate)
- Preserve the two accounting models: premixed blend vial balance derives from the blend-specific physical doseLog (or explicit blend legacy-v2 mode); standard vial remainingMg is authoritative only for ordinary migrated stock. Combo Dose must never directly mutate a premixed blend's ordinary remainingMg or create a nonzero backed dose with null/zero source allocation. For blend combo, use canonical ledgerId-tagged allocation so Undo can reverse exactly.
- If exact source/ledger application fails, restore in-memory stock and fail closed; don't invent or double-deduct units. Repair of already-corrupted historical vial state requires evidence and explicit user verification, not automatic rewriting, and must preserve all dose history.
- Per-vial BAC water is the confirmed truth. A kit default is a template only, never conclusive historical preparation evidence. Vial Details may show the kit default explicitly labelled unverified; Edit Reconstitution for currently open vial saves confirmed value to the exact vial plus linked correction record without bulk rewriting other vials.
- This is scoped development only on branch fix/blend-combo-vial-ledger-bac-details-20261115; pending PR/CI. No release approval or migration permission granted.

## 2026-11-12 — Explicit authorization executed for PR163 then PR164; verified release
- User said "approved" directly after the release approval request for the consolidated PR163 and stacked PR164. Merge PR163 first then PR164 using history-preserving merge commits; do not merge unrelated PR160/PR162 or QA-only PR165/PR166. No user-data writes/migrations. Approved UX unchanged (pump warning hidden on opening; Save-only confirmation; existing nasal bottle editing; protocol/history and Stash accuracy protected).
- Canonical release version v0.9.27-beta.3 and generated "What's New" publication completed for strict production release gate; release manifests and JS02 synchronized, primary Cloudflare 16/16 verified. Gate has a narrow exception for publication-only generated JS02 status finalization without a second version bump; changes to normal application JS/CSS/index still require version and notes update. User approval does not waive automated test failures or permit unrelated features.

## 2026-11-12 — User accepted PR164 save-only nasal warning on physical iPhone; NOT release approval
- Final approved UX evidence: user manually marked hidden-on-open PASS, compact styling PASS, both save-confirmation actions PASS, notes None. The warning must display ONLY after a blank Save, not while form opens, in DS2 secondary text styling. This physical acceptance does not authorize merge/deploy or waive VoiceOver/Dynamic Type.
- Qualifying source e33ee298 six GitHub suites PASS, final official artifact #14008723923 independently verified. QA-only PR166 closed without merge. Keep PR164 and PR163 drafts until distinct explicit production release instruction; no data migration, unarchive, nasal pump defaulting, or gate change.

## 2026-11-12 — Do not show nasal pump warning on opening the inventory editor
- Per explicit user UI feedback and supplied screenshot, nasal Add/Adjust opens cleanly even with blank pump volume. Display an accessible, compact DS2 confirmation ONLY when the user presses Save container/Save adjustment while mL-per-spray is blank; do not show an eager orange inline message or an oversized headline. Use existing theme text tokens, heading 14px, explanatory copy 13px, minimum 48px actions with vertical layout on 320px. Maintain choices Add pump volume or Save to Stash anyway, preserving stock if unspecified and keeping nasal dose source ineligible until nominal calibration supplied. Do not change medical/dose calculation code or production data. PR164 remains draft/unmerged.

## 2026-11-12 — PR164 missing pump UX exact-source qualification; release authorization withheld
- Preserve user's approved product rule: adding kit → nasal spray already constitutes setup. Warn on missing manufacturer's pump mL/spray in the same original Stash Add/Adjust form; Save offers 'Add pump volume' or 'Save to Stash anyway'. Incomplete stock remains visible and discoverable, but is not administration-ready. No guessed mL/spray, automatic dose, duplicate, archive change or migration.
- Existing PR164 stacked on PR163 (both OPEN DRAFT) is engineering-qualified on source 90b6020f with six GitHub workflow PASS and official artifact; temporary QA-only PR165 CLOSED UNMERGED, not a release. Require physical iPhone confirmation and explicit merge/deploy approval, plus independent primary-host parity after release. No previous approvals inferred.

## 2026-11-12 — Nasal pump warning should happen during original inventory creation, not via separate setup process
- User clarified that adding the kit and selecting nasal spray IS the product setup. They approve a pump-volume-specific warning within that form, rather than a generic second "setup required" flow. Do not imply another product workflow is needed. A missing pump mL/spray explains why SEMAX did not appear among dose-ready stocks; archived protocol status was also a contributing filter. Existing inventory must remain preserved.
- Revised draft PR164 UX: nasal form prominently says "Pump volume missing" while blank; pressing Save opens non-destructive on-sheet confirmation "Add pump volume" or "Save to Stash anyway." A saved bottle without calibration remains in Stash, visibly labelled Pump volume missing, and may be selected from Today to reopen its existing form. No guessed calibration, no logging bypass, no forced active protocol or data rewrite. Keep release gates unchanged; no merge/deploy approval.

## 2026-11-12 — Uncalibrated nasal inventory must be discoverable, not falsely loggable
- Store inventory independently of active/archived protocol status. An existing nasal spray with positive stock but unknown pump volume is a 'Setup required' state, not missing data or a ready-to-administer source. Select in Today Log Dose opens the EXISTING Stash bottle editor. User must enter measured/labelled pump volume; Nexus must not invent it or silently unarchive a protocol/compound, convert to SubQ, or deduct inventory. No import or migration. Existing prepared nasal live-writer feature gate remains as verified in current code; no gate change is approved here.
- User's PR163 manual iPhone protocol PASS only accepts that test; no merge/deploy authorization. Implement nasal picker correction on a separate stacked branch rather than altering PR163 qualified app without renewed test.

## 2026-11-12 — PR163 consolidated engineering QA cleared; RELEASE CONSENT STILL REQUIRED
- The user approved integrated development, not merger/deployment. Preserve draft PR160, PR162 and PR163 as unmerged pending explicit release approval.
- Integrated app JS03/JS09/JS10 matches accepted PR162 source; PR160 JS09 label logic preserved, PR162's newer JS10 per-vial expiry/reminders and usable OPEN card selector protected. New synthetic regression script replaces obsolete PR160 expectations; no app UI/business rule redesign.
- Six GitHub workflows and official release artifacts passed on ed5617d3, but Cloudflare primary production parity after a merger, physical integrated-candidate iPhone verification, VoiceOver/Dynamic Type and real stored data reload remain distinct gates; never infer merge/deploy authorization from QA.

## 2026-11-12 — PR163 consolidated release CI gates wired (UNRELEASED)
- Integrated branch CI commit c52f4f28 adds three automated fictional-source regression entrypoints to existing `Nexus build and parity QA` syntax/source step: `scripts/stash-expiry-label-regression.mjs`, `tests/stash-open-vial-expiry.test.cjs`, `scripts/protocol-completion-upcoming-regression.mjs`. These prevent PR160 legacy test expectations silently bypassing PR162's changed per-vial semantics. Previous local reconstruction 11/11 Stash assertions PASS, but this exact workflow-head pass remains PENDING until official GitHub run finishes.
- No application code, user data, production storage, release authorization, main branch, PR160 or PR162 modified. Draft PR163 only. ONE NEXT ACTION: verify six exact-head workflow outcomes and official full-app artifact before qualification.

## 2026-11-12 — Approved consolidated release STRATEGY only
- User selected one consolidated PR160+PR162 candidate; explicitly withheld merge/deploy approval. Preserve both independent draft PRs until explicit later release disposition approval; do not close them silently.
- Resolve shared code in favour of PR162's already-tested superset: JS09 same source as PR160; JS10 newer per-vial expiry/reminders and non-blend usable-open Stash card selection. Retain old sequence IDs and history; do not overwrite PR162 with PR160's older helper. Integrated history may use a two-parent DEV commit without moving main.
- No UI redesign, schema migration, data overwrite or other new feature was authorized. Require exact-head QA and independent Cloudflare parity after any separately approved release.

## 2026-11-12 — Corrected Stash card accepted on iPhone; merge/deployment still withheld
- User explicitly confirmed the latest fictional full-app iPhone Two Open Vials QA result is correct, reversing the prior failed card 0mg/Empty display despite Vial 2 8mg. Preserve narrow non-blend card selector preference for usable OPEN/ACTIVE and unchanged blend-specific ledger handling, vial IDs, historical dose allocations and saved data. User has not authorized branch consolidation, merging PR160/PR162 or production deployment. PR160-first sequential integration remains recommendation only; no inferred approval from functional acceptance.

## 2026-11-12 — Correct card source inconsistency, preserve canonical vial data
- User's fictional iPhone screenshot demonstrates card status/balance can contradict expanded Vials data when first OPEN vial is empty and later OPEN vial has 8mg. Treat as a regression blocker; patch only non-blend card selection to prefer eligible usable open source, preserving getVialRemainingMg ledger, previous empty fallback, and blend-specific source accounting. No automatic finish or mutation of historical OPEN vial or vial IDs. Do not portray synthetic source-level PASS as user iPhone or GitHub browser PASS. Keep PR160 separate, no merge/deploy without approval.

## 2026-11-12 — six-suite source gates closed; integration/release still requires explicit authorization
- PR160 and PR162 independently passed six full GitHub suites on their distinct sources; PR162 patched official final artifact fully ZIP/source checked. The chosen default remains proposal PR160-first then deliberate PR162 integration and independent release; do not treat a user's “next” as release approval. Any consolidated superseding of PR160, branch ancestry change, merge or Cloudflare deployment requires a separate explicit decision/approval as applicable. Preserve latest PR162 per-vial expiry and depleted-open semantics; no data migration. Current iPhone prior accepted test does not automatically qualify patched source.

## 2026-11-12 — PR162 narrow depleted-open-vial safety consistency correction (development, not release authorization)
- Synthetic actual-source failing case established expired card date and Empty status when a historical OPEN vial has 0 remaining and another usable OPEN vial exists. Preserve prior approved Stash UX, vial identity, and no-migration policy. On PR162 only, expiry aggregation excludes zero-remaining open vials; kit status selects an eligible usable open vial before falling back to legacy active selection. Reminder logic already uses positive remaining. PR160 remains independent draft. No authorization to merge/deploy; new browser and source-head artifact QA required before eligibility review.

## 2026-11-12 — Cross-PR reconciliation recommendation, not release approval
- Distinguish commit divergence from functionality. Both PR160 and PR162 contain same JS09 vial labels; PR162 JS10 supersets PR160's single-current-vial expiry handling via per-vial earliest expiry and reminders. Preserve PR160 independently as a draft until user chooses release ordering or explicitly authorizes consolidation. Default proposal: release PR160 first after QA/approval, integrate PR162 onto resulting main, verify final diff and CI, then separately approve PR162. Alternative consolidated release requires explicit approval. Flag potential zero-remaining open-vial expiry inconsistency for testing, not automatic bug-fix or UI redesign. Neither PR merged/deployed.

## 2026-11-12 — PR162 corrected Stash physical acceptance, no release authorization
- User-reported corrected isolated full-app iPhone QA final result: **Deadpool vial numbering PASS; Retatrutide Kit 2 expiry PASS**. Supersedes earlier partial Deadpool PASS / Reta NOT TESTED. No design change requested. Keep previously accepted historical vial-number display, next-open Vial 3 source ID policy, and open-vial-only expiry; protect historical records and saved inventory. PR160 remains independently drafted; do not silently merge PR160 or PR162. Functional acceptance is not permission to merge/deploy or evidence of VoiceOver/Dynamic Type/cross-reload persistence.

## 2026-11-12 — PR162 targeted fixture acceptance method (testing only)
- User's old-build iPhone Stash Fail remains a blocker until new candidate retest. Approved design or source behaviour is NOT revised; create isolated fictional full-app QA fixture edition from exact corrected candidate rather than modifying records or bundling a Stash-only mockup. Preserve PR160 independently unmerged. Confirm Deadpool historic vial labels without mutating saved sequence numbers; new Vial 3 assigned only on explicit Open Vial transaction. Sealed-only stock must not inherit previously finished vial countdown. Browser PASS is not physical iPhone acceptance; no merge/deploy without user approval.

## 2026-11-11 — Protocol completion vs phase schedule policy (development)
- Explicitly completed protocol must not keep generating future due/upcoming reminders just because compound status remains active. Preserve past calendar and dose history, allow newer active same-compound protocols. Existing week-only final phase continuation remains intact for not-yet-completed protocols: do not silently auto-complete in_progress Reta from phase end. No production data migration.

## 2026-11-11 — PR159 limited accessibility release approved and executed
- User explicitly approved merge/deploy of PR159 after successful automated gates. Keep scope limited to 44px More Edit targets, DS2 regression guard and documentation; do not silently enlarge the 320px Calendar seven-column day cells or redesign previously approved screens. Main app release commit 2e83a692 and 16/16 independent Cloudflare byte parity PASS workflow 43135298228. User reported "everything is fine" but did not enumerate individual VoiceOver/Dynamic Type results; treat as general feedback only. No personal data migration, no browser test accepted as physical accessibility test. Existing declared app version v0.9.26-beta.1 retained pending an explicitly planned version bump.

## 2026-11-11 — Accessibility remediation remains narrow and non-destructive
- After Issue157 release, prioritize measured accessibility improvements before redesigns. Allow scoped 42px-to-44px More Edit targets correction with DS2 regression guard in draft PR159; this is development work, not release approval. Preserve current Calendar 7-column grid while evaluating 320px 40px-wide cells and VoiceOver touch behaviour on actual iPhone; do not force global min-width 44px that breaks 320px layout. No protocol, inventory, calculator or localStorage change.

## 2026-11-11 — Issue157 conditional release authorization executed without bypassing gates
- User authorized ordered non-destructive release only if source-specific safety and Cloudflare parity gates passed. Parent PR156 merged first (5e4f08ac), independently verified 16-file primary Cloudflare parity; child PR158 then reconciled against squash parent with a non-force history-preserving integration merge, qualified 6/6 CI, merged (4129b002), and independently verified 16-file Cloudflare parity.
- Preserve approved DS2 duration selector, exact inclusive End on date, advanced phases, Protocol/Today/Calendar/Stash protections and recorded user data. No automatic migration or change to historical tracking. An early CSS parity failure during deployment propagation was not waived; final independent run passed. VoiceOver, Dynamic Type and clinical validation remain separate untested acceptance gates.

## 2026-11-11 — CONDITIONAL RELEASE APPROVAL RECEIVED; HARD STOP BEFORE MERGE (PRIMARY HOST VERIFICATION BLOCKED)
- User explicitly authorized ordered merge/release PR156 then PR158 **only if final safety checks pass**, with instruction to stop on any blocker and independently verify Cloudflare deployment/source parity. Approval recorded; not permission to bypass failed/unverifiable gates.
- GitHub reverified main 1c6007fce7ea25a68ec29f480f3b4d6ede46477c; draft PR156 head 0c5536b1bc3a3867afa5ad2668c835e10cd3e4fa, base main, mergeable; stacked draft PR158 head e97bb1c76dd677b930e95d612db5d007fd6fd89c, base parent branch, mergeable. Main/child compare ahead 191 behind 0. Parent PR156 six workflows SUCCESS at head; child final app source dcc59f98 six SUCCESS at docs-only descendant 2c0d5f92: build 42915482597, WebKit 42915482965, pinned Chromium 42915482660, mobile 42915482516, shared writer 42915482522 (3 jobs), DS2 nested 42915482936. Full-build logs report measurement math diagnostic 80 PASS/0 FAIL across eight isolated environments; math asserts pass but independent clinical/App Review validation remains unverified. User-reported iPhone functional QA 8/8 PASS.
- **RELEASE BLOCKER:** Primary https://nexuspeplog.pages.dev/ and /assets/css/nexus.css could not be independently fetched: web returned cache miss/not accessible; direct Python requests failed DNS resolution. Prior official candidate parity JSON reported verified=false and CSS mismatch against existing production. Cannot presently establish current primary-host state or guarantee postmerge source parity. Given explicit stop-on-blocker constraint, **NO PR marked ready, NO MERGE, NO DEPLOY** executed. Do not characterize user authorization as completed release.
- One next action: restore/establish independent read access to primary Cloudflare host (or authorized Cloudflare deployment evidence plus byte/source parity) before resuming ordered authorized release; reverify safety checks and heads first. No production storage changed.

## 2026-11-11 — Issue157 acceptance and release gate policy
- User-reported functional iPhone 8/8 accepted; final application-source GitHub CI individually verified 6/6 at docs-only commit 2c0d5f92. Preserve approved phase timeline/Start Now and date semantics; retain existing protocols, history, inventory and backup boundaries. No additional feature redesign authorized or necessary. Functional acceptance does not imply VoiceOver/Dynamic Type, clinical calculator certification, or merge/deployment approval. Parent PR156 must precede stacked PR158; independent Cloudflare parity required after any authorized deployment.

## 2026-11-11 — User confirms all eight Issue #157 iPhone regression checks tested and passed
- User followed prior explicit 7 PASS / 1 NOT TESTED report with "everything is tested". Interpret this as confirmation that the remaining **older same-compound history** check is now PASS, producing **8/8 user-reported physical iPhone regression PASS**: phase editor, Start Now, protocol status, duration mode, Jan 1/Jan 2 boundary, history isolation, inventory, and protected Today/Calendar/Check-In/Stash/dose history.
- This is user-reported hands-on functional acceptance, not an independent inspection of personal data or VoiceOver/Dynamic Type/accessibility certification, and not permission to merge or deploy. Previously qualified artifact #13809602041 remains candidate; latest code source dcc59f98, latest previous PR docs head 27e2b623. PR #158 remains draft stacked on unmerged #156. Protect records, historical logs, inventory and approved design. No production writes or migration.
- ONE NEXT ACTION: reconcile final GitHub workflow/release-readiness gates, then request **separate explicit authorization** for ordered PR #156 and #158 merge and production deployment. Do not treat testing confirmation as release authorization.

## 2026-11-10 — Physical iPhone QA acceptance is not release authorization
- User-reported physical iPhone QA: seven PASS (phase editor, Start Now, status, duration, Jan 1/2 boundary, inventory, protected app) and historical same-compound isolation NOT TESTED. Maintain previously approved focused timeline and lifecycle behavior without redesign. Release remains gated on focused same-compound history scenario and separate explicit merge/deploy approval; testing submission alone is not that approval. No overwrite or migration of personal records.

## 2026-11-10 — Current-source candidate packaging and guard preservation
- Full PR158 code path from user-approved phase timeline and Start Now is retained; no additional design approval required. One-line preservation of Pause All badge/transaction eligibility count was made after earlier six-green source cd641, resulting in current app source dcc59. Full-app DEMO and LIVE ZIP were reconstructed from the official six-green artifact and independently source-blob-verified for five critical files. This is packaging validation, not six-green claim for dcc59. Physical iPhone sign-off and merge/deploy authorization remain separate and outstanding. Protect all historical logs, inventory, pauses, and fixed prior UI.

## 2026-11-10 — Issue157 final candidate lifecycle and DS2 CTA
- User explicitly approved redesigned timeline/focused phase editor. Further product reconciliation: Future active or falsely in-progress protocols that have no attributed dose display Scheduled and are grouped with planned protocols, with visible Start Now confirmation; this is a presentation-only classification until start acknowledged, not a rewrite of logs. Previously configured doses belonging to an earlier compound protocol do not automatically count as this protocol's first dose. Start Now stores nexusStartedAt and baseline when explicitly confirmed, keeping optional Log Dose separate. Started protocols with clearly attributable existing doses cannot be re-dated silently. New first-log CSS is primary lavender with 48px tap target; old fixture assumptions updated. Development only, not release permission.

## 2026-11-10 — Approved Issue157 focused phase timeline and lifecycle correction (development-only)
- User explicitly APPROVED compact phase timeline and focused editor replacing crowded Dose/Rest, Weeks/End on date, Remove/Confirm. Base duration stays immediately available; Additional phases shows ordered compact rows and one focused editor at a time. Phase type, duration and optional override schedule are set in editor; Remove is separate and requires explanatory Keep/Remove confirmation. Collapse/Cancel do not delete phase records; saved logs remain untouched.
- User also accepted repair of missing Start Now for not-yet-started future active protocols and contradictory In Progress/Not started. Proposed safe behaviour: offer Start Now with explicit confirmation for draft/planned or active/future protocols when no dose attributable to that protocol; set effective start and scheduler to today only after confirmation; optional first dose. Keep prior compound logs and per-protocol baseline, do not silently rewrite historical protocols with attributed doses. For legacy records without baseline, date-bound old dose attribution remains conservative. No authorization to merge or deploy.

## 2026-11-10 — Physical iPhone rejected current Issue157 advanced layout and lifecycle presentation
- User confirms functional date switching and validation, but not UI acceptance of advanced phase controls or Start Now. Stacked side-by-side Dose/Rest, Weeks/End on date and Remove/Confirm is unacceptably clunky. User wants a better premium iPhone UX, not a patch that merely changes labels. New phase hierarchy is proposed for preview and requires approval before major redesign. Hide complexity by default, maintain familiar base duration; edit additional phases in focused sheet; Remove via menu and explicit DS2 confirmation; never silently discard phase records or historical dose logs.
- Current eligible Start Now limited to draft/planned; active with future start currently shows Log first dose, and compound-global status escalation can yield In Progress/Not started conflict. Correct lifecycle model needs to distinguish planned vs explicitly started vs history-attributed in progress, including old compound records. Never backdate or reset existing logged protocols silently. User has given no merge/deploy authority.

## 2026-11-10 — Issue157 qualification and release gate reaffirmed
- Official exact-source PR158 candidate passed all six CI workflows; source-matched full-app isolated DEMO and complete LIVE ZIP independently verified. This is NOT physical iPhone UX/VoiceOver sign-off, nor release authorization. Hold PR158 as stacked draft on PR156 until targeted real iPhone acceptance (including prior-history Start Now and Jan2 end cutoff), then request separate explicit merge/deploy approval. Never use production records or backups as QA fixtures.

## 2026-11-09 — Correct Start Now identity in presence of historic compound doses
- Product decision approved: starting a NEW protocol must not be blocked simply because the SAME compound had doses in a completed/other protocol. Earlier global hasDoses counted any compound records; now Start Now eligibility uses new protocol draft/planned lifecycle, and records a compact baseline of prior compound dose counts upon confirmed activation. For baseline-marked protocol status, only subsequent dose-count increases qualify the new first-dose transition; existing unmarked legacy protocol behaviour remains untouched. This does not migrate or modify dose records. Future source-linked event IDs may improve resilience to deletion/edits; protected historical logs remain stable. No merge/deploy authorization.

## 2026-11-09 — Start Now activation safety detail, preserved advanced data
- Additional phases no longer use a conflicting multiPhase toggle. The underlying phase list is authoritative; only explicit Add or second-tap confirmed Remove changes it, and Cancel preserves existing phases. Collapsing disclosure does not remove data. An incomplete draft with no numeric dose cannot Start Now; it routes to Finish setup. Start Now is eligible only for a not-yet-started planned/draft protocol with configured dose phase and no protocol history. Confirmation updates protocol and actual weekly scheduling source start date today, saving before optional Log Dose. No logging-on-activation; dismissing Log Dose does not cancel activation.

## 2026-11-09 — User approved Issue157 phase simplification and separate Start Now (development only)
- Approved the previewed replacement of conflicting Multiple phases toggle with explicit Additional phases, visible base duration even when extra phases exist, optional Add another phase and explicit removal. Save history preserved; confirmation required before deleting a configured phase. Collapsing Advanced only hides editors, not data.
- Approved Start Now distinct from Log First Dose: on never-started draft/planned protocols, confirm today's calendar date and activate; after persisted successful activation, offer optional Log Dose. Dismissing dose entry leaves protocol active; previously logged history and pre-existing active start dates cannot be silently overwritten. Requires explicit safe acknowledgement, no blind writer bypass; user has not approved merge or deployment.
- Invalid start/end alert to match DS2 inline accessible styling, without changing safety validation. Duration mode must retain exact selected date across temporary switch to Weeks while builder open; current persisted model remains either independent durationDays/endOnDate or integer durationWeeks (no conversion/migration).

## 2026-11-09 — User physical QA of Issue157 and pending UX choices
- User reported date mode switch FAIL in PR158 previously qualified app 44ce0c24: Weeks defaulted 4w and switching back lost chosen exact end. Preserve explicit end date across a mode roundtrip in unsaved builder, maintain separate weeks semantics; narrow safe fix authorized by bug report and coded on draft.
- User reported inconsistent native invalid-date alert appearance and confusing advanced hierarchy: Dose/Rest exposed simply by expansion, Weeks/End on date disappears when multiple phases selected; disabling multi-phase left a second phase present. These are review findings, not permission to destructively delete existing phases. Show a coherent essential/optional hierarchy; require explicit confirmation for removal of saved phases, leave historical doses intact. No approved final redesign yet.
- User requests 'Start Now' such that protocol effective start date is today, unlike existing Log First Dose which only opens doseModal. Product decision pending: recommend separate Start Now action for not-yet-started protocols; never silently rewrite start of existing active/historical protocols. No merge/deploy authorization.

## 2026-11-09 — Issue157 qualification does not grant release authority
- Official exact-head PR158 GitHub QA and artifacts verified after prior pending state. Approved Weeks/End on date and advanced disclosure unchanged. PR158 remains stacked draft on PR156; user gave no approval to merge/deploy. Physical iPhone/VoiceOver acceptance remains outstanding. Preserve all old week-duration protocols and user records; no automatic migration.

## 2026-11-09 — Issue157 approved duration semantics (development only)
- Weeks stays legacy integer weeks. End on date stores independent exact durationDays with an explicitly inclusive last planned calendar day, and REVIEW must show actual date, not a rounded week. Selected date may shift if protocol pause extends the effective schedule. UTC-based date arithmetic prevents DST drift; date-backed final phases end projected occurrences, old week-only maintenance behaviour is preserved. Link date-backed Today schedule to the exact protocol ID to avoid ambiguous same-compound pause ownership. Advanced phases are progressively disclosed, never silently erased. No data migration or release authorization.
- DS2 step title is Duration & changes with outline chevron and >=44px interactive fields. Exact calendar ending requires all source-matched QA and physical iPhone acceptance before release. PR158 stacked on draft PR156; no merge/deploy without explicit approval.

## 2026-11-09 — User approved Issue157 simpler date/phase design for development
- Approved layout: start date, Weeks / End on date selection, exact chosen last day (inclusive), approximate weeks and Advanced phase options disclosure. Avoid making every user configure multi-phase escalation or per-phase schedule overrides. Keep saved legacy weeks untouched and preserve compound history.
- Explicit permission covers design implementation only. PR156 renewal fix and prior DS2 approvals remain protected; make #157 a separate stacked draft PR. Do not merge/deploy, change user data, or silently convert exact date to a rounded week. Model consumers must be verified across Today/Calendar/Supplies/Alerts, including pause/resume and time-zone boundaries.

## 2026-11-08 — Separate targeted DS2 repair from Phase model redesign
- User requested removal of literal graph emoji in Review Phase Timeline and Stash Planner and matching DS2 typography. Implement narrow scoped heading, legend and label fixes in draft PR156; do not alter accepted workflow/model. Date-based exact end and broader Phases simplification tracked in Issue #157, preview before approving any model migration. Current integer durationWeeks cannot be silently rounded while promising Jan 1 exactly.

## 2026-11-08 — User iPhone review and date/phase design boundaries
- User confirmed ready-to-log Reta/GHK-Cu Stash fixture and fictional Reta dose/Undo worked on physical iPhone. New and Update Existing post-dose protocol flows worked after QA launcher, and activation/saving appeared to work. Earlier Fail selections reflected navigation via separate reaction prompt, not demonstrated functional failure. Do not conflate reaction recording with completed-protocol reminder; keep both flows protected. Cancel/Not Now, VoiceOver and full protected grouped acceptance remain unverified.
- User explicitly requested removal of Phase Timeline and Supply Planner graph emojis and alignment with Design System 2.0 typography; targeted fix authorized. User wants date-based protocol ending and raised concerns about phases hierarchy, but did NOT approve a complete phases redesign or changes to existing saved phase math. Preview model-dependent date exactness and simplified phase hierarchy; do not silently convert an exact calendar end to an inaccurate rounded-week schedule.

## 2026-11-08 — Issue #155 premerge qualification, no release authority
- The user approved the renewal UX direction only. Retatrutide preselection is a convenience, not a copied dose/schedule or medical recommendation; manually review all new protocol settings. Eight fictional browser variants and six CI workflows support a review candidate, but do not authorize merging, Cloudflare deployment or changing saved personal records. User physical iPhone review and separate release authorization remain pending.

## 2026-11-08 — Approved Issue #155 renewal direction (development only)
- User approved proposed Reta post-dose protocol renewal: Start New must open a distinct, unsaved draft with the triggering compound preselected; existing protocol and logged history remain intact. Do not silently copy previous dose or activate automatically; require explicit schedule/dose review, preserve Cancel. Update Existing opens current protocol editor. Fix async reminder save/modal race and acknowledge failed saves visibly. Approval is for implementation/design direction, not merge/deploy.

## 2026-11-08 — PR154 explicitly approved for release and merged
- User approved revised DS2 Other Forms typography and requested immediate deploy. PR154 squash merged as be704ea9 after final six-suite CI green. This approval does not change personal Semax status or automatically edit inventory; existing bottle may be calibrated through Edit setup. No destructive migration, live import or overwrites. External Cloudflare publication remains contingent on independent verification, not inferred from merge.

## 2026-11-08 — PR154 user release authorization
- User explicitly approved the corrected Other Forms typography and directed deploy now. Approval applies to reviewed PR154 functionality and non-destructive release; preserve all previously accepted features and saved data. No automatic Semax archival reversal or personal backup changes. Proceed with authorized merge after green CI; independently verify the primary Cloudflare host before labeling deployed. VoiceOver/Dynamic Type remain untested.

## 2026-11-08 — Other Forms typography follows approved DS2, no redesign
- User confirmed Other Forms management actions work in iPhone preview but flagged typography as inconsistent. Preserve functional workflow; add shared modal classes and narrowly scoped DS2 typography, consistent iPhone action target geometry and compact vertical rhythm. Do not modify inventory calculations or destructive guards for this visual correction.

## 2026-11-08 — PR154 management scope refinement
- User requested implementing all Other Forms repairs in one coordinated update. This authorizes development work, not destructive rewrites of uploaded data. The native Other Forms entry uses Manage → Edit Setup / Adjust rather than the old immediate Adjust action. Tests must exercise this path, and stored calibrated bottles remain independent of tracking status.
- A finished container is hidden from selection and rejected by both independent dose planners; finished inventory may be reopened with history. Writer changes use a persisted exact snapshot for all status/deletion mutations; no direct localStorage mutation or automatic archival.

## 2026-11-08 — Other Forms lifecycle and archived-compound decoupling
- Preserve existing formulation container IDs, dose history, ledger and balances during pump calibration. User confirmed actual pump volume 0.1 mL for their existing Semax bottle; never insert personal data or assumed concentrations into production source.
- Compound tracking status and owned inventory are independent. Do not automatically archive compounds on kit deletion; do not silently unarchive user records. A properly prepared, verified nasal source can appear in Log Dose without an active schedule or active tracking status. Incomplete nasal configuration must be corrected through Stash, never guessed from volume.
- Other Forms management: Edit/Adjust, transaction history, Finish/Reopen, Delete only when no history/associations. Block new dose from finished stock within UI and transaction planner. Do not destructively rewrite administered dose history.

## 2026-11-07 — Versioned release-candidate only for nasal live enablement
- Keep publication unverified until independently verified Cloudflare deployment. New prepared-nasal LIVE candidate uses v0.9.26-beta.1 and explicit notes for the only newly enabled administration method. Leave generic preparation transfers OFF, no destructive data migration and preserve full app DS2 PR146 approved UI, PR142 writer corrections and protected historical accounts. Strict readiness test must not be bypassed by treating development as production. Merge/deployment requires separate approval.

## 2026-11-07 — User authorizes development toward actual LIVE nasal logging
- User confirmed successful nasal logging in isolated DEMO with real backup imported and observed bottle decrement; wants actual production feature. Proceed with release-candidate ON flag on separate draft PR153, based on qualified PR150 writer and UI integration. This is approval to build/validate candidate, not authorization for destructive migration, unapproved merge or deployment. Preserve source-specific Web Lock, canonical CAS/readback, single prepared bottle debit, historical record + Undo, physical vial unaffected and protected PR146 accepted UI. Generic preparation transfer control remains OFF. Do not import a DEMO backup into LIVE or store real records in repository.

## 2026-11-07 — Nasal handler writer qualification does not authorize live gate flip
- PR150 exact-source six-suite CI PASS at fc74181c for canonical prepared writer, actual browser two-tab handler save/reversal with fictional test-only script flag substitution, and protected UI. NEXUS_PREPARED_NASAL_ADMINISTRATION_ENABLED remains FALSE in release-source JS. The test-only gate substitution must never enter LIVE source. Approval for enabling actual user-facing spray saving, merging, or deploying remains separate; physical iPhone and VoiceOver not accepted for this work. Existing source vial accounting remains exact and may never be double-debited.

## 2026-11-07 — Canonical prepared nasal handler state boundary
- A prepared nasal operation must use shared writer.expected() durable state, never transient render-only _UI properties as CAS bytes. Reject any difference in persistent fields rather than silently rebase or overwrite. Preserve top-level transient fields only following exclusive readback-confirmed success. Tests may alter a single script flag exclusively inside isolated fictional browser fixture; checked-in LIVE and deployed flags must remain OFF. This is engineering qualification, not authorization to release spray logging.

## 2026-11-07 — PR150 combined CI qualification does not unlock nasal administration
- Integrated PR142 writer and PR146 approved UX with PR149 fail-closed warning; exact-head all six CI workflows SUCCESS at 597ce4b8, confirming candidate engineering tests only. The read-only calculator is separate from dose logging; independent theoretical arithmetic and regular writer checks are not permission to enable NEXUS_PREPARED_NASAL_ADMINISTRATION_ENABLED. No actual LIVE spray save, clinical dose certification, iPhone acceptance or deployment approval. Preserve existing storage and user designs; draft remains unmerged.

## 2026-11-07 — Issue148 draft integration boundaries
- Reconcile PR142 backed-dose save error classification, PR146 user-accepted search and read-only calculator and PR149 early nasal warning in a new draft PR150, preserving all three originals. This is an engineering integration candidate, not approval to release or enable LIVE spray administration. Preserve Web Lock/CAS/readback and exact source allocations; never permit unverified stale writes, silently conflate vial/bottle balances or change production localStorage. No merge/deploy until separately authorised.

## 2026-11-06 — User physical iPhone UX acceptance of PR146, separate nasal LIVE logging P0
- User explicitly reported PASS on all five reviewed PR146 iPhone items: one aligned search X, injection warning retains syringe choices, injection values persist when switching syringe, nasal calculator easy to find/understand, and scrolling/keyboard/light/dark correct. Treat these approved UX areas as protected; no redesign without further approval.
- User also reports that the **LIVE** prepared nasal dose confirmation says "Live nasal logging is unavailable until inventory saving is fully protected. Nothing saved." They want saving functional. Production main source confirms NEXUS_PREPARED_NASAL_ADMINISTRATION_ENABLED=false while separately validated recorded nasal preparation gate=true. The catch displays one generic warning for any LIVE error. Do not conflate physical calculator acceptance with nasal backed-dose writer acceptance; do not flip the flag until the full mixed-writer/ledger/undo gate is verified.
- Tracked as Issue #148; PR142 remains separate draft/unmerged P0 backed-dose reliability work. Explicit merge/deploy approval not yet given. Nasal LIVE OFF pending safety evidence.

## 2026-11-06 — Integration preview is NOT release approval
- PR146 integrates approved-target search clear corrections (PR143), injection calculator recovery (PR136) and read-only nasal calculator (PR144) into one **nonproduction preview**. Preserve existing 44px one-X query clear behaviour, syringe capacity failure recovery without bypassing volume checks, and nasal theoretical-only calculations with NO saved data or nasal LIVE administration. Integration is not a medical/clinical calculator certification. Require exact integrated tests, full-app DEMO/LIVE integrity, iPhone acceptance and separate explicit release approval. No merges/deploys authorized.

## 2026-11-06 — User rejects double search X and calculator omissions in iPhone screenshots
- One clear action per search input is required; native type=search WebKit/Blink X must not coexist with Nexus's own accessible 44px clear control. Prefer ONE quieter thin-outline 16px/1.6 muted X over previous heavy/double icon, with unchanged field proportions/lavender focus. This is a targeted corrective candidate, NOT visual acceptance yet. Avoid general native search suppression where no custom clear exists.
- User reiterates injection calculator recovery and separate nasal calculator must be delivered, not just roadmap items. PR136 and PR144 already code these on different draft branches; green PR143 QA cannot be used to claim those features delivered. Preserve syringe capacity safety guard, no invented volume/injection instruction on overflow; keep nasal LIVE gates OFF. Integration/release requires exact-source cross-branch reconciliation, preview and explicit approval.

## 2026-11-06 — PR143 completed automated picker qualification; no release decision
- Vial Kit, Other Forms and Blend selected-value comboboxes preserve canonical compound on query-only clear. The 17px/1.8 SVG on 44px target is hidden after a selection and appears only on active search. Previously approved DS2 unchanged. Six exact-head suites and complete candidate verified on 8aba617b; this is QA evidence, not new user approval to merge/deploy. Physical iPhone acceptance remains necessary. Multi-compound protocol redesign Issue #145 remains separately deferred.

## 2026-11-06 — Future protocol-first multi-compound UX request recorded; not approved design
- User expressed friction adding/managing multiple compounds in protocols, with four example groupings (body recomposition, mitochondrial, sleep/cognitive, tissue repair). Capture as Issue #145 and roadmap concept; preserve current protocol/plan/dose data and approved DS2. Proposed single protocol-level multi-select and per-compound editing are hypotheses requiring interactive preview and user's design decision, NOT an instruction to implement, recommend combining, or administer any substances. PR143 remains independent. No release approval.

## 2026-11-06 — DS2 search-clear icon refinement approved as targeted scope
- User directed a 16–18px thin-outline X (implemented 17px/1.8px), muted secondary icon colour, exact 44x44 tap region centred at input right, no extra surface decoration, visible only when search query is nonempty. Existing lavender focus, field proportions and typography remain protected. Clear changes query/filter only, never selected supplements, draft data or historical records. Apply through reusable helper across Issue #140; this is implementation direction, NOT merge/deploy approval.

## 2026-11-06 — Query clear must not obscure authoritative combobox selections
- Reuse query-only clear for independent search queries. Vial Kit, Other Forms and blend compound combobox text currently doubles as visible selected compound: do NOT clear it while preserving a hidden underlying selection, and do NOT trigger handlers that remove a selected item when user only wants to clear a search query. First separate query from selection or add explicitly conditional behaviour, preserve DS2/44px targets, then verify with fictional browser tests. No merge/deploy approval.

## 2026-11-05 — Combo Dose header must inherit DS2 form typography
- User feedback: Dose Log title at top did not match approved UI design system and typography. Retain wording DOSE LOG / Combo dose but apply standard DS2 modal hierarchy: subtle 11px eyebrow, DM Sans 23px title (21px at 320px) and consistent 48px outlined SVG close. Scope to Combo Dose; preserve content, stepper, calculator and storage. Targeted corrective design request, not release permission.

## 2026-11-05 — Explicit DS2 dropdown cues for Combo Session Details
- Preserve native select controls for Administration Method and Administration Site, with consistent visible outline SVG chevrons independent of browser-native background-image appearance. Chevron is decorative and cannot intercept taps. Applies within approved session-first Combo Setup only; this screenshot-driven correction does not authorize release/merge/deploy.

## 2026-11-05 — Screenshot correction to approved Combo Setup
- Preserve approved Select → Setup → Review and session-first design; Inventory Source requires intentional vertical separation from Dose Amount, implemented as 20px group gap. Compact mg/mcg native selector must expose an explicit DS2 outline chevron rather than rely on browser-dependent select-arrow painting. Maintain both units and mass-preserving conversions. This is a targeted corrective UI request, not a redesign or deployment approval.

## 2026-11-05 — User approved shared-session-first Combo Setup refinement
- User explicitly approved the recommended layout after evaluating the annotated iPhone screenshot: one editable shared session section above the focused compound, then compound-specific dose/source/site and Next compound as its natural endpoint. Shared date, time and administration method are never repeated for each compound; shared site only for mixed syringe and individual site for separate injections. Session summary remains editable and collapses on compound navigation. This is development design approval, NOT PR merge/deployment approval.

## 2026-11-05 — Approved focused Combo UX implementation safety note
- User approved one active compound at a time, lavender grouping selection, simplified header, and shared control styling; draft-only approval, not merge/deploy. Preserve one shared site for mixed syringe and individual sites for separate injections. Record displayed mg/mcg unit before recording draft amount; changing unit must preserve mass.
- Offline DEMO remains fully fictional/self-contained and may use fallback fonts. Additional optional online-font QA DEMO is required to test actual loaded DM Sans, Fraunces, DM Mono faces before release; computed CSS family alone is insufficient. No font binaries distributed.

## 2026-11-05 — USER APPROVED PR135 focused Combo Dose redesign
- User explicitly approved previous conversational interactive design: keep Select → Setup → Review, lavender non-native grouping selector, simplified “Combo dose” header, one active compound at a time with numbered navigation, distinct compound heading, DS2 chevron and readable inventory source, shared injection site only in mixed mode, per-compound sites in separate mode. This is UI approval, NOT merge/deploy approval.
- Approved font QA gate: DM Sans/Fraunces/DM Mono must be verified as actually loaded in a network-served demo; isolated standalone offline HTML may use system fallback but must not be considered proof of visual font parity.
- Preserve historic native dose-unit representation, unit conversion mass, strict shortfall rejection, per-vial reconHistory association, protected storage and LIVE nasal gates OFF.

## 2026-11-05 — Unit choice without historical rewrites
- Combo Dose Setup mg/mcg unit choice may differ from historical cfg(name).unit; always convert the numeric entered value by mass before vial deductions, store native numeric dose as a string in established historical unit, and keep enteredAmount/enteredUnit as audit metadata. Changing the unit must convert the visible value rather than silently relabeling the same number. Old untyped Combo drafts retain native interpretation. Unknown/non-mass unit combinations must fail closed.
- For newly staged Combo dose allocation, preserve 0.000001mg balance precision; strict mass shortfall checks replace 0.01mg tolerance that could underallocate tiny mcg doses. Existing legacy planner callers keep previous logic unless explicitly using new staged method. No migration or historical reprocessing.

## 2026-11-05 — implementation safety decisions for approved Combo UX
- Keep previously approved Select → Setup → Review and low-density DS2 hierarchy. Combo method restricted to SubQ and IM, reusing nexusAdminSites values from standard Log Dose. Explicit non-injectable route entries excluded from selection. Shared physical syringe gets one site; separate injections get independent sites and separate method/site dose records grouped by comboId.
- Existing prepared syringes must use their existing prepared-dose confirmation, never double-debit vial stock. Actual open vial choices may be explicit or deliberately automatic across eligible open vials; labelled nasal vials are ineligible for SubQ/IM. A mixed-syringe history entry is not a claim of physical/chemical compatibility.
- Stash View vial and inline Combo View preparation are read-only, exact-vial-specific; use vialId-matched reconHistory when vial fields are missing, but never infer BAC volume/date from unrelated kit defaults. Keep 44px controls and approved DS2 fonts/spacing.
- Candidate PR135 remains unmerged and undeployed while exact-source browser tests, artifact integrity, physical iPhone and existing safety gates are outstanding. Design approval does not waive release approval or calculator safety requirements.

## 2026-11-05 — Combo Dose approved UX direction (NOT release approval)
- User approved 3-step Select → Setup → Review pattern based on screenshots. Keep calm/minimal DS2, search/selection first, compound dose/source on setup, concise review. Combo Dose limited to SubQ and IM, reusing the EXACT nexusAdminSites(method) choices/labels from regular Log Dose. One mixed syringe has one administration site; separate injections require individual sites and accounting.
- Read-only View preparation under an individual source; kit/vial details may differ, never infer missing BAC amount or overwrite saved historical data. Do not claim compatibility of physical compounds when logging a mix.
- Staged implementation draft PR #135 includes explicit guard: mixed SubQ only until verified separate/IM transaction path exists. User approval applies to design direction, not merge/deploy, new write behaviour or unsafe source assumptions.

## 2026-11-04 Toronto — approved DM Sans/Fraunces/DM Mono implementation and local QA
- Approved typography system now CODED in draft PR132, app/test SHA 983a58d3d7e8b2a9ab6a0c068dbcde39866dba26; deployed main 755dea5e/v0.9.24-beta unchanged, no merge/deploy. Shared DM Sans CSS and former Today SF Pro override replaced; existing Fraunces titles retained; DM Mono only explicitly technical values; scoped approved 13px explanation/11px category/13px Journal labels. Only CSS + presentational JS07/08/10/11 changed. Full release notes: docs/releases/DS2_TYPOGRAPHY_FAMILY_CANDIDATE_2026-11-04.md.
- Source-matching check: all five changed application files GitHub blob SHA EXACT MATCH to locally reconstructed source, 21 remaining files from prior verified source bundle. 26-file LIVE ZIP CRC PASS, all 12 numbered JS syntax PASS. Isolated fictional, no-live FULL APP DEMO generated from same actual modules, integrity checks PASS; no user-data migration.
- Actual local Chromium/Python Playwright set_content with fictional FULL APP DEMO: 92/92 routes (23 × 320/390 × light/dark), zero asserted computed-style font-role/size errors and no overflow; 20/20 safe modal opener checks (5 × 4 states) with DM Sans computed modal family. 24 screenshots. Localhost/file browsing blocked in container; **GitHub exact-head CI run lookup empty / NOT VERIFIED**; WebKit, physical iPhone/VoiceOver, large-text and online downloaded font faces NOT TESTED. Offline demo uses fallback fonts (no bundled fonts). No claim of clinical calculator-safety validation.
- ONE NEXT ACTION: obtain/re-run exact-head GitHub Actions + matching workflow release build artifact; then physical iPhone accessibility acceptance. No merge/deploy without explicit approval.

## 2026-11-04 Toronto — USER APPROVED DS2 TYPOGRAPHY FAMILIES, CANDIDATE CODED / QA PENDING
- User explicitly APPROVED DM Sans as primary Nexus font, Fraunces for major editorial headings, DM Mono selectively for technical numerics; also approved prior bounded readability preview (13px explanatory copy, 11px category labels, 13px Journal labels). Preserve existing accepted geometry and editorial roles.
- Verified main source SHA 755dea5eed417c1515543779fd81be77b6a504de, current production v0.9.24-beta. Draft PR132 source now: assets/css/nexus-hybrid-preview.css family-role tokens and scoped overrides after historic system-font and Today SF Pro rules; selected categorical/description markup class additions in assets/js/07, 08, 10, 11; computed-style assertion added to scripts/ds2-global-consistency-audit.mjs. Last code/test commit **983a58d3d7e8b2a9ab6a0c068dbcde39866dba26**. No storage, dose calculation, inventory, history or nasal gate changes.
- DM Sans: main text, UI controls, former SF Pro Today compound cards, legacy nontechnical `.mono` category labels. Fraunces: explicit editorial page/serif headings only. DM Mono: new explicit numeric class or selected numeric IDs; legacy `.mono` class by itself is no longer a numeric guarantee. Keep previous page-title sizes. Bounded 13px explanation, 11px marked eyebrow and 13px journal labels. New regression targets font families, selected copy sizes, existing 44px tap targets, 320/390 light/dark and scroll.
- **QA for latest source NOT VERIFIED**; must obtain six exact-source CI groups, inspect actual screenshot wrapping and import fallback, verify matching fictional full-app DEMO + complete LIVE ZIP. Physical iPhone VoiceOver and large text NOT TESTED; no merge/deploy. Font files are not to be redistributed. Offline demo should degrade gracefully to system fallback and preserve isolated fictional data.
- ONE NEXT ACTION: verify latest-source CI/screenshot typography at 320/390, address any regression, then verify full-app packages and document final evidence.

## 2026-11-04 Toronto — A11Y-02 EXACT-SOURCE QA + DEMO/LIVE VERIFIED; semantic typography proposal only
- Verified production main 755dea5eed417c1515543779fd81be77b6a504de / v0.9.24-beta; draft PR #132 is OPEN/UNMERGED/UNDEPLOYED. A11Y-02 final application/test source fd719b68dec475b8859c8a2380edbe190e6b603f (subsequent commits documentation-only), no migrations or production data touched.
- ALL SIX source-exact CI groups SUCCESS: nested #41803336119, WebKit #41803336156, mobile #41803336325, full build/parity #41803336049, global Chromium #41803336431, shared writer #41803336124.
- Exact source-matched workflow build artifact #13308678660 downloaded and independently verified: outer 548 entries CRC PASS, build manifest source SHA fd719b68, LIVE ZIP 26 files CRC PASS, precise declared manifest membership, root index.html + four ordered CSS + twelve numbered JS; standalone FULL DEMO fictional-data and isolation guard checks, no external JS imports, offline demo CRC PASS, offline index matches standalone bytes. Delivered named conversation files A11Y02_Nexus_v0.9.24-beta_FULL_DEMO.html and A11Y02_Nexus_v0.9.24-beta_LIVE_GitHub.zip. Candidate manifest version still v0.9.24-beta (NOT a new approved release).
- Exact-code Chromium evidence #13309235733 downloaded: 114 ZIP entries (112 screenshots + two JSON), CRC PASS, summary 112 states / 0 runner errors / 0 horizontal overflow. Verified computed control sizes: 390 dark Learn tabs ls-guides/ls-mixing/ls-calc each 87x44, reminders Enable 76x44, phase reminders Turn off 75x44, Profile timeline 294x44, Stash Add kit 115x51. Representative 320px light Learn, 320px dark Stash, 390px dark Reminders inspected. No mobile browser touch proof or physical iPhone VoiceOver acceptance.
- Created docs/design/DS2_SEMANTIC_TYPOGRAPHY_ROLE_PROPOSAL_2026-11-04.md from measured 11px explanatory copy, 11px Journal form labels, repeated 9px mono category markers; semantic role map and screenshot preview proposal. **No global typography or modal changes coded or approved.**
- **ONE NEXT ACTION:** create actual before/proposed image comparisons for typography at 320/390 light/dark, assess line wrap and density, ask visual approval before implementing materially visual changes. Keep PR132 draft, no merge or deploy.

## 2026-11-04 — DS2 scoped accessibility correction candidate, NOT RELEASED
- Verified main remains 755dea5eed417c1515543779fd81be77b6a504de / deployed v0.9.24-beta; draft PR132 development branch, application/test source commit 7f8ba5e6ba25cbb7d49485800735f1cf3bab5feb. No merge/deploy, no production user records or migrations.
- From source-matched 112-state audit #41793395698 (evidence #13303529916), fixed verified undersized Calendar previous/next and App Updates back hit boxes (44px min) and header theme/profile target heights (44px min) in assets/css/nexus-hybrid-preview.css. Preserved existing colours/layout/handlers and approved DS2; changed no dose/inventory/calculator or storage code.
- Calendar buttons now have contextual aria-labels Previous calendar month/Next calendar month. Today daily tracking's four action buttons now provide contextual Log/Edit/Update activity names rather than generic spoken Log/Edit. Source changes limited to assets/js/11-nexus.js and assets/js/10-nexus.js.
- New source-exact browser guards in scripts/ds2-global-consistency-audit.mjs verify target boxes and contextual aria names on 320/390 light/dark. Chromium #41797704348 SUCCESS (112 captures; 0 audit errors, 0 reported overflow; evidence #13305574343). Mobile #41797704356 SUCCESS, writer #41797704393 SUCCESS, nested #41797704461 SUCCESS. WebKit #41797704490 and full build/artifacts #41797704359 still IN PROGRESS at record time; no PASS claim. Physical iPhone/VoiceOver not tested. Broader typography/modal hierarchy remains AUDIT/PROPOSED, not implemented.
- NEXT ONE ACTION: collect all exact-head CI results and artifact parity, then inspect updated 320/390 screenshots and prepare device acceptance checklist. Do not merge/deploy pending explicit approval.

## 2026-11-04 — final Stash acceptance / no-deploy instruction
- 2026-11-04 (Toronto): User-reported physical iPhone Stash root navigation UAT 2/2 PASS, Notes None: Other forms -> Today -> Stash => Vial kits (PASS); Supplies -> Today -> Stash => Vial kits (PASS). This closes targeted post-release navigation physical acceptance, in addition to prior 7/7 PR130 feature device report. No independent hardware capture today. Release remains v0.9.24-beta, PR130 merge 699fd373, Cloudflare parity historical run 41777262228 (16/16), artifact 13296814536. Verified main baseline 755dea5e (docs-only successor). Audit-only PR131 CLOSED/UNMERGED. No app source, user data, nasal gates, merge or deployment changed.
- User requests continue documented next priority without merge or deployment. DS2 gap audit may be documented in a separate branch, not redesign accepted UI or treat historical draft notes as current.

## 2026-11-04 UTC — PR130 release and Stash root navigation
- User-approved release after reporting seven iPhone/VoiceOver Pass checks; requested Stash fresh visit open on Vial kits rather than remembered Other forms. Primary bottom-nav now resets transient category to Vial kits. In-screen category switches and new Other form post-save remain intentional. No persistent data changes.
- PR130 merged 699fd373. Independent Cloudflare parity #41777262228 verified 16 core production files match merged app. The audit PR131 remains unmerged because its sole purpose was read-only verification.
- Device signoff for this final post-UAT navigation tweak is not yet reported, and no claim of clinical calculator validation or enabled prepared nasal administration is made.

## 2026-11-03 — PR130 7/7 physical iPhone acceptance + authorized release scope
- User reported seven Pass results, explicitly including Stash search categories/clear/filters, previous-day unsaved selection, template create/apply/rename/delete, Check-In historical protection, keyboard/sheet/sticky Save, light/dark and VoiceOver labels. This is user-reported acceptance of earlier approved feature source.
- User explicitly requested `Deployed.` and in the same message requested a Stash-opening correction. Treat as release approval conditional on standard release safety/CI gates, not authorization to omit verification.
- Design rationale: fresh navigation to Stash defaults to Vial kits (primary inventory); switching to Other forms/Supplies persists only *during* current Stash visit, and adding a new Other form should still show its saved result. Scope limited to transient `_stashSub` navigation state; no storage migration or history changes.
- Canonical next release version `v0.9.24-beta`; do not merge/deploy a candidate with failed CI, missing source-exact artifacts, or ambiguous Cloudflare deployment. Physical device proof for the later reset is distinct from the 7 prior passes and must not be fabricated.

## 2026-11-03 — P4 reusable template lifecycle, safety-approved design candidate
- Add rename and delete to My templates to avoid unmanageable duplicate routines; retain existing Check-In/standalone Supplements picker and no new top-level navigation. Explicit confirmation for template deletion; only the named template setting is removed, never dated supplement logs.
- Optional settings.supplementTemplates has bounded validated names/selection counts and protected exclusive readback through nexusCommitScopedStateChange; no automatic template creation, application or check-in save. UI search remains transient.
- This extends already authorized draft feature scope only and is not authorization to merge/deploy or overwrite any production storage. Real iPhone acceptance and user approval remain separate gates.

## 2026-11-03 — Priority 4 UX scope decision, PR130
- User accepted simpler Check-In discovery for supplement reuse: Use previous day and My templates directly in existing Check-In, not a new top-level tab. Recent supplement log selection is copied into a draft only; preserve selected date and one check-in per date. Saved templates are optional explicit named selections; never copy mood, symptoms or unrelated records.
- Stash search augments approved DS2 layout and existing filter/sort; search query remains UI-only and cannot change inventory balances. Applies across Vial kits, Other forms and Supplies.
- This approval starts **draft development**, not approval to merge or deploy. Protect P0 write coordination, source-specific dose history and nasal prepared-dose gating; no destructive data migration.

## 2026-11-03 — PR129 release safety boundary remains in force
- Independent artifact/CI review does NOT imply approval to merge or deploy PR129. The candidate remains v0.9.23-beta on a draft branch; main production baseline stays v0.9.22-beta until independently verified otherwise.
- Do not permit a documentation-only commit to imply that previously tested app-source CI covered its new head. Record the tested source SHA separately from subsequent continuity commits.
- Real backup restore replaces stored state only after user confirmation and durable compare-and-swap with recovery copy; never automatically test against personal production data. Generic transfer and prepared nasal dose-logging gates remain OFF; preparation-only functionality from v0.9.22 is separate.

## 2026-11-03 — protect raw-versus-migrated storage CAS on restore and preparation
- A writer.transaction() must compare against the exact writer-owned durable JSON, not a migrated/normalised application object, which may differ on boot without user changes. Restore is an explicit confirmed replacement, still guarded by exact raw CAS, readback and a separate recovery copy; never silently overwrite a competing tab. Nasal preparation additionally validates the selected normalized saved kit matches displayed kit before transaction, then uses raw CAS; no guessed source balance and no automatic correction of user records. Fix backup preview Stash count from supplies. Preserve both independent generic-transfer and prepared-nasal-administration OFF switches. This is approved development/diagnosis only; no merge/deployment without explicit authorization.

## 2026-11-03 — preparation-only v0.9.22-beta candidate activation on unmerged branch
- User requested deployment of LIVE nasal preparation saving. After verified exclusive source-to-container writer and fictional 4/4 Chromium LIVE Review/Confirm/Save checks, enable only the recorded nasal preparation gate on PR127 development branch. Leave generic transfer and prepared-dose administration OFF; never infer missing actual legacy vial balances. New confirmed transfers only debit selected source and credit exact linked bottle, preserving existing history and storage.
- Gate enablement in development does not establish production deployment or physical iPhone acceptance. Final exact-head release CI, artifacts, approved merge and independent primary Cloudflare parity are required. No destructive migration authorized.

## 2026-11-02 — nasal preparation-only release scope
- User wants LIVE nasal preparation saving deployed. Engineering approach: prepare a separately tested preparation-only candidate; do not enable nasal dose logging in the same release. Any source normalization must occur inside the exclusive snapshot transaction, never as an unlocked preliminary mutation. Preserve original vial IDs, prior-use reconciliation, historical records and DS2. User's request to deploy is not permission to bypass safety checks. No nasal gates changed in current test-only branch.

## 2026-11-02 — PR126 metadata release merged under existing authorized scope
- The previously approved post-SubQ restoration release includes v0.9.21-beta metadata reconciliation only; PR126 merge 6b64d0140afe01e866d710dd6134300f696407f2. No new feature scope or nasal safety-gate authorization. Cloudflare release status must be evidenced independently; a successful GitHub merge or CI build alone is not proof. Preserve localStorage, saved history, writer safeguards, approved DS2 UI and both nasal LIVE gates OFF. Physical SubQ picker verification remains optional post-release UAT.

## 2026-11-02 — Operational metadata follow-up after authorized PR125 deployment
- User explicitly requested SubQ sites restored and deployment afterward. PR125 merged and Cloudflare source-verified. The main production release check failed strictly on stale version and release notes, so PR126 is a metadata-only remediation advancing to v0.9.21-beta. Preserve previously deployed SubQ source and the physical iPhone 4/4 nasal acceptance scope. Do not infer authorization to turn on nasal LIVE transfer/dosing: both gates remain OFF. No data migrations or production inventory rewrites.

## 2026-11-02 — PR125 physical UAT accepted, SubQ sites restoration approved and release authorized
- User reported 4/4 PASS on fd68a110 physical iPhone nasal flow: navigation, historical review, known past use, unknown balance block. VoiceOver not separately verified. User then identified missing SubQ site options and explicitly instructed restoration of Left flank, Right flank, Left glute, Right glute and "Deploy after". Authorizes PR125 merge and deployment after exact-source regression QA passes; DOES NOT authorize enabling either LIVE nasal preparation or administration gate, import, data rewrite or migration. Preserve old saved site strings and all existing route logic.

## 2026-11-02 — PR125 QA result does not authorize LIVE nasal activation
- Exact-head fictional retrospective reconciliation and browser QA validated at fd68a110. Continue to require explicit separate approval and safe exclusive persistence review before enabling either LIVE nasal feature flag; passing DEMO planner does not mean production can log Oxytocin sprays. Physical iPhone acceptance is next and cannot be substituted by Chromium/WebKit mobile emulation. Preserve historical dose/source truth; known prior sprays produce bottle-only nominal adjustment, unknown prior use remains unverified/blocked, and no fabricated prior dose logs.

## 2026-11-02 — Historical nasal source reconciliation without fabricated doses
- User requires shared Open New Vial → Nasal preparation screen for existing vial, no extra disconnected step; Nasal above Other. User's existing Oxytocin scenario: entire 5 mg transferred, some sprays already used. Immutable historical transaction records occurredAt and recordedAt separately; documented known prior sprays get a distinct auditable bottle-only adjustment, not invented dose history. Unknown past use must not be advertised as verified usable stock or eligible for new logging. Protect original vial/kit IDs, other vials, Check-In and all records. Keep both nasal LIVE gates OFF and require full review/approval before enabling.

## 2026-11-02 — Nasal existing-vial entry uses existing preparation screen (development only)
- User clarified that choosing Nasal in Stash → How is this vial used? must go directly into the same preparation-details screen as Open New Vial → Nasal, then Review; Nasal ordered above Other, simplified label. Avoid separate classification-save step or duplicate screen. This is a workflow connection, NOT permission to enable nasal LIVE inventory/dose writes. Retroactive preparation date and already-used spray balance remain safety requirements. Preserve all prior records, saved data and accepted DS2 styling.

## 2026-11-02 — authorized full PR124 merge completed; no unverified deployment claim
- User approved PR124 merge and Cloudflare deploy after user-reported all-16 iPhone PASS. GitHub merged at 0eca75079626936ef1570be3c0a3e5b8c21c8f69. Preserve prior approved UI, saved records and both nasal LIVE gates OFF; no destructive migration. Post-merge live hosting could not be accessed to independently verify Cloudflare served the commit, so status remains deployment unverified until actual hosting evidence.

## 2026-11-02 — full PR124 iPhone 16/16 accepted; merge/deploy authorized
- User explicitly submitted all 16 physical iPhone acceptance cases PASS on source 5ea01fd3, with zero Fail/Blocked/Not Tested and no notes; this closes previous broad 16-point UAT P0 in the authoritative scorecard. User also explicitly granted merge/deploy approval. Preserve accepted final Dose preferences spacing and DS2 design; no further redesign.
- Mixed-writer technical P0 exact-source CI succeeded. Nasal LIVE gates must remain OFF. No destructive migration, production localStorage reset or rewriting user records authorized. The user-reported #16 iPhone accessibility PASS does not claim separately captured VoiceOver evidence.

## 2026-11-02 — explicit PR124 merge/deploy approval, conditional on safety release gates
- User said Yes, approve in direct response to proposal to merge PR124 and deploy verified Cloudflare release, preserving all data and keeping both nasal LIVE gates OFF. This is explicit authorization, not a mandate to ignore unresolved P0 blockers. Engineering review identifies remaining 16-point physical UAT beyond #15 as open; deployment held until release clearance. No additional visual changes approved.

## 2026-11-02 — binding physical iPhone #15 acceptance of final spacing
- User approved final 5ea01fd3 UI on a physical iPhone with four PASS results: typography/spacing, disclosure/preferences, both checkbox controls, and light/dark appearance. Maintain approved compact label style and no separator; do not redesign this section without new reason/approval.
- This acceptance applies to this UI scope only. It is not explicit PR merge/production deployment authorization; both nasal LIVE gates remain OFF.

## 2026-11-02 — final approved Dose preferences spacing target (UNRELEASED)
- User accepted tighter preview and indicated readiness to go. Application CSS commit 5ea01fd33d17dd2163e3c6c683e6e74349cce575 makes Dose preferences font-weight 400 and closes visible title-to-preferences gap while retaining independent >=44px summary and preference hit areas, >=48px checkbox rows. Only CSS modified; no data, storage, dosing, inventory or nasal LIVE gates changed.
- Exact-head CI, final full-app DEMO/LIVE package, physical iPhone acceptance and release clearance must be verified before production. PR124 draft/unmerged; main baseline da585ab3; overall P0 remains blocking until verified resolved. No merge/deploy yet.
- NEXT: check five workflows and final screenshots/artifacts; assess P0 clearance and authorization before merging or deploying.

## 2026-11-02 — label-parity screenshot correction verified in browser, real iPhone still pending
- Binding user request is literal uppercase ADDITIONAL DOSE OPTIONS with exactly Administration Method/Site field-label styling, not a new 20px/14px heading. At 4fa74b8d Chromium computed style parity and 320/390 light/dark LIVE/DEMO screenshots passed. Checkbox and preferences copy/handlers are preserved. This does not grant permission for production deployment or undo P0 controls. Real-device UAT still required.

## 2026-11-02 — exact CSS computed parity correction, no redesign
- Keep literal uppercase ADDITIONAL DOSE OPTIONS matching ADMINISTRATION METHOD and ADMINISTRATION SITE. Existing field labels have computed text-transform none. Corrected CSS text-transform from uppercase to none at 4fa74b8d while literal uppercase remains. Prior Chromium mismatch is not an invitation for new typography. Do not alter checkbox text, preferences, storage, event handlers, or gates. No merge/deploy approval.

## 2026-11-02 — binding screenshot correction: optional disclosure equals existing field label (supersedes earlier optional-heading prescriptions)
- User explicitly requested same typography as ADMINISTRATION METHOD and ADMINISTRATION SITE for ADDITIONAL DOSE OPTIONS. No special 20px/14px section heading; use existing field-label appearance (actual 11px bold uppercase, inherited font, theme colour and letter spacing). This supersedes older conflicting heading rules for this disclosure only.
- Preserve Dose preferences and checkbox copy/handlers, 48px tap rows, accessible keyboard focus, all saved data and inventory accounting. CSS commit ef723d61 scoped to the optional disclosure; no broader redesign or merge/deploy authorization. Final exact-head visual and real-iPhone acceptance pending.

## 2026-11-02 — approved restrained optional Log Dose typography (replaces 20px matching heading)
- User explicitly rejected making Additional dose options a primary 20px/750 heading. Correct target is 14px/600 disclosure, 14px/500 checkbox labels and smaller 13px/500 secondary Dose preferences action; same inherited Log Dose font, themed colours, 48px controls. Primary Your dose remains 20px/750, ADMINISTRATION SITE remains 11px uppercase field label. Do not equate hierarchy with identical size on all elements. Maintain keyboard-visible focus; avoid persistent pointer outline.
- Preserve all option event handlers, vial identification, dose review, storage/history, physical form gating and nasal LIVE OFF. Do not merge or deploy without separate authorization.

## 2026-11-02 — Additional dose options must use the existing section hierarchy (binding visual correction)
- User physical screenshots reject a flat 16px regular-weight trio of disclosure heading, Dose preferences and checkbox copy even when computed font-family/colour matches. This is a VISUAL HIERARCHY failure, not merely a typeface mismatch.
- Approved correction target: “Additional dose options” same shared heading rule as “Your dose” (20px, 750, primary theme text, -0.025em); preferences a subordinate 14px/600, secondary theme text and 48px navigational row; checkbox labels 14px/500, primary form text and 48px targets. Use the SAME font-family inherited from Log Dose, not a separate special family. No stacked CSS exceptions; remove old conflicting rules, preserve all click handlers/drafts/stock.
- Open/close disclosure retains visible keyboard focus only; do not show a disruptive purple frame for pointer interaction. This is targeted DS2 consistency work, not approval for broader redesign, merging, deployment, migrations or nasal LIVE feature changes.

## 2026-11-02 — second physical iPhone UAT: four failures; corrected upstream (PR #124 DRAFT)
- User requires excluding raw/topical-only products from the TOP-LEVEL Today compound dropdown, not merely blocking their downstream dose form. Preserve separately usable capsules/nasal/injectable sources and their histories.
- Additional dose options must inherit the existing Log Dose sheet font family/size/theme primary color; remove competing legacy overrides instead of adding new overrides.
- STEP 1 entry and STEP 2 Review are strictly mutually exclusive. Respect hidden attribute; condense only the actual second-step Review. Preserve validated calculations, amount correction, draft, Back and source restrictions.
- No merge/deploy approval; P0 blocking, nasal LIVE OFF.

## 2026-11-02 — PR124 real-iPhone acceptance feedback: powder-only inventory and guided vial identification
- User explicitly considers raw powder an inventory/preparation input, not a doseable physical form. Prevent unprepared raw powder alone from entering Log Dose; existing confirmed capsules, prepared spray, and compatible labelled vial remain independently eligible. Do not infer a dose from physical stock or deduct any stock on denied entry.
- User does not want topical product application forced into injectable-style Log Dose. Until a distinct application-recording UX is defined/approved, retain topical as inventory-only and do not fabricate application history or units.
- User rejects #15 Additional dose typography despite browser Pass; make disclosure and options visually match 16px primary form controls/theme, no extraneous explanation. User also rejects tall, airy Review dose layout and persistent missing-amount message after amount is corrected. Compact review layout; clear only the resolved validation, not other safety failures.
- “Confirm vial form” must lead straight into the actual one-time physical-form choice; avoid expanding only a passive warning plus “Open another vial”. Saving the label does not rewrite historical administrations or deduct stock. Keep confirmed product-form restrictions and both LIVE nasal gates OFF. These are targeted corrective changes, not approval to merge/deploy.

## 2026-11-02 — binding compact-card restoration and conditional site names (PR124 draft)
- User rejected replacing approved Stash compact card for mixed physical stock. Preserve OPEN VIAL, per-vial remaining/capacity, progress indicator, previous kit badge and main actions exactly; show at most one short secondary nasal balance line, with full separated source/prepared mg/mL under expanded Details. Never double count prepared mass into injectable vial or rewrite historic stock.
- User rejected Log Dose Additional dose options typography despite prior automated pass: match primary form font/size/weight/colour; remove unrequested helper copy, leave existing checkbox meanings and preferences actions untouched. Retain original SubQ abdomen upper/lower options and restore middle choices; remove '(SubQ)'/'(IM)' from DISPLAY ONLY on method-specific lists while preserving persisted strings for historical editing. Browser pass does not override user physical acceptance failure. No new IV stock permission or nasal LIVE release approval.

## 2026-11-02 — screenshot-rejected typography and legacy first nasal bottle (PR124, draft)
- User reaffirmed all 16 DS2 UI/UX corrections remain binding and shared physical iPhone screenshots showing still-inconsistent Goal Details and Stash Vial Setup typography. These are #04 and #16 **visual acceptance failures**, notwithstanding previous automated no-clipping passes. Use one coherent shared sheet hierarchy, not a new redesign of approved navigation/data behaviours. Existing modal controls/choices, dose history and inventory remain protected.
- User's standalone fictional nasal preparation failed with `Unique new nasal container required`. A first prepared bottle must not fail merely because an old snapshot predates `formulationStocks`; only an absent field may be treated as empty in the pure **copied** state. A malformed existing field, duplicate destination, insufficient source, or missing user confirmation must still fail closed with no mutation. Do not interpret this as permission to enable LIVE nasal.
- Draft code CSS c7e960d1 and planner c7ef6b54; test 310f0697. Acceptance and exact-head new artifact QA remain pending. No merge/deploy authorized.

## 2026-11-02 — physical form drives Log Dose methods; preferences are secondary (PR124, DRAFT)
- User clarification with screenshots: an explicitly designated Injectable vial must show only SubQ, IM and IV in its Log Dose method choices, even when opened directly from Today instead of the Product Form chooser. Oral, Nasal, Topical and Other are separate product-form/legacy routes, not alternatives in this injectable panel. Never infer physical form merely from peptide identity; use confirmed vial/kit source labels, preserve existing historical routes, and never recategorize stock from a preference alone.
- Dose unit, tracking (doses-only vs backed) and usual physical vial are OPTIONAL preferences. Remove prominent 'Edit defaults' distraction from primary dose Entry; preserve functionality inside 'Additional dose options' and in expanded Stash Details as 'Dose preferences'. One-time physical vial confirmation is a different task labelled 'Confirm vial form', never conflated with preferences. Existing stored preferences and historical rows remain untouched unless user explicitly saves.
- IV is visible as requested but existing backed physical inventory writer rejects IV until independently verified; show an explicit limitation rather than weakening exact-source safety. Both LIVE nasal gates remain OFF. Any change to backed IV support requires separate safety approval, implementation and validated calculations. No merge/deploy authorized; physical iPhone acceptance is separate.

## 2026-11-02 — PR124 engineering P0 closure does NOT imply release/feature enablement
- P0 mixed legacy-writer release-safety engineering criterion is fulfilled in unmerged candidate 7b66191d: canonical exclusive Web Lock/readback for all app-state save/erase paths, no synchronous legacy caller per static gate, and tested stale/failing optimistic legacy handlers restore last verified state with visible warning. The user previously approved completing the engineering before one consolidated iPhone test, NOT any merge/deploy.
- Keep both LIVE nasal feature gates OFF until separately reviewed/authorized. Preserve all original localStorage data, migration safeguards, prior source history, DS2 and all 16 approved UI requirements. Browser CI/screenshot PASS is not real-device iPhone/VoiceOver acceptance; no physical result inferred. Use one grouped, fictional UAT after engineering checks. Release and merged deployment require new explicit approval.

## 2026-11-02 — User re-confirmed exact PR124 16-point contract
- All 16 PR124 issues were re-explained as the approved **UI/UX corrective scope**, and the user explicitly confirmed this interpretation. Complete the requested fixes consistently rather than substituting additional features, new instructional copy or previews. Preserve accepted DS2 hierarchy, navigation, data, modal entry/review actions and original source accounting. Do not characterize browser-test success as physical acceptance.
- **#15 clarification is binding:** specifically match Additional dose options **font family, font size, weight and font colour** with neighbouring Log Dose form controls in light/dark. Do not rewrite checkbox labels, add extra explanation or alter dose-save logic. Revert the previously unrequested extra helper copy before styling; assert computed styles, including light/dark theme, rather than checkbox-only tests.
- Finish the other 15 against their confirmed intent in the 16-point scorecard, review 320px/390px, light/dark, keyboard, source/ledger integrity; retain PR124 draft and P0 cross-tab writer release block, both nasal LIVE gates OFF, and no merge/deploy without explicit approval.

## 2026-11-01 — PR124 #14 Review-only pinned actions, preserve compact Entry
- For capsule and prepared-spray Log Dose, the user-reported clipped Review is addressed by keeping **Review** header and Edit/Confirm actions stationary while the detailed review rows scroll in one contained region. **Entry** must remain compact and naturally sized, rather than expanding into a full-height blank canvas. This is a targeted application of previously approved DS2 rules, not approval of new methods/doses/ledger effects. Preserve exact same save/Back handlers and named source rows. Code `9d409122`, automated acceptance pending; no merge/deploy.

## 2026-11-01 — Explicit UI rejection and transfer-aware presentation
- User requires Add Kit header **Add Kit + preferred rounded X** together at top, then explanatory intro `Record a kit and its vial details. You can open a vial later.`, then `Step 1 of 3 · Kit details` and progress. Different order / title within scrolled step is rejected. Standard X should match the previous larger, centred outline button in every close function. Vial and capsule/other compound pickers must have one consistent visual and interaction treatment; no nested popover scrollbar. Every modal/sheet must pass no-clip geometry at iPhone widths as a reusable QA gate, not isolated screen patchwork.
- Form-choice buttons represent available methods equally; dimming an eligible Vial incorrectly implies unavailable. Avoid raw internal vial IDs and dense technical status in introductory nasal preparation UI; retain exact source identity and debit evidence in Review and saved ledger.
- IMPORTANT inventory semantics: transferring mass from a physical source vial into a recorded prepared nasal bottle is **NOT administration or consumption**. If source vial has zero mg after transfer and prepared bottle still has positive mg, the compound must not be labelled Empty or zero remaining. Distinguish prepared available mass from physical source remaining and actual consumed doses; do not double count or overwrite original recorded vial/history. Render `Prepared` and `Transferred` states as DISPLAY labels only, computed from linked saved transfer/remaining stock. Existing nasally administered logs must continue deducting prepared bottle once, not original vial twice.
- User notes dose-method menu includes irrelevant routes and nasal default path remains confusing. The approved physical form-first/verified prepared bottle rules remain authoritative; a broader method-list/product-default change is **NOT DECIDED** beyond existing accepted source gates and is not silently applied. P0 mixed-writer BLOCKING, nasal LIVE gates OFF, no production merge/deploy without approval.

## 2026-11-01 — User rejects PR124 iPhone presentation; explicit form-first contract
- Open New Vial MUST start with only two physical forms: **Injectable** or **Nasal**, selected before vial count, mass, liquid or expiry. The next screen is conditional to selection. Do not present Decide Later/Oral/Topical/Other as choices in Open New Vial; keep separate Add Product choices and existing historical form values intact. Injectable route selection SubQ/IM belongs in Log Dose, not initial product-form selection. Preserve exact vial IDs, stock ledger, draft, historic data.
- User explicitly refuses another physical iPhone acceptance cycle until all 16 previously promised visual/functional corrections are actually fixed. Source classes and green automated tests alone do not establish visual correctness. Make the standard close button a 44–48px rounded SVG control across modal entry/review surfaces, maintain one sheet header, compact conditional form selection, one scroll owner and safe-area handling. Keep coherent source-to-prepared bottle display, no double counting, and one confirmed nasal preparation workflow as approved earlier.
- P0 mixed-writer release gate is BLOCKING, LIVE nasal flags OFF, no merge/deploy without explicit approval. Changes in draft PR are not physical acceptance.

## 2026-11-01 — User approved PR124 nasal one-confirmation workflow and route-specific site lists
- **Approved decision:** A completed nasal-preparation action combines recording actual source-vial preparation AND actual source-to-prepared-bottle transfer in one explicitly confirmed workflow. Product form is selected first, then relevant nasal source, measured transferred mass/liquid, prepared bottle and nominal pump-volume information; Review explains exact source and destination. One exclusive commit after confirmation; never transfer on opening a form or on a mere plan. Recording reconstitution and transfer does not imply clinically validated concentration, sterility, delivered spray or route suitability.
- Remove redundant separate Record prepared nasal spray action only when the unified confirmed workflow is functionally implemented and independently validated in isolated DEMO. Preserve source-vial history, destination bottle identity, exact debit once, nominal units and Undo; no destructive data reinterpretation of previously saved records. Prepared bottle and original source vial are separate stocks, and UI must show both without implying transferred material vanished or double counting it.
- **Approved decision:** SubQ and IM receive separately curated site choices with appropriate left/right variants; switching among SubQ/IM stays within the existing Log Dose step, changes only site choice, clears incompatible prior selection and preserves compound, exact source, amount, date, notes and draft. Never show injection-site controls for Oral/Nasal/Topical/Other. Site lists must be medically reviewed rather than inferred from generic route labels. IV must not become a permitted unverified source or acquire a default site.
- **Preview-first boundary:** User explicitly asked to preview redesigned shared forms before implementation. Share a functional fictional in-chat preview first, preserve approved DS2 aesthetic and accepted tabs; preview is PROPOSED not coded, tested or approved for release. Exact code source at decision b5f8dc0a and prior QA head 9c26ed87; PR124 draft/unmerged. Mixed-writer P0 stays blocking and both LIVE nasal gates stay OFF; no merge/deploy permission.

## 2026-11-01 — Mixed writer acceptance contract
- A passing scoped coordinator suite cannot approve release while synchronous saveLegacy bypasses Web Locks. Keep mixed-writer diagnostic a blocking CI job until legacy saves use the same cross-tab exclusive protocol. Do not change synchronous saveState signatures without auditing success acknowledgement in all callers. Keep both live nasal gates OFF until independently verified.

## 2026-11-01 — Preserve first-use and two-stage product-form experience
- Product-form dose recording must not require an existing protocol/previous dose. A valid stocked oral or prepared nasal source may create a first custom history entry, with no protocol creation. Review replaces entry controls until Back is tapped, preserving entered date, source, count and notes; never pile a second review on the bottom of the same scrolled form.
- Error copy must distinguish isolated fictional DEMO planning failure from intentionally blocked LIVE transfer/administration. Do not imply a failed save succeeded or a planner validation failed because a live flag was off.
## 2026-11-01 — Physical iPhone UX correction mandate
- User rejected form-specific oral/nasal sheets as warped, visually inconsistent with standard Log Dose; do not send for another device test before coordinated redesign and safety/functional completion. Treat screenshots as failed UAT evidence, not merely preference.
- Approved direction from user: nasal selection and completed-preparation recording belong in a single sequential flow; eliminate redundant separate navigation steps. Show a prepared bottle as distinct from the original vial; neither silently erase nor double-debit stock.
- Continue to preserve explicit live safety gates until mixed legacy writer P0 is resolved. Simplified UI must not misrepresent an unavailable operation as saved. Reuse accepted DS2 design tokens, typography, standard form sheet/CTA and safe-area/scroll conventions; never replace prior accepted screens wholesale without approval.

## 2026-11-01 — Coordinated form-aware logging without unsafe live nasal transition
- Implement draft capsule flow as separate container-count logging with exact source, labelled strength, one exclusive writer debit and event-addressed undo. No automatic protocol creation; never debit injectable vial for capsules.
- Implement actual nasal preparation and prepared nasal spray-count logging first as a fictional isolated DEMO to validate the intended direct user workflow. Record source vial, actual transfer amount, actual liquid volumes, nominal pump-volume arithmetic and auditable source/destination; a reservation or preparation plan alone never creates sprayable stock. Do not infer sterility, compatibility, pump delivery or clinical suitability from calculations.
- Retain live preparation-transfer and prepared nasal dose gates OFF until every legacy writer has coherent cross-tab coordination and test evidence (P0). A demo proof is not authorization to enable live, migrate legacy records, merge or deploy.
- Existing reversible Pause All, DS2 designs, Calendar/Check-In/Log Dose history, restore, and original localStorage must be preserved.

## 2026-10-31 — P14 approved reversible Pause All default and implementation contract
- User explicitly requests Pause All alongside adaptive Log Dose, nasal preparation, capsule accounting and DS2 correction within one coordinated sprint. Approved default: reversible Pause All/Resume All without resetting stored schedules or deleting history. Only protocols currently active/in_progress are paused; individually paused, planned, draft, completed and archived protocols untouched. Save a priorStatus marker per bulk-paused protocol, ensure Resume All only restores those exact protocols and records pause intervals; do not infer new due/overdue penalties while paused.
- Button belongs in Protocols with user confirmation and clear paused state, remains independent of Log Dose. Use exclusive storage transaction and reject stale tab. Pausing must not mutate vial/capsule/spray balances, dose history or unrelated protocols. Existing individual pause/resume paths remain available; regression must test mixed states and restore.
- This is permission to implement in draft branch, NOT merge/deploy approval. No physical acceptance inferred. No automatic/destructive data migration.

## 2026-10-31/Nov 1 UTC — Coordinated PR124 implementation boundary retained
- User-directed Stash PRODUCT FORM and per-dose ROUTE distinction is applied read-only to old SubQ/IM physical vial labels, preserving historical route records and explicit vial identities. Do not auto-migrate, mass-relabel or infer clinical IV compatibility. Explicit physical-route choice can reopen Log Dose with draft preserved; exact source remains authoritative.
- One same-compound oral and one injectable *physical vial* are valid test examples; do NOT treat existing capsules or an unprepared nasal bottle as proven consumable by the same mg-vial writer. Separate container-specific transactions and validated transfer accounting require additional implementation and approval before release.
- Existing DS2 Supplies button appearance is the reference, not hand-chosen dark purple. No new QA standard: use existing iPhone Manual QA Playbook. Unmerged/undeployed PR124 and P0 safety hold remain binding.

## 2026-10-31 — User's product form versus dose route direction
- Stash should record PRODUCT FORM: Injectable, Nasal, Oral, Topical, Other. No injection-route selection in Stash or per-vial setup; SubQ/IM/IV is a per-dose method chosen in Log Dose and saved historically. A category of injectable inventory is not clinical evidence of suitability for every route, particularly IV; preserve safety confirmation and source verification.
- Support simultaneous physical forms of same compound, with exact eligible source selection and corresponding deduction, no cross-form stock attribution. Allow dose logging without protocol for any selectable stocked compound; untracked mode must remain explicit. Preserve historical dose routes, exact vial allocations, source IDs, storage and setup records; no automatic/destructive migration.
- Nasal plan is metadata only. Explain kit/vial -> plan -> separately verified real preparation/container stock -> dose, without inventing spray conversion or automatically transferring stock.
- DS2 colours must match existing Supplies reference; Log Dose requires typography hierarchy, grouped protocol options, coherent checkbox states, and visible per-dose methods. Numeric vial order must not depend on arbitrary backing-array order. No merge/deploy permission.

## 2026-10-31 — User colour correction to Stash light theme (approved direction)
- Set up vial primary action should use brand purple, not dark charcoal/near-black, in LIGHT appearance. Expanded Open new vial secondary action should be lavender-tinted and legible. Keep Details a restrained secondary surface. Supersedes 2026-10-31 interim dark light-theme primary background #32233e. CSS fix 9ef27f9; acceptance requires new matching DEMO screenshots and device testing.

## 2026-10-31 — Targeted Stash action hierarchy in PR124 (draft)
- Retain user-accepted collapsed compound/remaining/action card structure and Details disclosure. Set up vial is one prominent primary action and Details visually secondary in both modes, matching height/radius and accessible focus. No new chevrons. Expanded use setup is a bounded secondary preference row with unmistakable outlined Edit/use setup action; unresolved-method condition is a distinct, readable amber attention message, and Open new vial remains accessible as secondary action.
- Visual styling only, no changes to vial identity, ownership, default routes, dose math, inventory, localStorage, workflows or previously approved DS2 sections. Requires exact-source automated and physical iPhone evidence before acceptance.

## 2026-10-31 — Log Dose source selection hierarchy (draft refinement, not production)
- Routine one verified compatible physical vial: no separate source setup card. Multiple verified open vials: one direct "Which vial did you use?" choice, not both a readout and another chooser. Legacy unlabelled open vial: explicit one-time method confirmation with no debit until actual saved dose. No compatible stock: concise blocked state directing to Stash. Prepared sources retain explicit source selection. This is a UI refinement of prior exact-source safety decisions, not authorization for automatic source guessing or untracked fallback.
- Administration site appears for SubQ/IM only, cleared for non-injection method; injection site historical records unchanged. Edit defaults is for persistent use configuration; entry-level method selection must not change previous records. No schema migration approved.

## 2026-10-31 — Stash collapsed card structural reduction (DRAFT / candidate, not deployed)
- User's real iPhone screenshot: KLOW card remained very tall after prior font-size compression. Approved requested hierarchy is collapsed identity / remaining inventory / next action, not merely smaller typography. Protected card detail workflows remain available.
- Verified main da585ab3458394ddf5e88e283b210933beeab810 and PR124 baseline 1d2c878e (draft, unmerged); five workflows on 1d2c878e completed SUCCESS, including full browser #41257218343, WebKit #41257218211, mobile #41257218253, writer #41257218316 and nested #41257218205. This proves PRE-REDESIGN baseline, not the new card.
- Implemented assets/js/10-nexus.js 2185e4c0: collapsed kit card now renders one inline identity/status with management control, brief vial-count/strength, remaining open-vial or total stored mg, small inline urgency cue and ONE relevant primary action plus Details. Unresolved open-vial method makes Set up vial primary; Open new vial stays inside expanded detail section. Existing Use setup and full Overview/Vials/History remain inside expanded details; original handlers, IDs, vials, calculations, dose histories and storage unchanged.
- assets/css/nexus-hybrid-preview.css 37e65754: removes nested collapsed visual boxes and space, retains prominent 26px balance and 44px controls at 320px/390px, focus, themes. tools/validate-stash-cards.mjs 981f7319: asserts actual collapsed card height <255px, in-width geometry, controls >=44px, legible title and expanded Use setup across eight fictional LIVE/DEMO x 320/390 x light/dark sessions.
- First full QA #41258079351 FAILED in tools/validate-trust-ui.mjs line224 because old sealed-kit label assertion expected CURRENT OPEN VIAL; accurate new sealed view now AVAILABLE STOCK. Updated test at 8eb7b791 to allow OPEN VIAL / AVAILABLE STOCK while preserving standard/blend parity. New exact-code run build #41258211331, WebKit #41258211357, mobile #41258211329, nested #41258211564 IN PROGRESS at last check, writer #41258211443 SUCCESS. Not yet accepted or released.
- Full-app LIVE/isolated DEMO generated and file list validated by build step on 8eb7b791 but FINAL exact-source downloadable artifacts, full QA result, settled iPhone screenshots and personal physical iPhone acceptance NOT VERIFIED. No merge, deploy or production data changes. Existing PR124 mixed legacy writer P0 remains a separate release blocker.
- NEXT ONE ACTION: inspect 8eb7b791 full browser and target card-height results; correct any failure, then inspect exact-source artifact and request physical iPhone acceptance.

## 2026-10-31 — User corrected designation to SLU-PP-915; provisional 519 superseded
- User explicitly clarified previous SLU-PP-519 designation: correct name is **SLU-PP-915**. Verified primary animal/cell publication PubMed PMID 41421047 (2026 JPET) and independent analytical/metabolic study PMID 41588687. This is a chemically distinct pan-ERR small molecule, not a peptide and not the same record as SLU-PP-332. Oral activity was observed in mice, NOT validated for human dosing.
- Draft PR #124 code f75abc72 replaces the provisional static SLU-PP-519 catalogue record with single SLU-PP-915 research record (aliases SLU-915, SLU915), without changing localStorage, existing custom-user entries, PEPTIDES tracking settings, inventory, routes or calculations. No dose, frequency, preparation or protocol defaults. Static catalogue remains 104 total records if previous 104-entry baseline remained unchanged (count must be validated by CI).
- Test 836d147e updated tools/validate-library-expansion.mjs to require 915 and research source, reject superseded provisional 519 and ensure 332 distinct. Exact-head WebKit/full browser CI and matching LIVE/DEMO artifacts remain NOT VERIFIED; physical iPhone NOT TESTED; PR draft/unmerged, production unchanged. Existing cross-tab writer P0 remains unresolved.
- NEXT ONE ACTION: verify corrected WebKit catalogue assertions and source-matched artifact before any physical device acceptance; do not merge/deploy without explicit approval.

## 2026-10-31 — User-confirmed SLU-PP-519 exact designation; identity remains unverified
- User unequivocally confirmed spelling SLU-PP-519, not SLU-PP-915. Public exact-string research searches did not verify independent chemical structure, registry or peer-reviewed compound-specific research. Do NOT silently map it to SLU-PP-915, SLU-PP-332, ERR agonist class, peptide category, or vendor product.
- Added one independent searchable **provisional** record in assets/js/03-nexus.js (b528c600): name SLU-PP-519, category Identity unverified, identityVerified false, researchSources empty, sourceStatus requiring proof. No mechanism, benefits, clinical claims, dose, route, vial/reconstitution or schedule defaults. State and saved data untouched. New proposed catalogue total: 104 entries (49 baseline + 54 prior additions + 1 provisional user designation).
- Strengthened tools/validate-library-expansion.mjs at 5768394a to verify 104 unique names and SLU-PP-519 nonconflation, missing identity verification, empty source references/defaults. Exact-head CI not yet verified; full-app LIVE ZIP and isolated FULL DEMO, actual iPhone acceptance NOT VERIFIED. Branch PR124 draft/unmerged/undeployed, inventory writer P0 remains unresolved.
- NEXT ONE ACTION: verify exact-head catalogue and iPhone-sized WebKit CI; inspect full-browser artifact before requesting user physical iPhone testing.

## 2026-10-31 — ATX-304 added; SLU-PP-519 identity not verified
- Verified main da585ab3458394ddf5e88e283b210933beeab810 and draft PR124; ATX-304 (formerly O304) not previously catalogued, added as one new investigational non-peptide small-molecule entry in assets/js/03-nexus.js at d30fb1bf with developer and primary-literature source links. No auto dose, route, preparation, frequency, assumptions about vial vs capsule, inventory conversion or tracking side effects. 49 baseline + 54 proposed additions = 103 library entries.
- Explicit aliases O304, O-304, ATX304 embedded as non-canonical metadata; these are not separate rows.
- User also requested 'SLU-PP-519'; exact designation NOT independently verified after targeted searches. Published research uses SLU-PP-332 and SLU-PP-915 (distinct agonists); do not silently conflate 519 with 915. Pending name confirmation or exact supplier label; existing user-created custom name remains possible. No 519 scientific claims entered.
- Sources ATX-304: https://www.cambrianbio.com/pipeline and https://pubmed.ncbi.nlm.nih.gov/29925691/ . SLU-PP-915 evidence e.g. https://pubmed.ncbi.nlm.nih.gov/41421047/ .
- Test update at 33c4d766: expect 103, assert ATX-304 and O304 alias, reject inclusion of unverified SLU-PP-519. Exact-head WebKit/full-browser results, downloadable full-app demo/LIVE ZIP and physical iPhone acceptance NOT VERIFIED. PR draft/unmerged; no production writes or deployment. Existing inventory writer P0 remains separately unresolved.
- NEXT ONE ACTION: verify corrected library test + targeted WebKit workflow at code head; then clarify SLU-PP-519 designation with the actual product label if needed.

## 2026-10-31 — Supplier-informed compound library expansion (DRAFT PR124)
- Main independently verified da585ab3458394ddf5e88e283b210933beeab810. On draft PR124 feature/dose-administration-method-20261029, added 53 curated catalogue records to assets/js/03-nexus.js; evaluated total catalogue 102 (49 baseline + 53 additions). Includes 14 bioregulators, SLU-PP-332 (non-peptide ERR agonist), investigational molecules, neuropeptides, hormone/biologic and modified peptide names. No existing LIBRARY entries overwritten and no production records/migrations touched.
- Source: user's Peptide_Supplier_Comparison_v7.xlsx (LISTS 248 product labels from multi-vendor price workbook, not proof of identity); Peptilogical homepage accessible but lacked readable catalogue content; independent research for SLU-PP-332, bioregulator sequences, P21/P021, N-Acetyl Epitalon, Brenipatide (Lilly pipeline) cited in docs/product/NEXUS_LIBRARY_EXPANSION_2026-10-31.md. 37 vendor-derived records have empty researchSources and marked sourceStatus pending independent compound-specific verification; do NOT call 53 research monographs fully verified.
- All new records have descriptive type/category and conservative evidence label and no dose, route, timing or reconstitution defaults. PEPTIDES tracker configuration unchanged; Stash, Today, plans, dose history and browser storage unchanged. No vendor SKU, blend, diluent, typo variants imported as canonical chemicals.
- Added tools/validate-library-expansion.mjs wired into .github/workflows/nexus-formulation-webkit.yml. First CI run #41253927043 FAILED because check expected 101 rather than verified 102 entries; test corrected at 880c271a. Earlier targeted Stash WebKit also FAILED on custom-add for SLU-PP-332, which is now curated; test changed to check known library match and fictional unknown-name custom add at 079c522d. Both are test-expectation changes; do not mark corrected exact-head CI Pass before it completes.
- Core changed commits include 68308465, 02e7fa2b, fec21c7c, 401c4518, 073bed1c, 880c271a, da1ca490, 079c522d. Source-level assertions and WebKit/full browser current-head runs PENDING. Physical iPhone acceptance, exact-head full-app LIVE ZIP, isolated complete DEMO and primary deployment unverified. No merge/deploy approved. Previously documented PR124 cross-tab writer P0 remains release blocker.
- NEXT ONE ACTION: verify exact-head WebKit catalogue + custom-picker test and full app browser QA; fix failures, inspect source-matched demo/live artifacts; request physical iPhone check after demo is verified.

## 2026-10-31 — Stash custom compound picker (draft only)
- User-requested non-destructive enhancement in PR #124: Vial kit combobox offers explicit Add custom compound action for unmatched search, inserts selected value into existing kit editor without changing the data model or saving on selection. Other forms combobox offers explicit Use custom compound option; saved formulation records remain independent.
- Vial picker options also read existing state.supplies and state.formulationStocks names to allow reuse of user-recorded compounds. Typing alone never creates a kit. Existing stock/history and DS2 tabs unchanged. Example SLU-PP-332 can be entered without modifying curated PEPTIDES/LIBRARY metadata.
- Implementation commits: 0b6f031b, d80e8111, db8a6a44 on feature/dose-administration-method-20261029. No merge or deployment approval. CI and physical iPhone acceptance for these exact changes NOT YET VERIFIED. Current live/isolated full-app artifacts for new head NOT VERIFIED.
- Next release-safety priority unchanged: address cross-tab inventory writer P0. Custom compound creation should additionally be checked across 320/390 WebKit, keyboard focus, duplicates, kit save/reopen, and Other forms; build release packages before any release claim.

## 2026-10-31 — Profile/Settings child polish limited to evidenced defects
- Keep accepted Profile/More parent and core Stash/Today/Calendar/Plans unchanged. Units detail controls use minimum 44px touch height. Backup preview wraps arbitrary user-selected filenames and action buttons at narrow widths, returns focus to Import Backup when Cancel or Close is used, and reports a recovery copy only when existing saved browser state was available. Keep explicit RESTORE typed confirmation and guarded writer unchanged. Code acddbe2d is PR124 draft only; no new merge/deploy approval.

## 2026-10-31 — UI content and action labels must fit 320px without inventory jargon
- On retire-kit sheet, user-facing title is Mark Kit Done; kit identity is secondary. Explain impact in ordinary language, `Remove all XX mg from your stash` and previous records remain saved, rather than ledger/attribution mechanics. Provide clearly different actions `Log Partial Outflow` versus `Remove All & Mark Done`; keep confirmed stock amount read-only. Preserve 44/48px touch targets, safe-area sheets, reason gating, direct standard/blend route and existing Web-Locked exact-vial audit. Observed long text wrapping at 320px is concrete visual QA evidence; recheck new source screens before acceptance. Scope to unaccepted sheet, not approved parent navigation.

## 2026-10-31 — UX must expose outcomes, not force users to understand the inventory ledger
- For Mark Kit Done, the verified stock amount is known and must be shown as a non-editable consequence, not require retyping an arbitrary figure. Show all-stock removal clearly; offer a separate direct Log Outflow action when only part is leaving. Do not offer Used Up when positive stock remains. Confirm action remains explicit with a 48px target; under the hood retain exact-source per-vial Web-Locked audit and no silent data changes. Preserve standard vs blend partial-outflow routing, and provide clear no-stock explanation. Standardize Settings child Back to consistent outline SVG without changing navigation ID, tap target, page layout, or data controls. These small UX fixes are draft-only, not physical-iPhone accepted, do not override approved DS2 main-screen design. The rest of the documented complaints remain open and must be worked through by user journey.

## 2026-10-31 — Exact whole-kit retirement cannot silently consume unrecorded stock
- Mark Kit Done is all-vial retirement, not partial Log Outflow. If entered mg does not exactly match measured remaining across physical vial IDs, refuse and direct user to Log Outflow first. No silent legacy migration. Every positive verified vial must have one attributed waste record under one exclusive Web-Locked transaction, with linked durable kitDoneHistory and existing event and dose history preserved. Used Up Completely requires actual zero remaining; otherwise choose a discard/other reason. Reject duplicate IDs, stale or prep-linked source, quota and missing lock. No merge/deploy/feature activation approved; DS2 and P-11/12/13 complaints remain separately tracked.

## 2026-10-31 — Historical Edit Outflow must preserve canonical vial and audit parity
- Editing physical outflow mg cannot be a history-only rewrite. For a correctly snapshotted partial-open event, compute the new post-outflow balance directly from original stockBefore minus corrected amount; update exact physical vial and original outflow event together in the exclusive Web-Locked transaction. Preserve event ID, outflow type, original stockBefore, original sourceVialSnapshot and existing dose/waste history; append previous/updated details to editHistory and a zero-mg linked audit entry without counting it as additional physical consumption. Whole-open and sealed-whole events must retain their original actual consumed mg; allow corrections of explanation/date/notes only without inferred inventory change. Repeated edits are attributable; event-specific Undo may still use revised stockAfter only if source metadata and intervening history permit. Legacy unverified events or conflicting later vial/dose/preparation edits fail closed and direct to explicit manual stock correction. Never silently rebalance or migrate user records. Both prepared gates remain OFF; no merge/deploy.

## 2026-10-31 — Physical Log Outflow exact source and reversible event
- Preserve existing waste/gifted/testing semantics and whole/partial modes. An ambiguous whole-vial choice must require an explicit physical vial ID, not choose the first sealed vial. Partial outflow requires an open vial and must not exceed stock. Sealed whole outflow transfers the selected sealed vial without touching open stock. Both stock debit and attributable historical event commit exclusively, with no mutation before durable readback. Undo targets the original event ID and exact vial, preserves original event marked reversed and appends a zero-mg linked inverse; refuse unsafe legacy events, altered vial status/metadata, later vial operations, dose allocations or preparation references. Keep prepared flags OFF; do not merge or deploy.

## 2026-10-30 — Manual correction requires durable reason and exact-source atomic adjustment
- Preserve Stash Adjust Remaining Amount as a correction, not a dose/outflow: a required typed explanation, exact selected vial ID, before/after state and signed mg delta accompany the existing `wasteLog` type=`adjustment` historical event. Both balance and event commit exclusively under cross-tab Web Lock and verified readback. Corrected mg must be 0 through the actual vial capacity (no silent over-cap clipping), in hundredths of mg. Keep the existing active/empty transition semantics except that a `transferred` source cannot be manually re-credited; it must use a source-transfer inverse to avoid physically double-counting material. Never mutate stored or in-memory state before durable commit; missing/blank reason or stale records must fail closed with the form open. No destructive migration, feature-gate change or merge/deploy permission.

## 2026-10-30 — Exclusive restock and fail-closed event-addressed undo
- Preserve Stash Add Vials feature and mixed-strength kit semantics. Newly added sealed vials receive immutable unique physical IDs in an all-or-nothing Web-Locked state transaction; no mutation before verified durable commit. Restock event records exact vial IDs, count, mg/vial, cost and kit-level before/after fields. Undo must be a separate exclusive event-ID-linked inverse, only if all added vials are still sealed, unchanged and unassociated with dose allocations, outflow, preparation plans or a later active restock. Restore prior kit-level vial strength and cost as well as count; never remove an already-used vial or pop an unrelated history entry. For legacy unmigrated stock, require reconciliation rather than running a synchronous repair from this modal. No silent schema migration, PR merge/deploy or prepared feature activation authorized.

## 2026-10-30 — Sealed source identity must be an explicit user choice
- Add to Open Vial must never silently select the first of several sealed physical vials. When from-sealed is checked, require a visible exact-vial selection and show its measured remaining mg; a missing selection fails before persistence. Pure planner still refuses source ID mismatch or partial sealed consumption. This is a targeted data-integrity correction, not approval of broader redesign or activation. No merge/deploy.

## 2026-10-30 — Exact-vial addition and non-destructive inverse on PR124
- The existing Add to Open Vial user flow remains; true inventory writes are now required to await the shared browser Web Lock, with a pure immutable planner, exact source-vial attribution, observed saved-state comparison, and verified readback before UI success. Undo reverses the original addition **by ID**, refuses altered target vial metadata/balance or later attached operations, restores the exact removed sealed vial record, and appends a zero-outflow compensating audit instead of deleting the last history event. Sealed-vial source consumption requires matching complete measured mg, never inferred partial vial destruction. Read-time migration/repair must not be invoked by this stock-changing form. Preserve old history and localStorage key; do not activate the remaining prepared-dose/transfer gates, merge, deploy or migrate stored user records.

## 2026-10-30 — Tested transfer ledger cannot be activated solely on passing isolated tests
- Full source-20417719 GitHub browser and writer safety workflows passed; this validates the coded pure transfer and prepared dose lifecycle and package parity, not real-time cross-tab atomicity against legacy synchronous writers. Keep NEXUS_PREPARATION_TRANSFER_CONTROLS_ENABLED and NEXUS_PREPARED_NASAL_ADMINISTRATION_ENABLED false until remaining writers migrate, inverse transfer and calibration validation accepted, and physical iPhone signed off. No merge/deploy authorization.

## 2026-10-30 — Strict no-inference physical-to-prepared ledger handoff
- Approved implementation scope now has an additive pure bridge to state.formulationStocks without treating a linkedPreparationPlans record as stock. For new nasal preparation, require explicit unique source kit/vial, vial.intendedUse=Nasal, open physical vial, positive verified existing mass, empty destination of same compound/method and measured final volume. Transfer credits mass only; no spray or delivery-factor calibration is inferred, no auto source classification, no dose history edits, no source-to-preparations double write. This implementation does not authorize enabling production transfer or prepared nasal dosing; both feature flags remain FALSE. Real exclusive transfer and undo still require all competing synchronous writers to be coordinated. No merge/deploy approval.

## 2026-10-30 — Shared exclusive prepared execution boundary, no activation permission
- Prepared nasal runtime (04-nexus.js, commit 2ebbd2c1) now calls the pure engine's executeExclusive, which requires writer.transaction and defaults disabled. The existing outer NEXUS_PREPARED_NASAL_ADMINISTRATION_ENABLED=false remains mandatory. Never claim the standalone planner tests solve legacy synchronous cross-tab races; real user stock writes remain gated off. User approval to implement does not authorize a destructive writer migration, production release, merge or deploy. In-memory state adopts a result only after verified readback.

## 2026-10-30 — Prepared-source live activation still gated after exclusive execution scaffold
- Code 8dbf9bfa implements exclusive planner execution with default-off enabled=false, accepting only supported dose/reverse under shared coordinator.transaction; initial state mutation and success UI are caller responsibilities only after verified durable result. This is a safe, narrow implementation of existing approved prepared-source work, NOT approval to enable live nasal stock deductions, to change existing sync writer API, or to merge/deploy. The flagged cross-tab sync/async race remains an explicit release blocker. Regression test 40f2d869, test lockout correction 48ca4187.

## 2026-10-30 — Staged exclusive writer migration begins with Stash formulation Add/Edit
- Preserve existing UI and in-memory DEMO, but real Stash formulation stock Add/Edit must await exclusive cross-tab writer.transaction, disable Save while pending, assign state only after verified storage readback, and retain form on failure. Existing synchronous saveState remains for protected legacy callers until safely migrated. Neither prepared nasal administration nor actual vial transfer may be enabled by this partial conversion; no merge/deploy approval inferred.

## 2026-10-30 — Failed dose saves must not look successful
- Preserve existing synchronous API for compatibility, but saveState now returns verified true or failure false, and critical routine Log Dose, combo and quick-dose handlers must check it before dismissal or showing success. If storage is stale/quota-failed, leave entry visible and warn for backup/reload. No silent untracked fallback or history changes. This mitigates false acknowledgement but does NOT provide Web Lock atomicity; existing prepared-source release gates stay disabled. No merge/deploy approval.

## 2026-10-30 — Shared writer release decision remains explicitly gated
- Branch PR124 may use guarded single gateway for ordinary synchronous saves and exclusive async transactions, but a passing pure suite or real two-tab lock test for async transactions does not prove ordinary synchronous writes share that Web Lock. The unresolvable synchronous locking gap must be addressed through a reviewed asynchronous caller migration or a browser-safe coordinated alternative, with protected history/rollback and iPhone tests before either stock transfer flag can be enabled. Keep user-approved backed/untracked setup, existing localStorage key and prepared-vs-planned separation. No release, merge, destructive migration or deployment approval inferred.

## 2026-10-30 — PR124 shared writer contract, explicit remaining concurrency limitation
- Existing synchronous user-facing saveState and history flows may not silently become asynchronous without full API/caller audit. Implement one shared guarded gateway now: synchronous legacy saves and explicit backup replacement/erase use strict last-observed raw snapshot + readback; async prepared transactions require navigator.locks exclusive and cannot commit until fresh state validation. A standalone user-approved merge/deploy is not inferred. This is **not** proof of true cross-tab atomicity for synchronous calls; keep prepared nasal and measured transfers disabled. No storage migration, blind restore rollback or retroactive history edits. Production key remains peptide-tracker-html-v1.

## 2026-10-30 — Reversal of edited prepared dose must fail closed
- An administration's inverse stock operation may not discard newly added notes, symptoms, reactions or later changes to its dose record. Planner now stores a snapshot on creation and rejects reversal after any record change (7905e9e5, test 3a33dd7f). User must intentionally reconcile records through a future coordinated editor. This does not enable live prepared nasal deductions or authorize migration, merger or deployment.

## 2026-10-30 — Approved implementation scope versus safety-gated live preparedness
- User requested completion of prepared-source transaction path. Implementing pure stock/record transactional planner, guarded one-write persistence and inverse operation on draft PR124 is allowed, while enabling it in real logging is explicitly deferred until legacy saveState and all state writers share cross-tab atomic coordination. Real prepared nasal deductions remain gated false; no migration or retroactive history overwrite. Source-specific validated mgPerSpray plus mlPerSpray must both exist, and preparation plans never count as prepared stock. The corrected full browser CI 41084097074 passes prior fixture fix. No merge/deployment authorized.

## 2026-10-30 — CI fixture correction is not a change to route/source eligibility
- Stash touch-target audit fixture explicitly labels its test-only GHK-Cu open vial SubQ (commit 5bd5a204). The app must continue to hide multi-vial selection for incompatible/unconfirmed stock. Prior approved no-guess route/source and planned-not-prepared rules remain unchanged; no merge/deploy approval.

## 2026-10-30 — PR124 narrow prepared-dose UX correction; no new product decision
- Existing approved routine Log Dose means that when a unique valid prepared source is auto-selected it must show the associated saved amount without requiring a second tap. Source db756749 changes display initialization only, preserving draft/edit and all save-time validation. This is not approval to use a plan as stock, to activate nasal stock debits, to alter historical records, or to merge/deploy.

## 2026-10-30 — PR124 implementation safeguard: pure prepared-source gate, no new approval inferred
- Following existing approved backed/untracked and route/source rules, implemented only a read-only prepared-source eligibility inspector and guarded nasal spray mathematical planner (1d176390, tests 4700362e, CI bdf26759). This does NOT approve, enable or release nasal stock deduction, prepared transfer, concurrent writer migration, new schema, historical rewrite, merge or deployment. Plans remain planned-no-transfer, and absence of bottle-specific verified spray mass plus delivery volume fails closed. Existing user product choices and P0 iPhone mismatch blocker remain in force.

## 2026-10-30 — APPROVED: choose inventory-backed or untracked logging at use setup
- User explicitly approves both inventory-backed and clearly labelled untracked administration logging. Choice is made during initial compound/use configuration and remembered, not requested on every dose. Inventory-backed requires a verified compatible exact source before stock debit; untracked creates an administration record with an explicit untracked source status, no vial attribution or inventory deduction. Switching modes is an explicit setup change, not a retroactive rewrite; prior dose histories retain their original tracking mode. No silent fallback from backed to untracked if stock is missing, no invented quantities, no preparation-plan-as-prepared-stock. This is an approved product decision, not authorization to merge/deploy or migrate existing saved records. Implementation and detailed QA pending.

## 2026-10-30 — APPROVED: setup-level inventory-backed OR untracked dose logging
- User explicitly approved both inventory-backed and explicitly untracked logging, chosen during each use configuration's first-time setup, NOT asked on every dose. Remember the mode per use configuration; allow an intentional later change through setup, without retroactive historical record edits. Inventory-backed requires an actual verified compatible physical or prepared source and preserves exact kit/vial/preparation IDs, safe amounts, shortage checks and source ledger; a preparation plan alone is never eligible prepared stock. Untracked entries can record amount, selected mg/mcg or eligible IU, method, date, notes and other ordinary history but MUST record explicit untracked provenance, with ZERO stock deductions, transfers, stock-source attribution or fabricated prepared inventory. Visibly mark logs as untracked where provenance matters. No silent fallback from inventory-backed to untracked when a source is unavailable; provide a specific setup action with explicit confirmation. Do not infer untracked historical dose status or alter past records. Changing mode affects future logging only unless user explicitly edits an individual existing record through supported validation.
- This approves the PRODUCT CHOICE, not a storage migration, code implementation, merging or deployment. Related P-11/P-12/P-13 UX and iPhone P0 source-mismatch blocker remain active.

## 2026-10-30 — Use setup and unit-choice design direction (not final implementation approval)
- User reaffirmed top-level administration modes Injectable (SubQ/IM grouped at first level), Nasal, Topical, Oral and Other, with a more seamless one-time setup experience designed for general users. Keep exact route details for records where needed. User explicitly requires a changeable dose measurement within logging: mg, mcg, IU where valid, plus context-appropriate delivery measurements; avoid confusing biological IU with syringe graduations. Mass conversions must preserve quantity; IU conversion requires validated per-product equivalence. Small compact Stash cards remain a protected explicit UI priority. See P-11/P-12/P-13 in docs/product/NEXUS_MASTER_ROADMAP.md. These are product requirements/direction only, not approval of any data model, migration, merge, deployment or finished design. Preserve 2026-10-30 physical iPhone P0 mismatch blocker.

## 2026-10-30 — APPROVED targeted PR124 vial action hierarchy
- User approved seamless Stash vial UI refinement: move Set method and Plan preparation into existing per-vial ellipsis; retain direct View plan only when a saved planned-no-transfer record exists; show an unobtrusive visible plan status and use understandable no-inventory-change language. Preserve prior DS2/Stash layouts, per-vial identity, plans, inventory and histories. Implementation 04-nexus.js 089d9e0, 10-nexus.js 8cedd29, CSS 8a28433. No stock mutation logic changed. Draft PR124, not approved for merge/deploy. QA and real iPhone pending.

## 2026-10-29 — PERMANENT Nexus testing standard APPROVED
- User explicitly requests a permanent detailed testing standard for all future Nexus work. Canonical docs/qa/NEXUS_TESTING_STANDARD.md committed at aa450dc8, alongside existing docs/qa/IPHONE_MANUAL_TEST_PLAYBOOK.md. Every checklist must include fictional fixture setup, precise navigation, numbered steps, input values, expected UI and data outcomes, failure/block definitions, reset directions, evidence and four status options, with Copy Results when supported. Physical iPhone/VoiceOver acceptance distinct from CI/browser tests; release evidence and source hashes required; preserve exact-vial method/source attribution and planned-not-prepared distinction. No weakening to generic checkboxes without documented approval.

## 2026-10-29 — PR124 preparation language: plan is not a transfer (user feedback and targeted UX fix)
- User observed Create preparation misleadingly saves only a linked plan, supplies no next action and repeats the same CTA. Approved principles prohibit silent transfers/stock changes. Use explicit 'Plan preparation' and after plan exists 'View preparation plan' with saved-plan status; allow editing existing plan without duplicating it; state clearly that no vial mg transfer or nasal stock was created. Actual measured source-to-preparation inventory transfer remains a separate unapproved/safety-gated implementation. Keep 'Set method' legacy vial setup distinct from 'Plan preparation' and do not call a plan complete. Code JS 864d202 CSS 2eb292d; no production deployment. User acceptance pending.

## 2026-10-29 — Stash-first legacy vial method setup completed in draft PR124 (QA pending)
- Verified existing exact-vial Stash method-confirmation sheet in assets/js/10-nexus.js: open vial only, positive balance, no existing confirmed route; method explicitly selected; exact kit/vial re-read before save; only vial.intendedUse changes; no inventory deduction or historical dose changes. New 9efe73da adds discoverable per-kit Stash setup prompt for unresolved open vials and guided navigation to Vials tab and exact Set method control. New 51724abb styles callout with 44px targets and 320px stacking. Log Dose legacy explicit fallback preserved and no implicit route inference. 3d5bacc updates a stale test selector for dose-first source section; preceding full CI 40989505829 FAILED due test label mismatch (other suites passed). New four CI workflows for 3d5bacc running at last observation. No matching new-head artifact verified, physical iPhone NOT TESTED, no merge/deploy. ONE NEXT ACTION: finish four CI, fix any failures, download and hash-check full-app isolated DEMO and LIVE ZIP from matching release artifact; guide physical iPhone acceptance.

## 2026-10-29 — APPROVED: dose-first contextual source UX
- User explicitly approved removing Inventory source as a permanent Log Dose section, auto-selecting only a single VERIFIED route-compatible open vial, exposing exact-vial selection only for ambiguous sources, and moving routine vial setup to Stash. The saved source ledger, route validation, draft, multi-vial allocation and existing PRN semantics must remain intact. Legacy missing-method fallback in Log Dose is still required until a fully verified Stash-first migration; do not guess a method. Separate Review & confirm screen remains approved. Implementation 4f5137c + 6d9f0ef moves conditional source section below dose essentials and changes its language; this is an incremental implementation, NOT proof that all Stash setup work has moved. No merge/deploy.

## 2026-10-29 — APPROVED: inventory as background, exception-only source UI (CODED, QA PENDING)
- User explicitly approved removing permanent Inventory source section, auto-selecting only ONE verified compatible open physical vial, subtle stock status, exact-vial chooser only for multiple compatible open vials or prepared/legacy exception, and moving ordinary preparation/method setup into Stash (existing Stash Create Preparation and vial details retained). Targeted app commit 155dcf97 changes normal Log Dose source section to exception-only, simplifies stock status and human-visible vial labels; CSS commit 8958076 adds restrained stock styling. Existing physical vial eligibility, source IDs, ledger, shortages, legacy method confirmation fallback, two-stage review/Back, PRN and calculations unchanged. No Stash navigation move or storage migration; one-time legacy fallback still available in Log Dose for existing records, routine vial setup stays in Stash. Exact-head CI and complete matching LIVE/DEMO NOT YET VERIFIED; iPhone acceptance NOT TESTED for these changes. Main baseline da585ab3, PR124 draft/unmerged/undeployed. ONE NEXT ACTION: verify latest four CI checks and resolve failures; then download/verify matching isolated full-app DEMO and LIVE ZIP before guided physical iPhone review.

## 2026-10-29 — UX critique: source bookkeeping should not dominate Log Dose (DESIGN PROPOSAL)
- User explicitly challenges whether Nexus should display an Inventory source panel and requests an expert iPhone-native workflow critique, not another passing checklist. Core product intent is fast dose capture; accurate exact-vial ledger remains a protected invariant, not necessarily a visible form. Proposed visual hierarchy: essential compound/dose/date prominent, contextual stock-available readout when exactly one VERIFIED compatible open vial exists, show exact-vial chooser only when multiple viable sources exist, one-time legacy method confirmation preferably handled in Stash with safe fallback, optional protocol/site/notes, short Review dose second stage (already approved), no raw IDs on normal review. Keep original source/PRN calculations and audit history; no silent source guessing or migration. The particular new design is a preview/recommendation, NOT approved for implementation yet. No app code change or deployment. NEXT: secure user's visual design approval before rewriting form hierarchy.

## 2026-10-29 — APPROVED two-stage iPhone Log Dose redesign IN DEVELOPMENT
- User explicitly APPROVED replacing inline Review entry with a premium two-stage SAME-modal Enter dose → Review & confirm flow, matching DS2 typography, without displaying raw database kit/vial IDs on normal review. The request is to make the overall design substantially more native-iPhone quality, not just reproduce the old wizard; one unified entry workflow, never Quick/Guided. Code commits b53979b (two-stage entry/review, Back preserves mounted form state, original authoritative #save handler retained), 8bd1f56 CSS (review typography/card, footer, 320px), a8e8f47 / bb12084 regression changes. This is CODED but new CI/test artifact/physical iPhone acceptance NOT VERIFIED. Source picks exact physical vial when multiple eligible, method confirmation and asNeeded semantics preserved; no source/ledger migration. No merge or deployment.
- ONE NEXT ACTION: inspect new CI and repair failures, then package exact-head isolated full-app DEMO and root LIVE ZIP; verify at 320/390 light/dark and physically on iPhone with guided test cases including back-preserves-draft, insufficient source, saved-vial attribution and cancel.


## 2026-10-29 — PR124 user feedback: review stage and identifier usefulness (decision pending)
- User physically tested revised 1159aa3 isolated DEMO and reports all four scenarios PASS, while requesting second-page Review entry, consistent title typography and justification/removal of technical kit/vial IDs from ordinary review. Proposed UX: one Log Dose entry surface followed by one Review & confirm stage within same modal; NOT a Quick/Guided toggle or extra source wizard, Back must retain form and source selection. Ordinary review shows compound, date, amount, administration method, human-readable source and stock impact; internal IDs stay in audit/history details, never removed from stored allocations. This modifies previously approved strictly single-screen presentation and needs user confirmation on preview before coding. No merge/deploy approval.

## 2026-10-29 — PR124 physical iPhone UX feedback (proposals, pending refinement)
- User's accepted intent remains SINGLE Log Dose form (no Quick/Guided); avoid making normal dose entry answer 'which vial' routinely. Multi-vial compatible OPEN sources are possible edge cases (overlapping physical vials), not the default; never silently guess among them. Existing method check on legacy unlabeled vial protects data, but the technical 'Open vial needs method confirmation' panel is rejected as poor UX; propose contextual one-time method identification in Stash or source detail, preserving explicit consent and existing balances. Nested 'Review details before saving' + 'Source identifiers' look inconsistent; propose one coherent Review entry accordion, IDs accessible secondarily. User previously rejected visible 'As needed (PRN) · No protocol follow-up' checkbox; preserve PRN semantics/history while designing an unobtrusive protocol-context alternative. THESE ARE FEEDBACK/PROPOSALS, not approval to migrate/remove data or merge/deploy.

## 2026-10-29 — APPROVED permanent standard: guided manual iPhone QA
- User requests that EVERY manual test/checklist explain how to reach and create its scenario: starting point/fixture, precise taps and entries, expected result, Pass/Fail/Blocked conditions, reset method, and result copying. Persisted canonical playbook `docs/qa/IPHONE_MANUAL_TEST_PLAYBOOK.md`; use it for all later feature/release iPhone test instructions. Do not assume test fixtures exist or treat Not Tested as Pass. No UI/data changes or merge/deploy approval.

## 2026-10-29 — APPROVED: simplified Log Dose, progressive source disclosure
- User explicitly approved single-screen simplified Log Dose interaction, automatic exact physical source selection only when ONE verified compatible open vial exists, expandable inventory details, and contextual source choice for multiple vials, prepared doses or genuine shortage. The dose must never auto-choose between two compatible physical vials; never silently infer route of unlabeled stock, redraw an already-confirmed source or mutate existing history to simplify UX. Current application implementation 53e2ddeb is incremental: hides source section in one-source case and clears stale provisional allocation; the existing Quick/Guided two-step shell is still present, so do not claim complete approved design shipped. Separate PRN protocol-association refinement and compact Stash design await their own review, no merge/deploy approval.

## 2026-10-29 — Safe legacy vial recovery and source integrity (targeted bug fix)
- Never silently infer legacy unlabeled vial administration method or overwrite vial balances to bypass shortage warnings. When a genuinely open vial has remaining stock but no route metadata, show the balance, explicitly ask the user to confirm that physical vial's intended administration method, and persist only this per-vial label when confirmed. Preserve dose draft/allocations and route-specific incompatible-source blocks. No destructive migrations. The separate checkbox 'As needed (PRN) · No protocol follow-up' is disliked; its alternative interaction requires design review after this critical inventory blocker, not assumed approval for removal.

## 2026-10-29 — Approved priority: in-app schedule reminders before push
- User wants in-app Nexus protocol alerts first: phase 1 starts today, each phase starts/approaches, 7 days remaining, 1 day remaining, zero days / schedule ended and completion review. Existing 3-day phase alerts retained. iPhone background push notifications are a distinct future feature, NOT included in PR124. Do not automatically mark a protocol Completed just because its scheduled phase timeline elapsed; respect manual status choice, saved history, pauses and PRN handling. User still needs to test existing PR124 dose source, as-needed/PRN, and ended-protocol after-dose prompt in isolated demo. Compact Stash design not approved.

## 2026-10-29 — Final-phase/protocol-end reminder direction (proposed, NOT CODED)
- User observed RETA protocol at zero days but displayed as In progress and missed the end; requested notifications before phase/protocol ending and once ended. Existing phase-transition in-app alerts apply to non-final transitions only. Proposed default: 3 days before, 1 day before, on final scheduled end date, and a persistent non-nagging ended-status review until acknowledged. Distinguish schedule elapsed from user-marked Completed; never automatically complete, extend, restart or edit protocols, doses or inventory. Real background push while app closed is not supported by current web app; any future push implementation requires separate design/privacy/platform review. PR remains draft; this specific extension not yet implemented or tested.

## 2026-10-29 — PRN exemption and post-protocol follow-up
- Implement a contextual **after-save** prompt when same compound is dosed after completion or elapsed final protocol phase. Offer Update existing, Start new, Not now. No dose discard, protocol auto-reactivation, history rewrite or speculative treatment advice. Explicit PRN flag on dose excludes prompt; no protocol requirement for as-needed doses. Acknowledgement per protocol+compound prevents repeated interruption. Use original dose logs and protocol identities; original phase schedule is pause-aware. Current action is an in-app prompt, not push notification. Full CI/real iPhone still pending.
- Compact Stash card redesign NOT approved/implemented; retain DS2 accepted cards until explicit visual approval.

## 2026-10-29 — Restored October 26 post-protocol dosing request + compact Stash direction
- User reiterated prior October 26 request: when a compound dose is logged after its protocol has finished or scheduled phase sequence has elapsed, save the actual dose and display contextual in-app notification acknowledging continued use, offering **Update existing protocol**, **Start new protocol**, **Not now**. Never reopen/extend a protocol or rewrite doses automatically. Distinguish elapsed schedule from manually completed protocol. Prevent repetitive nags with scoped acknowledgement/snooze.
- **As-needed / PRN exception**: compound doses intentionally logged without a protocol must not trigger pressure to create one. A protocol is optional for standalone doses. Need explicit source-of-intent model (not assume every protocol-free dose is PRN); design/logging choice to be specified before implementation.
- Also user requests substantially more compact Stash cards at iPhone widths: compact header, remaining inventory/progress, one status and next action; hide cost, concentration, vial details and history in existing detail view. Preserve accepted DS2 hierarchy, 44px controls and both vial-kit and purchased-product inventory. Design approval required before broad redesign.
- SOURCE STATUS: prior October 26 decision located in personal conversation context; current PR124 Log Dose has independent dose records but no verified post-completion follow-up notification. Requirements recorded, NOT CODED/TESTED. PR remains draft/unmerged, no production deploy. NEXT: design and verify post-protocol vs PRN trigger semantics with user-facing preview, then implement on authorized branch with regression.

## 2026-10-29 — Preparation plan status clarification
- Approved distinct workflows remain: purchased product via Add Kit vs existing vial via in-kit Create Preparation. PR124's first linked plan is explicitly `planned-no-transfer`: no physical transfer, volume, mg conversion or administered nasal stock recorded. This intermediate plan does NOT replace a future validated source-debit/bottle-credit workflow; do not show as prepared dose or available bottle. Preserve all old inventory and dose records; no merge/deploy approval.

# Nexus — Approved Decisions

> Durable UX, product and engineering decisions. Distinguish implemented, approved, proposed and superseded; never treat new suggestions as approvals. Add date, rationale and source PR when available.

| Decision | Status | Rationale / protected behaviour |
|---|---|---|
| GitHub main and verified commits are the source of truth | Approved | Never reconstruct production from old generated HTML, snapshots or chat summaries. |
| Premium iPhone-first application, consistent components, accessible targets and light/dark themes | Approved | Test 320px/390px, safe areas, keyboard, sticky actions and contrast. |
| Unified outline disclosure/chevron geometry, alignment, stroke and state | Approved active priority | Finish beyond PR #16; inspect all pages before calling complete. |
| Replace arbitrary emoji-based general-purpose icons with consistent outline icons | Approved direction, not fully implemented | Keep underlying records and mood meanings intact. |
| Calendar defaults to current local month and Month tab | Implemented (#7) | Do not persist an older month as default on fresh opening. |
| Calendar day cells display real saved numerical weight | Implemented (#8) | Do not replace weight with a dot or invent missing data. |
| Today shows Check-In complete/pending near top with direct Edit | Implemented (#12) | Status derives from persisted same-date record. |
| Supplements search, internal scroll, browse without typing and multi-select in both workflows | Implemented (#13) | Preserve 50+ item usability, dated log selections and history. |
| Selected Today count and collapsible supplement list | Implemented (#14) | Keep visual hierarchy; avoid giant chip clouds. |
| Symptoms search/browse with general and compound groups and intensity 1–3 | Implemented (#15) | Preserve custom terms and symptom associations. |
| Log Dose reliable draft, source selection, bottom sheets and vial deductions | Required existing behaviour | Protect multi-vial and insufficient-stock logic, sticky Confirm. |
| Show major redesign as interactive preview before approval | Approved workflow | Already-approved targeted improvements may proceed without repeated approval. |
| Six app release deliverables: in-chat demo, isolated whole-app DEMO HTML, complete LIVE ZIP, GitHub deployment verification, release notes, interactive QA checklist | Approved process | Never mislabel feature-only prototype as full-app DEMO. Mark missing artifacts INCOMPLETE. |
| Four GitHub living continuity documents | New documentation workflow | Keep project state, decisions, release history and regression in same PR as substantive app code; Project uploads may be stale copies. |

## Decision entry template
- Date / proposed by:
- Topic / affected screens:
- Approval state: proposed / approved / implemented / superseded
- Decision:
- Reasoning and alternatives:
- Previously completed behaviours to protect:
- What (if anything) this supersedes:
- Commit / PR / screenshots:

## 2026-10-23 — v0.9.1 source-aligned build
- **Status:** Application disclosure implementation merged in PR #18; packaging verification branch still unmerged.
- **Decision:** Full DEMO must compile in-line HTML/CSS/all 12 JS modules from the same release checkout as the LIVE root-index ZIP. Fictional data is inserted immediately before the initial render and storage is replaced in memory, failing closed if isolation cannot be installed. No demo network writes.
- **Rationale:** Earlier reconstructed demos omitted supplement DOM IDs and were inconsistent with LIVE. Preserve all real storage and existing logging workflows.

## Grouped symptom picker — approved 2026-10-23
- Status: APPROVED and CODED on release/grouped-symptom-picker-20261023, pending CI/deployment.
- Keep one compact search/browse combobox containing headings for active-compound symptoms, general categories, recent and custom symptoms. Filter across categories; selected symptoms and 1–3 intensities remain visible below. Category placement is discovery, not proof of causality. No destructive record migration.

## 2026-10-23 — Symptom category presentation
- **Status:** approved implementation in PR #21, awaiting final CI/deployment evidence.
- Keep original symptom catalog labels/record names and existing intensity 1–3 data. Surface Cycle / Hormonal as **PMS & Cycle** in the grouped combobox for clarity; show a dynamic **Retatrutide-specific** category for active Retatrutide (likewise for other supported compounds).
- Preserve searchable browsing, section expand/collapse, custom symptoms, shared picker reuse and multiple selection without data migration. Search matches across categories; historical name associations remain unchanged.

- **Grouped dropdown interaction:** default collapsed category headers to avoid forcing a lengthy scroll past multiple compound/general symptom rows; tapping a header reveals choices, and typing searches across *all* groups regardless of collapse. Keep recent and compound-specific groups in the catalog.

## 2026-10-23 — Grouped combobox shipped to main
- **Implementation merged:** PR #21 at `dea438e`; approved grouped Symptoms disclosure, categories collapsed when browsing, search reveals all matching sections, multi-select unchanged, intensity 1–3 unchanged. Label `PMS & Cycle` is presentation-only alias for existing `Cycle / Hormonal`; retained underlying category vocabulary and saved names.
- **DEMO-only safety:** never expose an Exit Demo button that could leave isolated fictional state; keep banner from obscuring modal actions.

## 2026-10-23 — v0.9.3 scoped readability treatment
- Status: APPROVED targeted contrast follow-up; CODED in `release/v0.9.3-contrast-legibility`, not yet verified/merged/deployed.
- Preserve neon/bright accent backgrounds but use dark text on pale lavender buttons, never white for important 12–14px action labels. Keep Check-In mood colors, selected symptoms, doses, supplement history and shared disclosure styling.
- Do not globally invert `.btn-primary`: some neutral buttons explicitly use theme text/surface colours. Improve only known failing foreground-on-solid-accent combinations and light muted helper labels; strengthen focus indicators without restructuring cards.

## 2026-10-23 — v0.9.3 contrast update merged
- PR #23 merged `f2fef99de4ea8c7cf28b9ed677054ca712bb77b4`: selective accessible foreground for pale purple CTAs, helper label contrast in light mode, focus-visible indicators through actual keyboard navigation. No universal dark-ink override on neutral theme-background buttons. Application features and records unchanged.
- Full WCAG-AA signoff and physical iPhone acceptance remain separate requirements; browser PASS on targeted elements does not certify entire app.

## v0.9.4-beta — mood accessibility and protected check-in lifecycle
- Status: targeted continuation coded on branch `release/v0.9.4-checkin-a11y-regression`; pending QA/merge/deployment.
- Preserve mood integer values 1–5 and accent borders/emoji. Mood option labels require min 11px themed high-contrast ink and 52px target height. Selected control uses `aria-pressed`, updated for each change, without changing data format.
- Use isolated fictional fixtures to verify create/Edit/no duplicate per date, notes/intensity/compound associations and date-specific supplements. No real user data migration or import.

## v0.9.4-beta — implemented/merged follow-up
- PR #25, GitHub merge `cab5cd8479fbfb537151c2db070a322ca7d01587`: mood UI accessibility only, with 11px labels, >=52px target heights, selected-state ARIA semantics; no schema/data changes.
- Synthetic browser tests protect Check-In single record per date, edited mood/notes, intensity, compound links and supplement history. Browser PASS is separate from actual user iPhone testing.

## v0.9.5-beta — search results show each symptom once
- Status: targeted implementation coded in release/v0.9.5-unique-symptom-search; tests and merge pending. No major redesign.
- Preserve original named browse groups and their existing membership for users discovering symptoms by group. When a query is present only, the same symptom name appears once; priority general category, then active compound, custom, recent and other. Example: Digestive owns Constipation, even if Retatrutide-specific or Recently logged also contains it. This is UI grouping only, not a causal medical classification or change to saved records. Category expand/collapse, multi-select, custom terms and intensity remain intact.

## v0.9.5 — deduplicated query results shipped (2026-10-23)
- PR #27 merged at `4addc72b8fdbb9906170d116af3f4a8183687e11`. When a query is present, a symptom appears once under preferred general category, then compound, custom, recent or other. Empty-query browsing retains all categories and their membership; selected symptoms/intensity and saved historical associations unchanged.
- This is a user-interface discovery improvement, not an assertion of medical causality, not a catalog migration, and not a replacement for active-compound categories.

## 2026-10-23 — Protocol card/new protocol picker design proposal
- **Approval state: PROPOSED, NOT YET APPROVED for production merge.** User requested premium iPhone UX simplification of Retatrutide expanded cards, dense advisory panels, contextual ellipsis actions, emoji search icon in New Protocol Step 3, and inconsistent overflow menu glyphs.
- Preview candidate retains collapsible card, status/time-to-next and Log Dose primary control; groups nonurgent interpretive insights in disclosure, keeps injection-site safety warning visible, organizes secondary history/calendar/schedule/colour/pause/remove actions under ellipsis and uses outline icons. Routes, records, dose calendar, settings and archive commands still use preexisting event handlers.
- Addresses genuine 1/6 vs Step 3 header bug in New Protocol with live progress update; search field becomes proper outline SVG with separate placeholder text. Safety wording from source is not clinically validated; flag for later medical audit rather than inventing personalised dosing advice.
- No data migrations or storage writes from design proposal; no prior behaviour intentionally removed. Final visual approval after interactive review required before merge.

## v0.9.6 preview delivery — open-in-browser ZIP option (2026-10-23)
- **Decision status: IMPLEMENTED on unmerged proposal branch, verification pending.** A ChatGPT attachment viewer may treat a self-contained HTML app as static preview and not execute scripts. Do not replace the complete app with a feature-only mockup. Ship full-app isolated HTML as-is AND an archive with byte-identical `index.html` and plain-text instructions; keep LIVE ZIP separate.
- This does not constitute user approval for the revised compound-card, Insights, or bottom-sheet design; PR #31 still held for approval. No data migration/import/sync and no new production release.

## v0.9.6 compound action sheet — approved design, content review separate
- The user approved a true iPhone-style bottom sheet in place of inline expansion, plus separate audit of timing/escalation claims. Implementation reuses the exact same six contextual buttons and event handlers, temporarily moves `.morebox` to body, blocks underlying interaction, restores DOM and scroll/focus on close. Header, handle, scrim and safe area should avoid pushing card below viewport. Close by x, scrim, Escape or swipe handle. Do not hide urgent injection warnings inside collapsed insights.
- Approval is for visual action-sheet treatment, not medical treatment recommendations. Keep all timing/escalation text unchanged until separate clinical-content review; preserve syringe-unit/reconstitution calculators and no migrations. Findings and proposed safer copy recorded in `docs/ios/MEDICAL_CONTENT_AUDIT.md` for App Store risk review. Apple's dosage calculator rule is a separate gate.

## v0.9.6 — approved bottom-sheet implementation merged (2026-10-23)
- User approved converting compound overflow ellipsis into a dedicated iPhone bottom sheet rather than inline expansion, while preserving collapse card and separate nonurgent Insights disclosure. Shipped PR #31 merge `ddd38eeb7b78cda3e3cc63c5f57a13ef665143e0`. Existing history/calendar/schedule/colour/pause/remove actions preserve original event handlers; safe-area, backdrop, focus lock and restoration, Escape/dismiss, swipe handle. Scope includes New Protocol emoji-to-SVG search and wizard count repair.
- Medical wording audit is separate, not a code rewrite: `docs/ios/MEDICAL_CONTENT_AUDIT.md` suggests neutral recorded-history language, flags potential unreliable PK inference and dose-escalation cues; no copy change approved until clinical review. Preserve syringe/reconstitution tools while assessing Apple §1.4.2; approval for UI does not imply medical/legal compliance.

## 2026-10-23 — QA-only deployment and vial-safety safeguards
- Production publication is considered VERIFIED only when live GitHub Pages HTML, 3 CSS and all 12 JS are byte-identical to the checked-out `main` app source; a PR merge, Pages URL or version title is inadequate alone. New GitHub Actions workflow records independent parity evidence on push; local smoke checks explicitly do not count as publication verification.
- Protect inventory integrity via fictional, isolated browser tests for core v2 per-vial consumption, source selection, insufficient inventory, undo, prepared-dose unused balance and unit conversion. These tests do not justify changing any saved user data, reconstitution model or dosage calculations. Keep dose calculators and App Store medical audit separately gated.

## 2026-10-23 — deployment proof through PR-observable evidence
- GitHub connector only returns pull-request-triggered Actions runs; introduce an actual public Pages 16-file source-hash check in PR CI with `continue-on-error` and JSON artifact, keeping Pages evidence separate from the local smoke test. This prevents claiming deployed when only a GitHub merge or offline self-test passed. Main-push parity workflow retained for future independent checks.

## v0.9.6 Pages publication verification outcome — 2026-10-23
- The Pages proof threshold was met: GitHub-hosted remote HTTPS 16-file full application byte parity, not simply an app title or Github PR merge. Run `40060285190`, artifact `12546599640`, `Nexus_PAGES_REMOTE_CHECK_PR.json` has `smoke_only:false`, `verified:true`, 16 matching files on first attempt. Because the QA/ops branches changed ONLY tests/workflows/docs, served app files match the previously merged v0.9.6 main application. Browser/device caches and actual iPhone UI acceptance remain distinct tests.

## iOS Measurements & Preparation — APPROVED visual direction (2026-10-24)
- **User APPROVED** the two-tool in-chat design concept (Concentration Calculator and Syringe Unit Converter within “Measurements & Preparation”), consistent with Nexus premium iPhone design. Both remain **required features**, not omitted for App Store convenience.
- **Design acceptance is NOT regulatory approval.** Apple guideline 1.4.2 may cover medication-linked concentration/syringe preparation arithmetic even with non-clinical product framing. Naming must reflect real functionality; independent medical and regulatory review remains mandatory.
- Use user-entered, clearly labelled inputs, generic dimensional measurements, accurate capacity warnings, no preselected administration regimen and no direct treatment recommendation in generic UI. A separate gate applies to medication-specific preparation instructions. Preserve the original WEB app, inventory, schedules and every localStorage record.
- **Implementation NOT YET APPROVED AS A WEB RELEASE:** first run synthetic numeric diagnostics and propose repairs for IU-to-mass, 30u/50u scale drift and negative inputs. Clinical review and Apple feasibility need separate evidence. Details in [IOS_APP_STORE_READINESS.md](./IOS_APP_STORE_READINESS.md).

### 2026-10-24 — preserve concurrently merged iOS diagnostics across v0.9.7
- Old PR #35 was based on obsolete `df5b1ab` and cannot merge without conflicts after #36/#37 iOS documentation/QA landed. Continue on a FRESH branch from `b382a978` and reapply only the proven Log Dose guard/test/version alignments, preserving `tools/audit-measurement-math.mjs` and measurement planning documentation verbatim except test-version reference.
- Calculator diagnostics currently show 40/80 failures; neither this unrelated Log Dose confirmation fix nor generic "wellness" wording resolves them. Keep user data untouched, retain both calculators as documented but block claims of medical or App Store clearance.

## v0.9.7 Log Dose guard shipped, iOS measurement audit explicitly separate (2026-10-24)
- PR #38 merged `2a27f155e3b174bbfaa5347e5f785e8a8fcddadc` with only safe Log Dose under-allocation/invalid amount validation, version 0.9.7 source-aligned packaging and full form automated tests. Retained PR #36/#37's iOS measurement diagnostics untouched (40 PASS / 40 FAIL). The guard does not imply medical calculation or App Store compliance. No record migration.

### 2026-10-24 — v0.9.7 remote Pages proof recorded
- Unlike smoke, remote Actions run `40062278673` returned `verified:true, smoke_only:false` for public exact-byte 16/16 application source parity. This is strong proof that merged v0.9.7 app files were served publicly at check time; does not test a physical iPhone's cache, content semantics, medical compliance or native app availability. Existing measurement-math 40 FAIL/80 remains separate gate.


### 2026-10-24 — approve scoped implementation work after Stash/Combo audit (IN PROGRESS, NOT A FULL REDESIGN APPROVAL)
- Following the proposed in-chat Stash/Add Kit/Combo audit, user said "let's continue". Implement the first discrete Combo Dose picker improvement without asserting approval for all visual designs. Search works at any library size, options remain in bounded scroll for 50+ tracked compounds, checked rows are at least 44px, and choosing compounds updates in place without discarding entered values. Favorite selection and deletion become separate targets. Keep prepared physical syringes distinct from reusable favorites; preserve existing real Log Dose/vial validations, date/site/notes, symptom selection and history. Add Kit/Stash hierarchy remains proposed until separately implemented and QA reviewed.

### 2026-10-24 — Combo picker scoped interaction now implemented (PR #42, not a wholesale Stash redesign)
- Evidence from source-specific [run 40067532927](https://github.com/Deidrajw/Peptide-Tracker/actions/runs/40067532927): search-first choice input always available regardless of compound count, bounded 224px browse list, in-place multi-select and amount updates avoid full sheet destruction; separate favorite select/delete; preserve prepared syringe path and underlying inventory/logging. Changes may merge only after final checks; no approval of unreviewed Stash/Add Kit designs or clinical dosage math. Physical iPhone/device sign-off and medical calculator remediation remain separate.

### 2026-10-24 — v0.9.8 searchable Combo Dose picker SHIPPED (PR #42)
- A persistent searchable bounded-height compound list with multi-select and 44px touch controls replaces page-height options at any library size. Choosing/unchoosing compounds updates amounts without rebuilding the modal; typed draft fields and modal position survive. Favorites have separate named Select and Delete controls. Same underlying compound dose logging, source allocation, prepared syringes and recorded history are retained. Verified production via 16/16 file Pages parity `40068084296`. No changes to the still-proposed Stash/Add Kit hierarchy in PR #41 and no deployment of calculator safety candidate PR #40.

### 2026-10-24 — Stash actions bottom-sheet direction APPROVED, implementation under PR #44
- User approved implementing contextual kit actions after visual interaction proposal. Keep the most common Open/Prepare actions on standard kit cards; put detailed actions in grouped sheet accessible from ellipsis; adapt it to stored/open/done and blend kit state. Route actions to existing verified handlers rather than reimplementing vial accounting, histories or deletion; retain add-to-open, outflow, restock, Edit/Intel, Done/Reopen and destructive confirmations. Blend-specific edit and log must never call standard single-vial workflows. Info hierarchy and disclosure changes are limited to current Stash action entry; broader card redesign and Add Kit combobox not yet implemented. Real iPhone/clinical sign-offs remain separate.

### 2026-10-24 — v0.9.9 Stash compound actions SHIPPED
- Approved and deployed contextual actions sheet grouped into Vial & Inventory, Kit & Records, and Danger Zone with outline SVG icons and minimum 44px controls. Standard kit uses existing handlers and guards; blend kit gets an ellipsis entry, has dedicated Edit and Blend Log paths, and must not expose unsupported standard vial restock/finish/prepare controls. All existing detailed vial/dose histories remain. No data migration, no recalculation and no redesign of entire Stash cards yet. PR #44 `704fdb16`; full 16-file Pages parity `40069938848`. Next Stash card overview density/design preview is independent.

### 2026-10-24 — actual Stash card redesign APPROVED (v0.9.10 PR #46)
- User explicitly confirmed that previously shipped v0.9.9 actions sheet did NOT fulfill card redesign and approved actual Stash card work. Across standard and blend cards, headline is remaining *owned kit inventory* (never substitute single open-vial mg), sealed reserve visibly distinguished from current active vial, show a progress bar only for real open vial with capacity taken from that vial. Avoid synthetic 100% for sealed kits. Retain collapsible full kit history, v0.9.9 actions sheet, all handlers/data/legacy backups. Current scope does not change quantity calculations or generic Add Kit picker. Medical calculator PR #40 remains independent.

### 2026-10-24 — actual Stash cards SHIPPED on v0.9.10-beta
- Corrected previous discrepancy between card design prototype and v0.9.9 actions-only release. Standard/blend card hierarchy now distinguishes canonical owned kit remaining from per-open-vial capacity and percentage. Sealed kits never display synthetic 100% progress, and both use accessible 44px Details & History disclosures with standardized outline chevrons. Retain all existing inventory/actions calculations, records and mobile workflows. Implemented in PR #46 merge `f13b79639b968bfafd5b38df64c7456381799721`, production exact 16-file Pages parity [40071479984](https://github.com/Deidrajw/Peptide-Tracker/actions/runs/40071479984). Physical iPhone review remains outstanding, separate from clinical calculator PR #40.

### 2026-10-24 — #48 disclosure chevron system, code in PR #49 (not released)
- Prefer exactly one active chevron per expansion affordance; generic native summary uses standardized CSS pseudo-chevron. Remove authored supplementary SVG/text arrows on Today Coming up/Daily tracking, Protocol Schedule & phases, Stash nested Details/Vial/Dose history; This Week custom button uses one CSS icon. Never alter event handlers or saved records in icon-only work. Plans visual hierarchy and Stash info architecture require separate UX review; Combo Dose blend eligibility requires distinct data selection regression. Version PR #49 v0.9.11-beta, pending tests and deployment. Physical iPhone signoff separate.

### 2026-10-24 — Chevron normalization v0.9.11 DEPLOYED
- Approved Issue #48 first fix: native Today/Protocol/Stash disclosures use a single shared CSS-owned open/closed chevron. Removed old manually authored duplicate SVG/text arrows; This Week's custom non-native button keeps one CSS arrow. No event-handler or data-math changes. PR #49 merged `1ef9337f61a45b012c0d6da21fc35b92e38939c8`, exact Pages 16-file parity 40107472550. Combo selection, Stash nested content reorganization and Plans card hierarchy remain separate work.

### 2026-10-24 — Combo blend-only availability, scoped PR #51 (unverified release)
- User's Deadpool/Cartalax example established ingredient-only names should not appear as independently available in Log Combo Dose simply because tracked. Eligible names include separate standard inventory, independent logged use or protocol, prepared syringe source, previously saved favourites and in-progress drafts to prevent silent loss. All blend kits keep their own blend dose logging; no historical migration/deletion. Display copy Favourites for Canadian English, but preserve existing stored keys. Keep 224px internally scrollable list contained by a visible labelled border, distinct from Dose Amounts. Today Needs attention native disclosure should use one shared chevron, remove manually authored right-arrow. Scope and QA for v0.9.12 beta PR #51.

### 2026-10-24 — v0.9.12 Combo Dose and Today arrow SHIPPED
- Ingredients only stored inside named blends are not independently offered in Combo Dose merely due to a tracked library entry. Separate standard inventory, independent history, protocol, prepared source, saved preset or selected draft remains eligible. No deletion or history rewrite. Label Favourites for Canadian display only; storage fields unchanged. Compound picker has bounded bordered scroll panel and affordance. Today Needs attention uses single CSS chevron without handwritten extra right arrow. Release PR #51 merge 1253b2c2; Pages source parity 40109401930 SUCCESS.

### 2026-10-24 — Stash expanded standard-kit progressive disclosure design (IMPLEMENTED ON BRANCH, not deployed)
- User-approved Issue #48 Stash density follow-up: expanded standard-kit card uses accessible Overview/Vials/History tabs rather than three simultaneously visible information stacks and nested chevrons. Always retain vial-level actions, dated dose history, forecast, notes, original Edit/Intel/Reconstitute/outflow edit+undo, and kit ellipsis. Removing duplicate Manage Kit link is not removal of underlying handler. No persistence changes or record/math changes; blend composition workflow preserved as-is. Tab-selection keyboard arrows/Home/End and 44px targets required.

### 2026-10-24 — v0.9.13 Stash expanded detail tabs SHIPPED
- A standard kit should show essential inventory in the collapsed card; expanded secondary content must be clearly separated into Overview, Vials and History so vial breakdown, dated dose ledger and outflow records don't become three nested disclosure chevrons. Preserve all original record data, full vial actions, Edit/Reconstitute/Intel, forecasts, notes and outflow Edit/Undo. The top kit ellipsis is canonical management; remove redundant bottom Manage Kit link. Tabs are view-only, 44px+ and support arrows/Home/End. Blend-specific card stays unchanged rather than pretending to use standard-vial accounting. PR #53 merged `895d6bfd`; GitHub Pages 16/16 exact files run 40111254674 SUCCESS.

### 2026-10-24 — Plans status/management/Intel hierarchy candidate (v0.9.14)
- Preserve one primary management ellipsis (44px), passive status badge, Intel as independently labelled secondary action below the Research header, and 44px goal details disclosure. No research/goal/shopping record, link or handler deletion. This is a scoped implementation following #48 and previously released v0.9.13 Stash. Physical device acceptance and deployment pending; broad redesign not implied.

### 2026-10-24 — Plans hierarchy shipped v0.9.14
- Passive status plus one 44px ellipsis in header, independent labelled Compound Intel action below in Research, and a single >=44px Goals detail disclosure. Preserve existing editor/delete actions and all linked plan records; do not duplicate Stash rework already delivered in v0.9.13. PR #55 merge `529f81ea`, public exact 16-file parity 40113805546. Real iPhone manual acceptance remains pending.

### 2026-10-24 — targeted Plans icon cleanup approved, v0.9.15 candidate
- User approved continuing narrowly from source-verified v0.9.14 and unresolved Issue #48. Normalize Research Intel right navigation arrow and manage ellipsis to inline outline SVG geometry, without reopening the approved Research/Goals/Shopping layout or changing Edit/Delete/Intel handlers. Keep 44px management targets; no storage mutations, Stash/Combo rewrites or calculator PR #40 changes. Approval for code iteration is not physical device signoff or authorization to bypass CI.

### 2026-10-24 — Cloudflare Pages added as potential host, migration NOT APPROVED
- User supplied https://nexuspeplog.pages.dev/ as a new Cloudflare site. Keep GitHub `Deidrajw/Peptide-Tracker` source-of-truth and existing GitHub Pages production during verification. Proposed future primary Cloudflare hosting is NOT an approved domain switch. Browser storage is origin-scoped: GitHub Pages data will not follow to Cloudflare. Prioritize verified full backup, schema compatibility, integrity validation and user confirmation before any migration/overwrites. Preserve demo isolation and calculator PR #40 separation.

### 2026-10-24 — Cloudflare primary hosting APPROVED, rollout gated
- User confirmed Cloudflare Pages `https://nexuspeplog.pages.dev/` is connected to GitHub and explicitly chose it as Nexus's **primary hosting destination**. Keep `Deidrajw/Peptide-Tracker` as canonical source and GitHub Pages as fallback until parity and safe record migration. Approval of host direction does NOT approve destructive localStorage migration, overwriting saved data, or claiming deployment parity without evidence. Validate Cloudflare source files, HTTPS, PWA cache, app version and backup/restore from previous origin before cutover. Existing PR #40 measurement calculator stays separate and unmerged.

### 2026-10-24 — Icon integration source verified
- Reuse user's exact approved images already uploaded to `main` rather than generate a substitute. iOS apple-touch-icon uses 180 PNG, browser/PWA-ready 192 and 512 PNG references; 1024 source kept for distribution. Full release source ZIP must contain icons, standalone DEMO embeds them. No record or calculator modification.

### 2026-10-24 — Approved disclosure hierarchy principle
- Chevron reserved for a genuine expand/collapse affordance only when needed; repeated stacked chevrons on Today are distracting. Keep one meaningful indicator for grouped alerts (Needs Attention) while secondary disclosures Coming up, Daily tracking and This week expose labeled View schedule/View tracking/View details controls. Maintain ability to open content, keyboard semantics, touch target and history. Prefer explicit action labels, not unlabeled glyphs; never hide essential status behind disclosure. Pilot first; do not automatically propagate CSS to all pages before review.

### 2026-10-24 — Disclosure icon audit decision
- User approved precise correction: Daily tracking's explicit View tracking label must NOT also show pseudo-element chevron. Use a scoped selector with enough specificity to beat global `!important` disclosure rules. Design audit policy: explicit action labels use text only, unlabeled accordions one chevron, navigation conventional link/right arrow, contextual management ellipsis. Preserve keyboard/VoiceOver/44px touch access and underlying detail state. Apply remaining app surfaces by targeted follow-up, never blanket-hide all arrows.

### 2026-10-24 — Consistent kit/blend Stash headers (approved)
- Standard compound kits and blends show status plus a 44px contextual ellipsis in the same top-right header position. No redundant ellipsis in ordinary kit action row. Opening/Preparing/Log Blend Dose and kit management retain original handlers. Compact sort label `Attention` with full option preserved in menu, chevron assigned reserved width.

### 2026-10-24 — Informational empty-state design principle (approved)
- Empty areas must not look accidentally broken. Always explain what is absent and why, distinguish never-created from filtered/no-match/temporarily-unavailable/all-done/error and, where an existing safe path exists, provide contextual next-step guidance. Never invent actionable controls, imply sealed stock is unavailable, or label a blend as reconstituted when it isn't. Preserve non-empty layouts, vial/dose/kit state and confirmation flows. Avoid extra nested borders and dense illustration; concise title + one sentence within existing section. First implementation: empty Kit actions VIAL & INVENTORY group.

### 2026-10-24 — Connected Goals approved product direction
- Goals are unified outcome-flexible progress hubs, **not** a duplicate logging system; support numeric, subjective, milestone and exploratory progress. Link to canonical Check-In/Journal/Protocol/Insights histories only via typed references with optional user control and visible provenance, never causal claims. Existing Goal/Protocol data preserved. Gentle optional in-app goal review prompt, not automatic blocking modal or promised native push; no auto-completion. Protocol user filters All/Not started/In progress/Paused/Completed group stored statuses without mutation. See `docs/design/CONNECTED_GOALS_SPEC.md` for UX, data/migration hazards and release phases. SPEC APPROVED DIRECTION; implementation NOT STARTED.

### 2026-10-24 — Protocol filter interaction (approved Release A part 1)
- Filter selection is UI-only (`state._protocolStatusFilter`) and must not change actual protocol status, schedules, dose records or goal links. Not started includes draft/planned/ready-active; In progress includes `in_progress`; Paused and Completed each exact, Archived exposed separately for retrieval. Keep original lifecycle groups, management, confirmation and expandable schedule. Empty match provides Show all action; users can always return to all records.

### 2026-10-24 — Stable optional personal Goal ↔ Protocol association
- Preserve `protocol.goalId` as predefined purpose/template ID. Add separately named `protocol.linkedGoalId` for saved `state.plans.goals[].id`. Resolve goal names at render time so renaming updates label. If goal deleted/missing, do not link by name or silently relink; show 'Linked goal unavailable · edit to relink'. Link selection on Protocol Builder Review is optional, including None. Linking does not imply compound effectiveness, change dose/history, or create a goal record. Release A2 candidate only.

### 2026-10-24 — Goal detail A3 minimal first implementation
- Show Overview / Connections / Activity as read-only sheets sourced from existing `plans.goals` and `protocols[].linkedGoalId`. Do not invent progress percentages, journal histories or physiological insights. Show an informational empty Activity state until source-aware linking exists. Existing Goal edit, delete and source records unchanged. Candidate only until CI and physical validation.

### 2026-10-24 — A4 progress sources staged
- Legacy goals remain supported. Optional progressModel supports numeric, subjective, milestones and exploratory (fallback). Numeric weight source is opt-in and reads weightLogs, not clones; goal/app units must match. Progress isn't proof of treatment effectiveness. Candidate only; results need tests and user physical iPhone acceptance.

### 2026-10-24 — Goal symptom evidence (A5 candidate)
- A personal Goal may opt in to one named existing Check-In symptom, matched exactly by symptom name. Show dated observations and any recorded intensity, not inferred effectiveness. Deselecting unlinks the evidence view without editing Check-In records. Journal linkage separately scoped after stable source identity audit.

### 2026-10-24 — A6a Check-In reflection implementation (branch coded, unmerged)
- Reflections are read live from `dailyLogs[].notes` only when that *same* daily record contains the goal's exact selected symptom. Label 'Check-In reflection from the same entry', not symptom-specific or causal evidence. Show nonempty text, source date and canonical original Check-In ID action; no copied data/goal schema change. Other Journal aggregations and contextual Insights deferred to later releases. Regression and physical iPhone pending.

### 2026-10-24 — Approved coordinated hierarchy refresh
- User explicitly approved Research, Journal, Check-In Changes and consistent status/ellipsis handling together. Compounds take title priority; 'Compound intel' is secondary, research reason has semantic label, ellipsis distinct from card. Journal keeps canonical records, uses accessible select instead of horizontal filter rail, preserves jump actions. Check-In Changes defaults to one selected metric/symptom and sample coverage, avoids 100%-of-logged-day ambiguity and nested scrolling record box. All saved data and prior approved actions protected. Broader shared components to validate across Goals, Protocol and Stash.

### 2026-10-25 — Explicit approved card header standard (correction)
- User screenshots reject earlier styling-only claim. Required pattern on Research, Goals, Protocol and Stash cards: readable title first; status pill directly beneath title in left stack (not beside menu); single standardized 44×44px right-aligned ellipsis control with same filled SVG circles, stroke/size, distinct surface/border in both themes. Badge may remain actionable where it already was; handlers preserved. Existing shared CSS alone was insufficient; HTML hierarchy itself must change. No data, calculation or migration effects. Source/browser and user iPhone acceptance required.

### 2026-10-24 — Store readiness design proposals (pending implementation)
- Approved direction: once-per-published-version in-app What's New popup and single release manifest producing in-app, Apple and Google notes. Preserve historical changelog counters until reconciled; never infer deployment from merge. First-run onboarding must explain features and browser-local storage, offer Start Fresh vs validated/confirmed Restore Backup. Privacy/permission declarations require actual network/native-wrapper audit, not blanket 'no data collected'. Neutral outline user avatar instead of initial is coded on isolated branch, pending CI/merge.

### 2026-10-25 — Canonical release notes source (candidate)
- `release/release.json` is proposed as source for one semantic app version, release channel/status, commit/date, user-visible changes, data impact and limitations. Three generated outputs must match exactly; release builder checks parity and display title. Publication remains `unverified`, NOT assumed from GitHub merge. Existing history and localStorage change-log number are not rewritten or marked read. Popup and native submission declarations follow only after release mechanism and store review.

### 2026-10-25 — Publish-gated release announcement candidate
- Source manifest drives generated runtime NEXUS_RELEASE and three channel outputs. New popup is silent for unverified/draft releases, only shows once per version when manifest explicitly published and onboarding finished, supports Later and explicit Got it, and stores seen version in an additive localStorage key rather than rewriting saved clinical/log records or legacy lastSeenChangelog. Existing history is retained; numeric legacy popup suppressed for confirmed published manifest to avoid duplicate announcements. Real publication status requires verified GitHub/Cloudflare evidence, not inferred from merge.

### 2026-10-25 — First-run onboarding staged implementation
- User approved welcoming feature explanation and Start Fresh / Restore Backup. New welcome clearly states that current web records use per-browser localStorage, do not sync automatically, and can be erased by clearing browser data. Import must be user-triggered JSON, preview counts and require explicit consent; onboarding blocks import when existing Check-In, kit, protocol or compound records exist. Current goal/stats/final onboarding steps protected. Version v0.9.16-beta remains unpublished/unverified and must not falsely prompt as deployed.

### 2026-10-25 — Onboarding action icon consistency
- User rejected final Getting Started card icon hierarchy. Corrective design uses single outline SVG family in all 4 actions (Log Dose, Protocol, Stash, Learn) and guide, with matching icon box, type scale and supporting route copy. Existing routes/workflows protected. Release v0.9.17-beta candidate, do not claim publication until host parity verified.


### 2026-10-24 — Unified implementation sweep and data-protection controls (approved direction)
- User requested development without repeating planning; deliver product UX, privacy/reliability and version/release infrastructure as one coordinated candidate, but keep engineering/test/deployment gates explicit.
- Preserve baseline v0.9.17 onboarding, original localStorage key `peptide-tracker-html-v1`, Check-In, dose, Stash, Calendar, Plans/Goals and all past records. No automatic migration. A manual restore may replace data **only after** preview and typed RESTORE; previous bytes require recovery-copy attempt before applying.
- Browser transparency must distinguish local records, host/font network access, manual Apple Health imports, in-app reminders and browser permission. Do not claim no external data collection without server/native audit.
- Calculator must not infer universal IU→mg potency, show a result for invalid nonfinite or physically overflowing entries, or change U-100 unit readings when syringe capacity changes. Independent math gate must block candidate on failures; clinical/safety certification is not implied.
- Canonical release manifest drives runtime/title/three What's New channels and test artifact paths. Publish-gated popup remains silent for unverified builds. Apple 1.4.2 dosage-calculator review requirements and Google Play health/privacy declarations are store blockers independent of web-app UX.

### 2026-10-24 — Verified web publication activates What's New without claiming store clearance
- Independent GitHub Actions remote comparison returned 16/16 Cloudflare HTML/CSS/JS exact source hashes for merged v0.9.18-beta (run 40159182188). This meets the previously adopted publication gate for the web build, unlike PR merge alone.
- Allowed additive publication acknowledgment: set `release/release.json.publication.status` to `published` with the previously verified deployed source SHA/date, then regenerate in-app and JS runtime metadata; the once-per-version popup is only enabled after that new source is independently deployed. Preserve `Later`/acknowledge version-key behavior, legacy changelog and all user records.
- Web publication says nothing about physical iPhone acceptance, independent calculator clinical safety, Apple/Google review, or complete external-processor privacy declarations.

### 2026-10-24 — Release completion is web-specific
- v0.9.18-beta has verified published web delivery after PR #97, and primary Cloudflare served 16/16 byte-identical app entry files in run 40160165392. Treat this as completed **web deployment**, not App Store readiness or full human usability acceptance.
- Persistent policy: publication metadata must follow independent host-byte evidence; What's New is version-gated, stores a separate acknowledgment key, never rewrites legacy changelog or clinical/logging state. Protect localStorage storage and backup integrity.
- Physical iPhone/VoiceOver signoff, Apple/Google store compliance, public privacy policy and third-party processor disclosures require independent evidence and are not inferred from GitHub CI.

### 2026-10-25 — Premixed blend identity and Stash parity
- User explicitly clarifies Deadpool consists of Cartalax, BPC-157 and TB-500 physically premixed **in one vial**. One blend = one tracked dose selection, one blend dose record and one Stash vial; constituent names are formulation metadata, not separate administered compounds. Keep all old constituent logs intact; do not automatically delete/migrate history. If an ingredient is independently tracked or has a standalone kit/dose, retain that choice.
- Blend Stash must allow opening/reconstituting sealed vials with BAC, expiration-days and notes; do not route through single-compound stock deduction math. Protocol phase steppers need consistent 44px targets; Review input must not clip.

### 2026-10-25 — Premixed blend releases use independently verified publication gates
- v0.9.19 merge #100 changed only new blend vial and dose logic; old ingredient dose entries remain immutable historical records. Opening/finalizing a vial requires explicit user action; current-vial math prevents drawing against sealed kit inventory. Displayed blend component percentages use the vial total rather than kit total.
- After 16/16 Cloudflare remote parity for main source (Actions 40162047192), source of truth may mark v0.9.19 published via an additive, separately validated manifest/What's New follow-up, not by retroactively rewriting saved localStorage history.

### 2026-10-25 — Theme visibility is a release-blocking usability requirement
- Real iPhone screenshot confirmed a blank-looking published What's New CTA on light theme. Approval: permanent theme-aware foreground/background contrast for all actionable text including modals attached outside #app, not isolated copy changes. Require computed browser assertions for visible action targets and text contrast, both dark/light at 320/390px; do not claim whole-app audit from testing only one modal.
- Scoped candidate on `fix/issue-109-theme-visibility-audit` does not modify saved data or the unfinished blend experience parity PR #110.

### 2026-10-25 — App-wide contrast token baseline (branch approval implementation)
- User requires app-wide light/dark legibility, not isolated controls. Preserve hierarchy but prevent muted text tokens from fading below AA on neutral surfaces. Dark t3/t4/t5 elevated to legible lavender-gray tones; light t4/t5 darkened. Small Calendar weight labels use accessible light blue (dark) or navy (light), no changes to saved numerical weights.
- Direct white-on-solid-lavender foreground is not accepted (observed ratios 2.1–2.7); use dark ink. Browser gate checks rendered modal buttons and neutral token/surface combinations, plus diagnostic sweep of nine tabs, but no whole-app AA certification without broader human and modal audit.

### 2026-10-25 — Theme hotfix risk gate and follow-up (implemented PR #111)
- PR #111 implements systemic neutral muted token legibility in both themes plus direct solid-accent and modal action fixes. A published patch may retain canonical v0.9.19-beta version if manifest, title and runtime continue to match, but then existing acknowledged users won't see a second What's New; do not claim announcement delivered.
- Browser computed contrast checks block known failures. Nine-tab diagnostic remains informational because translucent backgrounds and JS-rendered states need manual pixel review. A passed PR does NOT equal all-modal WCAG AA or physical iPhone acceptance. Primary Cloudflare byte parity is independent post-merge gate.


### 2026-10-25 — Version-aware release promotion policy
- **APPROVED by user:** A successful preview deployment is not an approved production release. Report separately PREVIEW, CODE MERGED and PRODUCTION VERIFIED with exact version + commit; do not certify newest-release success merely because production files match an older main. Implement a production SHA-256 parity gate plus intended-version check, not a manual checklist alone. Current proposal on safety branch, not yet accepted as deployed.
- Preserve the v0.9.20 release preview and branch; do not merge open PR #110 while its inventory and legacy-vial regressions are incomplete, and never convert users' KLOW data automatically.

### 2026-10-25 — Approved navigation/control hierarchy
- Use 44px+ interactive tap areas even for smaller visual ellipsis; kit card shows two evenly sized actions when no vial is actually open, three when one is. No-open label visually prominent. Do not use stale reconDate as evidence that an open vial exists.
- Log Dose multi-vial is an outlined action and keeps existing underlying multi-source calculations. Site history/suggested next sits by injection-site selector, informational only.
- Combo favourites remain saved in existing schema; one compact select loads via existing handler, optional Manage area retains deletion controls. Compound History is a dedicated detail view with a back action, preserving search query; model row has one clear disclosure signifier.
- Blend cards must eventually share same standard component/layout instead of legacy UI branch; functional parity still pending and not implied by these design changes.

### 2026-10-25 — Size by visual hierarchy, not touch target
- User approved compact 28px visible ellipsis with 44px interactive target for vial-level actions. 'Use multiple vials' remains explicitly outlined with unconstrained readable label and 46px minimum height; it must not squeeze/truncate at iPhone width. The controls must not change dose allocations or saved inventory.

### 2026-10-25 — Preview-approved UI hierarchy released to GitHub main
- User accepted PR #119 iPhone preview following targeted `Use multiple vials` 20px inline/12px block padding override against legacy #toggle-multi selector, plus visually compact 28px vial ellipsis within 44px touch target. PR merged to main at 3ef22b98326fc54777dbbef8ca9b013082f8f9fb; version retained v0.9.20-beta. Production parity remains separate signoff, not implied by GitHub merge.


### 2026-10-25 — Hybrid design proposal, preview authorization only
- User chose Hybrid (Soft Depth dark/violet, Porcelain warm-ivory light, Obsidian precision for dense data) and authorized building a source-derived full-app preview. They explicitly prohibited merge/deployment pending approval.
- Use a branch-only fourth stylesheet, preserve existing JS/data schema and all five navigation destinations; no entitlement, sync, onboarding consent gate or medical calculation changes in this visual sprint. Keep unmerged #118/#110 separate. Browser CI cannot replace user physical-device signoff.


### 2026-10-25 — User feedback mandates component-level visual differentiation
- User rejected overly subtle hybrid CSS-only styling and asked to actually implement earlier proposals. Replace actual Today component hierarchy, progress visualization, cards, actions and schedule grouping on existing design branch, while retaining all event classes/IDs and stored logic. Physical design acceptance remains pending. No production deployment approval.


### 2026-10-25 — Stash follows user-liked Today 2.0 depth
- User confirmed meaningful Today progress and approved continuing next screen: Stash. Visual work only on draft PR #123; use original Stash markup/classes/actions, preserve 28px ellipsis in 44px target, kit/vial math, status, details tabs and blend records. No production deployment or blanket design-system signoff.


### 2026-10-25 — Stash polish direction confirmed
- Keep Hybrid but avoid decorative localized top-right glows in kit cards and Inventory Overview. Favor smooth low-contrast matte gradients and hierarchy over spotlight effects.
- Model Compound kits / Supplies after a native-style two-segment switcher (Nexus-original styling), preserving route/tab logic.
- Keep Needs Attention information but visually soften into compact rows; do not hide alerts or change their triggers.
- Apply coherent action-sheet foundation first, then inspect each kit modal for header, save, keyboard, scroll, focus, math and light contrast. Production deployment still prohibited.


### 2026-10-25 — Visual feedback on action hierarchy and attention
- Keep kit actions rounded with little/no elevation inside already elevated cards. Today Log Dose may remain primary and Check-In secondary, but geometry/spacing/type must match. Remove amber left rail from Needs Attention; use neutral rows and plum review link. Distinct design from alert urgency semantics.
- Inventory Resolution allocation confusion is a separate UX workflow task; do not silently alter source-vial allocations, single dose record, Draw confirmations or inventory deduction math.


### 2026-10-25 — Kit-card two-action design approved for preview
- User prefers one context-sensitive inventory action plus a visible Kit Details disclosure. Prepare Doses should stay accessible from existing kit ellipsis sheet and top Stash Prepare control, not appear as a third equally weighted persistent button. Never show Open New Vial if existing conditions do not permit it, and do not change calculations or preparation behaviour.


### 2026-10-25 — Inventory Resolution design scope after full-app gate
- User requested clearer vial source allocation without changing math/ledger. Number and distinguish source rows, label confirm-draw more explicitly, preserve existing editable mg allocations, calculated units, draft flow, multi-vial depletion, undo and exactly one administered dose. Do not assume duplicate 'current vial' rows mean duplicate physical inventory without evidence. No automatic allocation changes authorized.


### 2026-10-25 — Stash modal priority and safety boundary
- Prepare Dose and Open New Vial must get individual UI audits for hierarchy, field size, live concentration, source identity, keyboard, overflow, safe-area sticky confirmation and blend/standard parity. Preserve existing formulas, vial ledger, saved drafts, one-dose semantics and validations; CSS may improve target sizes and readability without rewriting arithmetic. No production deployment approval.


### 2026-10-25 — Today full-screen scope reminder
- User approves finishing Today visual redesign including schedule selector, compact AND expanded compound cards, alerts, insights, actions, tracking and weekly detail. Never erase expanded insights/history to imitate a cleaner compact card. Prioritize these protected workflows and outstanding Stash modals before moving to Protocol/Plans. Keep Hybrid visual identity across modes; preview only.


### 2026-10-25 — Today complete coverage reiteration
- User explicitly wants original entire-app redesign not forgotten; finish lower Today including expanded compound, insights and alerts, tracking disclosure, week summary and all actions before Protocol/Plans. Preserve richer expanded information rather than reducing it to compact scan card. No production merge/deploy approval.


### 2026-10-25 — Today expanded-card follow-up
- PR #123 preview only: group existing Last/Next facts in equal-width surface while preserving schedule calculations, insights, site notices and actions. Intel receives plain label and aria label. Not production-approved.


### 2026-10-25 — Segmented Today information follow-up
- Approved direction via user screenshot: pill-shaped segmented Insights / History / Details in expanded Today compounds. Keep status and primary logging visible; supporting notices under Insights and site rotation text without emoji. Preview-coded only, iPhone acceptance pending.


### Today compact action cleanup
- 2026-10-25 approved preview-only: compact compound disclosure explicitly says View details; expanded card uses existing Insights/History/Details for history; no repeated card-level History CTA. Compact action row adapts to present actions, site warning says repeated-site count rather than generic Site rotation, obsolete history instruction removed. Preserve history edit/view and overdue/reschedule handlers. Do not merge/deploy.


### Log Dose preview trial
- 2026-10-25 user approved trial of calmer Log Dose action hierarchy on PR #123. Scheduled action should reflect getDoseStatus.showLogBtn; no duplicate scheduled Log Dose in completed/upcoming/paused states. Preserve separate unscheduled/retrospective entry routes and overdue resolution.


### 2026-10-25 — Log Dose preview release checkpoint
- 2026-10-25 — Approved preview-only Log Dose UX: show scheduled Log Dose when occurrence is actionable; show What happened? for older overdue situations, completed-state readout after recorded scheduled dose, with available controls filling the row. Keep unscheduled/retroactive logging and other existing logging flows discoverable; preserve drafts/source allocations/math. Cloudflare preview deployment approval does not authorize merge or production deployment.


### 2026-10-25 — Today expanded screenshot audit
- 2026-10-25 user feedback: use matching compact/expanded compound typography and disclosures; status should appear once, preserve overdue context; align ring with date facts; keep immediately useful Last/Next only, move long-running statistics to Details and logging pattern to Insights; give Today doses normal heading and minimum 44px actions; show Taken today confirmation when a single daily occurrence is recorded. Approved as design refinement only; no deployment authorized.


### 2026-10-25 — Critical preview syntax hotfix
- 2026-10-25 blocker response: syntax errors that stop preview startup take priority over UX polish; apply minimal source edit only, never reset production localStorage or change dose data. The `Taken today` timestamp must close both JavaScript interpolations correctly. Validation requires source JS parse plus browser startup; parse alone is not enough. PR #123 remains preview-only.


### 2026-10-25 — Today card milestone consolidation
- 2026-10-25 Consolidated milestone decision: stop presenting individual card polish commits as acceptance. Preserve one labelled compact/expanded disclosure, a single overdue status, history inside tabs, context-sensitive dose action, no duplicate History CTA, and 44px+ touch targets. Keep calculation and persistence code unchanged. Validate the entire card-state matrix before advancing to Daily Tracking. No production approval.


### Today milestone — source-derived QA gate (2026-10-25)
- Preview test policy: source-specific Today changes must be tested against a FULL APP DEMO rebuilt from the exact design-branch head, never a stale checked-in demo snapshot. Card UX acceptance means state-complete testing and user visual approval, not source string assertions alone. PR #123 remains draft.


### Today disclosure / typography parity (2026-10-25)
- 2026-10-25: compact/expanded View details and Hide details are ONE shared UI: `nxTodayDisclosureInner(expanded)` text plus same outline SVG, with only label/rotation differing; both wrapped in `.nx-today-disclosure`. Same `.nx-today-compound-name` class for typography in both states, including paused compact card. No ellipsis reintroduced. Design preview code, not yet user accepted or merged.


### Today grouped correction pass — 2026-10-25
Today insights must be record-grounded, not imply pharmacokinetic certainty or suggest escalation. A phase countdown should only appear when an actual dated phase boundary exists. Completed-dose main action uses existing Dose completed / Scheduled entry recorded, not an additional Log Dose CTA. One chevron per disclosure, Intel must read as a button.


### 2026-10-25 — Today visual reset based on iPhone screenshot
- 2026-10-25 user rejected stacked insight boxes and generic Wear Off Window / Protocol review wording. Use one calm segmented surface with typography and whitespace rather than nested cards; avoid duplicating overdue state between ring and insight summary as much as practicable. Scope native system-font stack to Today compound cards during preview, subject to visual acceptance. Legacy pseudo chevron must be suppressed by selector valid independent of screen ancestry; do not add a second chevron. Do not invent phase countdowns absent actual schedules.


### 2026-10-25 — Root disclosure and Insight cleanup
- 2026-10-25 root-level correction: legacy `.compound-collapse-btn::after` pseudo icon must exclude `.nx-today-disclosure` rather than append endless override rules. Insights content should be a single unboxed surface using typographic grouping, not nested mini-cards. Pharmacokinetic or treatment-effect claims must not be presented as if derived from tracked records. No invented countdown until actual dated milestone source verified. Preview only, not approved for merge.


### 2026-10-25 — Root cause of persistent duplicate chevron / insight borders
- 2026-10-25 clear user direction: eliminate decorative bordered container around Insights and unnecessary per-row dividers; preserve pill-shaped segmented control. Shared View/Hide details must show exactly one SVG chevron; inspect all ordered CSS layers including nexus-disclosures.css, not just base and preview. No production merge/deploy.


### 2026-10-25 — Compact Today divider correction
- Compact Today compound cards should not contain horizontal separator rails between heading, last/next facts and context. Use spacing and typographic hierarchy; do not alter the outer card boundary or unrelated surfaces.


### 2026-10-25 — Today Daily Tracking and Activity design direction approved
- **Approval:** User explicitly liked and approved the interactive Today proposal (compact expandable Daily Tracking, Today / This Week numerical Your Activity report, short Coming Up list with View Calendar). This is **design approval for implementation and review**, NOT permission to merge PR #123 or deploy to production.
- **Daily Tracking:** collapsed by default, shows saved-record-derived recorded/pending state; progress denominator includes user-selected tracking activities, not all possible activities. Preserve editable Check-In, searchable multi-select Supplements, Weight and Nutrition.
- **Activity:** retain motivating completion count and progress indicator; scheduled occurrence completion is distinct from total actual dose records, future items are not 'missed', unresolved / skipped / rescheduled remain distinct, multiple same-day occurrences cannot double-count. Today / This Week views use consistent metrics shared with later Calendar 2.0.
- **Coming Up:** 2–3 meaningful upcoming occurrences with date/compound/time and grounded status, Calendar navigation; no redundant week strip or completed items repeated.
- **Weekly:** compact retrospective summary integrated coherently with Activity, separate from future Coming Up.
- **Design:** midnight lavender/porcelain, minimal borders, readable hierarchy, 44–48px targets, both themes at 320/390, reduced motion; retain functionality and data protections.
- **Implementation status:** not yet implemented or accepted on physical iPhone. Keep draft PR #123 unmerged, production unchanged pending explicit release approval.


### 2026-10-25 — Today 2.0 implementation details (DRAFT PR #123)
- Approved UI direction implemented for review using existing saved dailyLogs, supplementLogs, weightLogs and macroLogs, and canonical `getWeekInstances` / `getDayOccurrences` for scheduled occurrence reporting.
- Tracking selection is a preference only, under `state.settings.todayTrackingActivities` (array of `checkin`, `supplements`, `weight`, `nutrition`). Defaults to Check-In + Supplements where absent; toggles must never synthesize activity entries or change historical logs.
- Scheduled completion excludes `adhoc` events, keeps explicit skipped/moved/missed distinct from unresolved overdue, and reports only elapsed week dates; planned future occurrences are in Coming Up, not "missed".
- Explicit scheduled times shown only when configured; no fabricated 8 AM default is presented as user-intended. No dose engine or inventory schema changes. This remains CODED / AWAITING TEST, not accepted or approved for production.


### 2026-10-25 — Dark Today hero intensity adjustment
- **User feedback:** previous dark hero gradient too aggressive. Approved direction: calmer, low-contrast obsidian-violet panel; use lavender as an accent for progress ring, bar and action, not as the main card fill. Implemented for draft review only at `0ae00f2`; do not infer release approval.


### 2026-10-25 — Today dark-mode hero: no decorative corner orb
- User identified top-right glow as aggressive in screenshot. **Approved targeted correction:** eliminate the decorative `::before` radial orb in dark mode while retaining the quiet dark card gradient, progress ring, and lavender data accents. No global lighting changes, light-mode change or production merge approval.


### 2026-10-25 — Today dark hero gradient refinement
- User rejected the nearly flat dark surface after removing the concentrated upper-right glow. Approved direction: retain a visibly graduated full-card dark gradient, matching light mode's even gradient distribution, without a circular spotlight. Implemented dark linear gradient #443451 → #382B46 at 64% → #30263D in draft PR #123; corner orb stays disabled. Light-theme CSS and progress accents unchanged. No release approval.


### 2026-10-25 — Actual dark-mode selector (verified)
- Nexus dark theme is represented by the ABSENCE of `html[data-theme]`, while light explicitly uses `data-theme="light"` in assets/js/01-nexus.js. For theme-specific Today CSS, use `html:not([data-theme="light"])` for dark instead of `html[data-theme="dark"]`, unless theme bootstrapping is separately migrated with testing. This fixes the incorrectly applied hero override without touching stored theme choice.


### 2026-10-26 — Today information hierarchy and Needs Attention UX approved
- User approved replacement of duplicated **Your Activity** Today/This Week segment with a compact **This Week** report, retaining actual scheduled-occurrence metrics and optional weekly drill-down without duplicating Daily Summary.
- User approved removing the redundant upper **Coming up** preview. Exactly one **Coming up** section should remain on Today (below reporting), grounded in the schedule engine.
- User selected **Option A** for Needs Attention: a compact, visible alert chip (with actionable count) that opens a polished iPhone bottom sheet, rather than the current 9-item inline expansion. Sheet groups actionable notices by urgency/type, retains real existing actions/navigation (Stash, Protocol, Check-In, Calendar) and management/dismissal/snooze behavior. Distinguish urgent safety-related notices from ordinary reminders; never hide critical alerts solely because the list is collapsed.
- Design approval is authorization to implement and test on **draft PR #123**, not approval to merge or deploy. Preserve production storage, reminders and calculation logic. Physical iPhone, parity package and full regression still required after changes.


### 2026-10-26 — Calendar 2.0 tracking hub and Today boundary APPROVED
- Calendar becomes Schedule & Activity Hub with week/month outcome summaries, progress trends, navigable grid, categorized selected-day history (Completed, Scheduled/Unresolved, Wellness), and searchable chronological logs. Remove the current undifferentiated compound wall; preserve every dose, schedule, check-in, weight, supplement, nutrition and edit route. Calendar remains current-month by default; numeric weight across months stays available. Do not count future/unresolved events as missed.
- Today stays action-focused: daily hero, quick log actions, Daily Tracking, one Coming Up, bell alerts, and only a compact This Week pulse. Detailed weekly metrics and trends belong to Calendar. Today and Calendar must use the same saved-history/schedule outcome computation, without modifying stored historical records.
- User approved design direction, NOT merge or production release. Implement on draft PR #123, test with isolated full-app DEMO and exact-source LIVE ZIP at 320/390 both themes before acceptance.


### 2026-10-26 — Calendar Logs interaction pattern APPROVED
- Day View displays every available saved event on one date (check-ins with updates, weights, measurements, macros, supplements, recorded doses). A date picker and Today shortcut enable navigation; entering from a Calendar selected day preselects that date. All Logs spans dates and applies optional type filters. Consistent outline SVG icons replace emojis. Dense Edit/Delete buttons move inside optional record details using existing app edit/delete handlers, preserving history and data integrity. Dose read-only summary in journal keeps existing compound history as editor; no new destructive flows. No data schema migration. Design approval is not permission to merge/deploy.


### 2026-10-26 — Logs full-day UX approved
- Logs support **Day View** for all record types on a date and **All Logs** for cross-date type filtering. Selected Calendar day must open full history for that date. Use consistent outline SVG icons instead of emojis. Previous/Today/Next and date picker must remain accessible at mobile widths. Keep existing dose-history and check-in update editing paths, saved dates, supplement selections and delete-confirmation safeguards; no destructive migrations. Design approval does not authorize merge/deployment.


## 2026-10-26 — Calendar Logs approved implementation boundary
- User confirms **Calendar Logs Day View + All Logs approved and implemented** on draft PR #123 branch. Approved implementation does **not** authorize merging or deploying.
- Preserve historical day-specific records, editors and dose history without rewriting stored dates, localStorage or production accounts. Keep draft PR and isolate full-app DEMO fictional data. Physical iPhone signoff and comprehensive 320/390 light/dark browser verification remain separate gates.


## 2026-10-26 — Approved Add Log / weekly score optical fixes
- APPROVED targeted visual patch on draft PR #123. Add Log uses plus icon only; eliminate redundant chevron. Popup tiles horizontally/vertically center labels; Measurements must not escape bounds; Supplements stays full-width. Today This week must show a perceptible gap in `29% so far`. Retain layout intent, real handlers, saved records, 44px actions, light/dark and mobile sizing. No merge or deployment authorization.


## 2026-10-26 — Calendar Month icons require minor Sprint 01 follow-up
- **User feedback recorded, design choice unresolved:** physical iPhone Sprint 01 passed with minor visual issues specifically in the **Calendar Month icons**. Exact change not specified; no replacement icon set or appearance is approved yet. Do not change other Calendar workflows or saved records as part of icon follow-up. Keep PR #123 draft; release approval not provided.


## 2026-10-26 — Sprint 02 draft Stash visual kickoff
- Sprint 02 Protocol hierarchy design preview was presented; user authorized continuation (“let's go”), **not release**. First code scope is CSS-only Stash card accessibility / compact text treatment on draft PR #123; preserve exact existing Manage, Kit details, Overview/Vials/History behaviors and vial/dose calculations. No approval to merge/deploy.


## 2026-10-26 — Sprint 02A Protocol implementation boundary
- User requested to continue after Protocol card preview. Approved direction: improve hierarchy and accessibility without changing status, saved phases, scheduling, compound calculations, first-dose/activate functionality or the Manage bottom sheet. CSS-only change `6479eea` implements long-name wrapping, 44px Manage/primary targets, focused detail summary and restrained card treatment. No data/schema migration; still requires latest-head QA and real iPhone preview acceptance. PR remains draft, unmerged and undeployed.


## 2026-10-26 — Shared Open New Vial form, Sprint 02
- Existing blend and non-blend open-vial buttons both reach `openNewVialModal`; keep this canonical handler. Approved Sprint 02 continuation permits scoped visual layout and accessibility correction only: responsive two-column grid at iPhone widths, BAC water full-width, readable inputs/confirm action. Do not change vial allocation, blend math, validation, history or storage. PR #123 remains draft; no merge/deploy approval.


## 2026-10-26 — Sprint 02A Protocol + Plans must precede Stash
- User clarified approved Protocol/Plans visual proposal was a request to **implement** the Protocol/Plans changes, not to move directly to Stash. Respect feature priority. Protocol cards now foreground status, phase and schedule with purpose/linked goal in existing details. Plans goal/research cards get consistent design hierarchy, and Protocol/Plans Manage sheets gain explicit headings and accessible close buttons. Preserve existing handlers, timeline, goal detail, Intel, edit/pause/resume/history and existing calculation/storage semantics. Earlier Stash draft edits remain but no further Stash work before Protocol acceptance. No merge/deploy approval.


## 2026-10-26 Protocol interior ideas — USER PROPOSALS, NOT IMPLEMENTED. Requested: celebration animation on completion; notification when phase changes; countdown of protocol days; current phase displayed in compound details. Source already supports in-app phase transition alerts (3 days, 1 day, transition day), not closed-app push. Existing getProtocolPhaseInfo function is pause-aware and authoritative. Preview designs before behavioral changes; completion only on explicit action with reduced-motion alternative and no replay; decide how a protocol-wide countdown handles differing compound durations. No deployment approval.


## 2026-10-26 — Protocol interior implementation and pause parity
- User approved proceeding with four Protocol enhancements. Current draft source contains countdown, completion celebration and compound roadmap; existing phase alert settings/notifications reused rather than adding browser push. Roadmap visual phase markers must use the pausedAt effective day when paused, matching `getProtocolPhaseInfo`; commit `177e25fa`. Keep PR draft and do not deploy without separate authorization.


## 2026-10-26 — Approved Protocol interior behaviors (draft implementation)
- Completion celebration is a one-time visual response to explicitly confirmed Mark completed, never on screen refresh; reduced-motion static checkmark. Existing saved doses/phases unaffected.
- Reuse existing in-app transition alerts at 3 days, 1 day and phase start; IDs include protocol ID and compound to prevent same-compound collisions across protocols. No promise of closed-app push notifications.
- Protocol countdown uses the latest computed phase end of all compounds with known start and phases, respecting accumulated pauses; paused, not started, scheduled elapsed, and manually completed states are explicit. Each compound shows its own current phase and roadmap with existing pause-aware source-of-truth. No automatic complete state change, no dose logic changes. Draft PR only.


## 2026-10-26 — User Protocol details feedback, design pending
- User dislikes pill/timing/active-dosing cluster under Schedule & phases and present flat phase roadmap; wants redesigned surfaces. Also requests better Create/Edit builder and optional notification when recorded compound use continues after scheduled protocol phases. These are **design requests, not final approval of proposed layout**.
- Distinguish schedule elapsed from user-confirmed protocol completion; never mark complete automatically. Explicit future scheduled activity is not proof of dose administration. Do not infer medical advice or automatically extend/copy dosing. Validate historical record association before prompting, respect dismissal, preserve localStorage, existing data and manual pause/resume.
- Possible post-pause stale filter rendering is an observation to reproduce, not a confirmed defect diagnosis. Keep PR draft and production unchanged.


## 2026-10-26 — Approved vertical phase timeline
User explicitly approved the vertical phase timeline proposal. It replaces the flat phase list, emphasizes current stage, and distinguishes completed/current/upcoming. Keep existing phase dates and pause-aware calculation. Other proposed expanded-card, elapsed schedule prompt and builder redesign remain unapproved/not coded.


## 2026-10-26 — Simplify expanded Protocol compound content after approved roadmap
- User approved vertical phase timeline and said continue. Replace duplicate mini Gantt, route pill, and active-dosing text in expanded Schedule & phases with one coherent per-compound progress row linking to the existing approved vertical roadmap. Preserve schedule cadence and goal details, and avoid equating planned phases with administered doses. No new storage or dosage behavior. PR remains draft.


## 2026-10-26 — Dedicated Protocol Overview screen approved
- User explicitly clarified the approved screenshot: detail navigation with Overview / Compound / Completion segmented tabs, a ring countdown and estimated scheduled end, a compound/phase card list, and optional phase alert explanation. This is the intended **Protocol detail screen**, separate from lightweight list cards; do not replace it with only card expansion. The initial draft implementation uses a sheet and preserves the approved vertical compound roadmap, existing Manage actions, data history and phase math. The prior compact list card remains entry context. Product equivalence and physical iPhone signoff are still pending; no merge/deploy.


## 2026-10-26 — Approved Protocol information architecture de-duplication
- User approved simpler Protocol navigation. Protocol list must be compact with only name/status, short timeline progress and next actions. Dedicated Overview is source for ring countdown, estimated schedule end and compound progress. Tapping a compound opens approved vertical timeline. Remove duplicated Compound tab and status-only Completion tab; retain completion/pause/edit and other existing actions via Manage. List must not expose another Schedule & phases expansion. Progress is derived from canonical pause-aware timeline, never a placeholder. Approval does not authorize merge/deploy.


## 2026-10-26 — Regression contract updated for approved Protocol IA
- Tests must verify the current approved compact Protocol list → dedicated Overview → vertical phase timeline/back navigation; do not require the removed inline Schedule & phases disclosure. Protected Today/Calendar/Stash behaviors and dose logs remain tested. Plans Research ellipsis must visibly contrast from its parent card; override the higher-specificity `#app` rule rather than masking test failure.


## 2026-10-26 — Protocol artifact provenance and acceptance
- An Actions `pull_request` build uses the tested PR merge ref (not branch head) and its merge SHA is the build manifest source_commit; compare it with PR merge_commit_sha before calling builds exact-source. User acceptance must inspect extracted full isolated standalone DEMO and actual 320/390 light/dark browser screenshots; automated tests are not physical iPhone checks. Keep PR draft and Cloudflare unchanged.


## 2026-10-26 — Contextual Plans/Protocol navigation approved
- Keep Protocol list compact; Protocol Overview links directly to an associated goal, not a generic Plans button. Goals Connections links back to existing Protocol Overview. No shortcut when a goal is unlinked. Never infer goal progress from protocol activity. User approved design, not deployment.

 
## 2026-10-26 — Next-chat Plans priority confirmed
- User accepted moving on to Plans. Start with **Goals** and contextual relationships to Protocol, then Research and Shopping. A goal's Connections should point to its genuine linked protocol; Protocol Overview should point to its actual linked goal. Avoid generic navigation buttons, duplicated content, status inference, automatic goal progress or medical recommendations. Preserve standalone Goals/Research/Shopping flows.
- Design approval to proceed is not an instruction to merge/deploy. Current PR #123 stays draft; source and tests must be reverified in next chat.

## 2026-10-26 — Goals-first progress hierarchy (approved direction, draft implementation)
- Show goal identity, status, real progress evidence, target date, connections, and detail navigation. Numeric percent appears only with comparable saved weight records, configured source, valid baseline and target; subjective, milestones and exploratory goals show descriptive states, not fabricated completion. No protocol-to-goal causality or automatic status inference.
- Preserve Goal detail Overview/Connections/Activity, management actions, linked Protocol Overview route and Check-In original-record links. CSS/markup changes in draft PR #123 only; no release approval.

## 2026-10-26 — Goal density refinement
- User rejected earlier Goals card pass as visually unchanged. Approved direction is less redundant summary, fewer stacked labels and more compact hierarchy; preserve accessible 44px controls and actual evidence. Draft implementation only, user visual acceptance pending.

## 2026-10-26 — Original Goals preview is approved visual reference
- User provided two screenshots of the original in-chat Goals preview and rejected the subsequent compact experiment. Preserve original spacious card hierarchy (title, status, target, meaningful progress, linked protocol, View goal details) and original detail sections. Do not independently reimagine or compact an already-approved preview. `d98d7b78`, `7727191f` are draft restoration commits; real UI acceptance pending.

## 2026-10-26 — Approved Add/Edit Goal four-step wizard
- Approved design: one persistent bottom-sheet modal, four stages Basics / Progress / Connections / Review, Back/Continue and final Save, existing Goal data and Check-In associations preserved, no intermediate persisted writes. Reuse same wizard for Add and Edit. Implemented draft, browser/device acceptance pending.
- Log Dose: quick vs guided concept approved for exploration; **not authorized as a dose accounting change**. Design and validate separately; preserve source selection, drafts, blend splits and inventory confirmation.

## 2026-10-26 — Log Dose Quick/Guided design proposal (not coded)
- Quick Log should reduce repeated entry for known routine doses while ALWAYS exposing compound, route, amount, vial source, calculated units and deductions for explicit confirmation. No silent recording or silently chosen source. Guided Log splits (1) compound/amount, (2) vial/source and allocation, (3) final review with per-vial and per-component breakdown for blends. Preserve original state, drafts, source selection, dose history, insufficient-inventory blocking and editing. User has approved design exploration, not merge/deploy or bypass of validation. Hybrid Soft Depth + Porcelain + Obsidian Precision styling.

## 2026-10-26 — Log Dose implementation boundary
- Approved Quick Log / Guided Log layout; first code pass uses one existing `doseModal` and single `#save` handler, no independent calculator or storage path. Guided stage navigation does not persist dose; preserve existing logic and user-entered values while changing stages. Do not conflate implemented mode switching with full approved quick-review parity: Quick separate review is not yet coded and must be validated before approval. Both themes use Soft Depth / Porcelain / Obsidian Precision.

## 2026-10-26 — Log Dose final confirmation requirement
- Every mode must explicitly reach Review before record Save becomes available. Step errors are visible and anchored near sticky footer. Preserve original validated Save logic; UI prevalidation for amount/date must not become a new independent inventory calculator. Quick uses 2 steps; Guided uses 3. User-approved visual direction unchanged. Audit checklist must be compact, avoid warped per-row controls.

## 2026-10-26 — Ledger truth and safe wording
- Render in-memory allocation rows in Review rather than copied DOM text; label as read-only preview and retain original save-time vial/stock checks. Never claim a blend is deducted until original Save validates it. Native unit conversion is required for each displayed vial allocation. Use 46px sticky actions and reduced-motion preferences.

## 2026-10-26 — Source identification in Review
- Show actual selected open vial ID (not generic `open`), identify prepared batch amount and count, display per-vial rows from the existing allocation records; never invent blend-specific deductions before authoritative save calculation.

## 2026-10-26 — Approved Goals header action and next design focus
- User approved moving Add Goal above goal cards after Plans subnavigation. Keep the current Goal wizard/editing logic, goals data and visual system; remove bottom duplicate only. Approved next design sequence: Research UI/UX audit and preview first; Shopping audit next. Do not treat visual discussion as release authorization. Research remains an existing queue with status, Intel, reason/notes and management; Shopping remains Needed/Ordered/Received with categories, quantities and goal links; retain all actions and data.

## 2026-10-26 — Approved Research and Shopping UI: single-chevron rule
- User approved refined Research card, and explicitly prohibited double chevrons (notes + Compound Intel). Research uses one right-pointing chevron only on Compound Intel; personal notes use a 44px labeled Show/Hide button with notebook outline icon and aria-expanded, no chevron. Keep research management ellipsis and original bottom action sheet; original compound picker, status, reason, goal, notes, edit/delete and Intel remain. Add Research and Add Item moved to top like Goals. Shopping keeps Needed/Ordered/Received and original add/edit/delete without new status automation.

## 2026-10-26 — Plans default and single Intel divider
- Approved by user: normal entry into Plans from More (or generic Plans quick action) defaults to Goals every time. Explicit Research Queue / Shopping List shortcuts and manual sub-tab switching remain functional. Research card has exactly one separator above Compound Intel, exactly one Intel chevron, and no notes chevron. Preserve all records and navigation destinations.

## 2026-10-26 — Research and Shopping form design
- User approved aligning the Add/Edit Research and Add/Edit Item modals with premium Nexus styling without adding wizard steps or modifying records. Keep both single-page; reuse original compound picker, values, field IDs, status options, linked goal/protocol choices and save handlers. Visible field labels, one header close action and one sticky Save primary action; no emoji category labels. User-approved one-chevron-per-Research-card rule and Plans→Goals default retained.

## 2026-10-26 — Stash parity polish implementation scope
- The existing Stash hierarchy stays authoritative, including active/frozen kits, open vial and blend math, prepared batches, history and deductions. Add/Edit Kit receives presentation-only header, associated labels, one sticky primary action, touch/focus and reduced redundant panel depth. Prepared list uses one outline chevron. Needs-attention actions gain a 44px minimum. Existing separate blend editor unchanged until source-faithful parity tests; never silently convert formats or fields.

## 2026-10-26 — User-requested Stash workflow redesign direction (design proposed, approval pending)
- User requests guided Add/Edit Kit similar to Log Dose (reduce scrolling), searchable compound combobox, Prepared Doses redesign, and complete Stash secondary-screen visual consistency audit. Proposed three-step Kit Details → Preparation & Storage → Review & Save. Existing blend editor must receive consistent experience without flattening component-level vial math. Do not alter inventory identifiers, existing vial accounting, prepared allocations, history or storage; no destructive migration. Proposal not yet coded or approved as exact interaction design.

## 2026-10-26 — Stash guided wizard approval boundary clarified
- Source audit found guided ordinary kit editor and searchable compound combobox already coded on draft PR #123 despite previous DESIGN ONLY handoff. Treat code as **draft candidate, not approved or accepted**; review exact interaction and validation before extending changes.
- Keep ordinary kit `#ssave` and separate blend-kit authoritative handlers, original element IDs, vial-count/strength edit restrictions, per-component accounting, review-only navigation and no intermediate persistence. Do not merge or deploy without explicit approval.

## 2026-10-26 — Approved compound selection visual for guided Blend Kit
- User selected dark screenshot style: labelled Compound field, selected value with a single chevron; an expanded bordered browse surface containing Search compounds input and vertically stacked matching choices. Retain type-to-search and keyboard/VoiceOver accessibility. Apply this pattern to ordinary and blend kit selectors as alignment work, not to reimplement calculation logic.
- Approved continuation of a 3-step guided Add/Edit Blend Kit presentation in PR #123. The original `#bk-save`, component composition, existing-vial locked ratio, historic allocations, and single physical inventory representation remain authoritative. This is approval to implement in draft, not permission to merge/deploy.

## 2026-10-26 — Guided blend workflow acceptance follow-up
- User approved the three-step guided Blend Kit workflow and the screenshot-style dropdown with embedded search. Current source `assets/js/03-nexus.js` already includes a three-step blend wizard and component dropdown search, preserving original `#bk-save` handler. Review uncovered two BAC inputs on new blends (`#bk-bac` and `#bk-bac-edit`) with potentially divergent displayed review/save semantics. Existing edit must preserve opened-vial ratios and historical allocations. Do not merge/deploy until targeted validation, UI acceptance, and full-app artifact inspection. Next action: reconcile BAC UI and test blend save and history at 320/390 light/dark.

## 2026-10-26 — Approved guided Blend BAC single-source interpretation
- A blend has one BAC-water-per-vial input in Preparation & storage (`#bk-bac-edit`), and final Review must display the exact value the existing authoritative `#bk-save` will persist for a new kit. The old duplicate new-kit `#bk-bac` field is removed. Preserve the existing composition and history protections. Code is draft; not release approval.

## 2026-10-26 — User rejected guided Stash UI, approved pattern reaffirmed
- Physical iPhone screenshots explicitly REJECT the current ordinary and blend kit UI. The source-faithful acceptance requirement is one searchable editable combobox per compound (type OR browse same field, no double native select), same stepper geometry as approved Goal wizard without redundant `1 / 3`, single sticky Continue/Back or final Save—not both, and *new blend open vial defaults false*. Match approved modal typography/safe-area and eliminate isolated blue text actions. Keep original inventory accounting and draft PR; new corrective code awaits visual/functional acceptance.

## 2026-10-26 — iPhone visual feedback overrides green CI screenshots
- User rejected detached blue Continue, double compound controls and poor step/content hierarchy. Source-faithful iPhone screenshots are design acceptance evidence; automated functional PASS is insufficient. Follow previously approved Goals hierarchy with one persistent modal header, one step label/progress bar, one strong sticky Continue/Save CTA and readable review rows; unique editable combobox instead of native+search duplicates. Blank/sealed default for new blend, preserve canonical handlers. User has not yet approved post-fix screenshots; PR stays draft.

## 2026-10-26/27 — Guided Stash design acceptance candidate, not production approval
- User's original screenshot complaints are addressed in draft source: consistent Goal-like three-step bar, no duplicated step counter, permanent Blend title and close, visible 48px purple Continue and final Review-only Save, native backing selectors hidden, full-width single editable compound combobox per blend component, unselected open-vial default. Verified browser screenshots at 390 dark/light and 320 dark Blend (artifact 12699630393). This is automated preview acceptance only; **user's physical iPhone signoff pending**. Existing inventory/save math remains canonical; no deployment permitted without explicit approval.

## 2026-10-26 — Approved Blend Kit one-row compound composition
- Each blend composition row displays editable searchable compound combobox, mg per vial and 44px remove on the **same horizontal line**, including narrow iPhone widths. Keep combobox sufficiently flexible to type and view options, mg compact, and custom Other field below only when selected. Layout-only; no changes to component math, saved records or ledger.

## 2026-10-26/27 — One-row Blend visual detail decision
- Required one horizontal row: editable searchable compound name, compact mg value, and 44px remove control. `269f468d` screenshots show aligned controls at 320/390 in both themes, but full compound search placeholder was clipped; shorten visible placeholder to `Search…` (draft `3bab1d9a`), keep accessibility name complete. Do not increase row width or stack mg. Acceptance contingent on latest screenshot and iPhone check.

## 2026-10-26 — Global scrolling principle and Blend sheet feedback
- User's actual iPhone preview screenshots explicitly reject dark rectangular footer backdrop, expanding in-flow compound results, and a flat verbose Review; require floating suggestion overlay (no added row height), clear visual component quantities, and footer visually continuous with sheet.
- **App-wide approved principle:** avoid nested scrolling inside modals, popovers or other windows. Long content must use one primary page-level scroll surface or be split into digestible steps; preserve keyboard focus, safe-area and fixed primary action. Do NOT globally disable overflow on existing forms: audit screen by screen and convert long workflows to full-screen editor where necessary; do not clip fields.

## 2026-10-26 — Blend editor uses mobile full-page editing surface
- To meet the app-wide no-nested-scrolling principle, prefer a full-screen mobile workflow for long guided Blend editing instead of a partial-height sheet with internal scrollbar. Keep one primary editing scroll surface, a sticky primary action, keyboard-safe suggestions that overlay without increasing form height, and iOS safe area support. Treat other modal conversions as a separate systematic audit; don't globally hide content or disable scroll.

## 2026-10-26 — Compound combobox type, suggestions, browse-all (USER APPROVED)
- One editable field allows searching, tapping for five quick alphabetical suggestions, and a **View all compounds** action opening a full-screen searchable library (one primary scroll only, no nested scrolling). Selection returns to the original form/step without clearing entered vials or mg. Native select remains authoritative backing control where legacy handlers use it. First rollout ordinary Stash Kit + Blend Kit on draft PR #123; broader Protocol/Plans/global picker standard approved in principle but needs per-flow implementation/QA.

## 2026-10-26 — Shared compound browser rollout implementation
- Approved quick five-result and full-library Browse All is now implemented in draft Stash single/blend editors, Protocol Stack and reusable Plans/Research/Protocol Idea compound multi-select. Existing selection arrays and route/goal/save handlers are authoritative. Browser returns to editor without a separate record write. Quick result lists must not scroll inside a scrolling window. Other compound filters are not automatically converted without separate audit.


## 2026-10-26 — Shared kit creation review and actions (user-requested)
- **Status:** Approved refinement, implementation on draft PR #123; not deployed or real-device accepted.
- Both standard and blend kit creation use a consistent three-step progress label, final step `Review & save`, review hero and two-column inventory/preparation facts. Blend additionally lists its compound composition; standard highlights its single compound and strength per physical vial. New-kit primary action uses **Save Kit** for both, while edits retain Save Changes.
- Continue and Save use one subtle primary lavender depth treatment with 16px horizontal footer insets; Back remains secondary. Avoid full-bleed bottom action backgrounds. No business logic or storage migration permitted for presentation consistency.


## 2026-10-26 — Unified standard/blend Add Kit UI, user-approved
- **Approval:** User approved the unified Step 3 review design in chat after comparing real iPhone screenshots of standard Add Kit and Blend Kit on Cloudflare preview. Approval is for UI/UX parity, **not** for PR merge or production deployment.
- Both workflows use `Step 3 of 3 · Review & save`, the same progress treatment, consistent heading, one unified review-card hierarchy and grouped `Inventory and preparation` details. Blends additionally show composition and total mg per physical vial; standard kits show the regular compound/strength information. Preserve each workflow's actual data semantics, validations, calculations, editing and vial histories.
- Use **Add to Stash** as the final primary CTA for both creation flows (do not use Save Kit for only one). Keep Back/Continue button hierarchy, 16px minimum horizontal sheet/footer inset on both sides and consistent touch targets. All wizard primary buttons should share purposeful styling; avoid inconsistent glowing/3D shadow only on the final CTA. Prefer clean lavender primary controls with legible dark text, pressed/focus/disabled states.
- User's real iPhone screenshots reveal different header spacing, step placement, review density, footer background, border/gradient, and nested-scroll indications across standard versus blend. Apply shared components/tokens rather than isolated overrides. Correct sheet-specific scrolling and keyboard/safe-area conflicts in this scoped UX parity task; **broader app-wide no-nested-scrolling audit remains separate unfinished work**.
- **Status:** design APPROVED; implementation and post-change device QA not verified. Protect all saved records, storage key, single and blended kit accounting; no destructive migration, merge or deploy without explicit authorization.


## 2026-10-26 — Approved preference and idea classification protocol
**Status: APPROVED documentation workflow.** Classify all newly captured Nexus feedback under three clearly distinct categories:
1. **Approved preferences / principles:** User explicitly approves a reusable design or interaction rule. Record date, scope, rationale, protected behaviors, and where else it should apply. Approval of a design is **not** authorization to merge or deploy.
2. **Ideas to explore:** Brainstorms, tentative likes/dislikes, potential enhancements, alternatives or unanswered questions. Record as proposed, with relevant screens and a next evaluation criterion. Do **not** present as approved, coded or scheduled.
3. **Implemented decisions:** Link exact code commit/PR, tests, source and deployment state. Do **not** equate coded with tested, merged, deployed or physical-iPhone accepted. Track those gates separately.

**Practice:** Capture the underlying rule behind specific screenshots and comments, not merely the one-off correction. Keep user wording where useful, explain trade-offs and superseded choices, and never silently promote proposals to approval or claims of implementation. Cross-reference PROJECT_STATE for active priority and RELEASE_HISTORY/REGRESSION for verifiable evidence. Existing historical entries are not presumed exhaustively recategorized.


## 2026-10-26 — Add Kit UX feedback: currency parity and required-field discovery
- **Approved direction (user visual feedback):** Standard and Blend creation should present consistent Continue/back/final-action insets and styling, including 16px horizontal space around footer buttons. Intro copy in standard Add Kit may remain near the top; do not move or delete merely to force parity. Blend uniquely requires composition; otherwise group equivalent kit details consistently.
- **Approved functional parity:** Blend Kit must allow selecting a currency like standard Add Kit. Both offer expanded available currency codes: CAD, USD, GBP, EUR, AUD, NZD, CHF, JPY, CNY, HKD, SGD, INR, MXN, BRL, ZAR; retain historical currency codes on editing. New kits default CAD. No exchange-rate conversions or changes to historical costs.
- **IDEA TO EXPLORE / SEPARATE FEATURE LOG:** User requested an app-wide **mandatory/required fields audit**. Audit forms screen-by-screen (especially Standard/Blend Kit) for essentials, clear optional labels, validation, visible required markers and inline error feedback. Define exact required fields and legacy edit/import behavior before implementation. Do not add mandatory validation across existing workflows without review/approval; preserve backward compatibility and existing stored records.
- **STATUS:** currency selector and UI styling coded on draft PR #123, pending browser/native iPhone checks. Mandatory-fields audit only logged, NOT approved field-by-field, implemented or deployed. Separate app-wide scrolling audit remains unfinished.


## 2026-10-26 — Standard/Blend Kit title typography parity (APPROVED)
- User compared actual screenshots: regular `Add kit` rendered as a small tracked/monospace label while `Add blend kit` used a prominent bold heading. Both are equivalent creation workflows and should use the same 20px/750-weight/1.25-line-height title hierarchy, normal letter spacing, matching 44px close controls, and 14px/700 step labels. Keep wording specific to kit/blend and retain standard intro at top as user accepted it. No data or inventory logic changes. CSS fix committed to draft PR #123 at `2852088a5f83e8312b6a6767dc2efdac0f62d1c7`. This is approved design, **not authorization to merge/deploy**.


## 2026-10-26 — User-approved optional kit test results and blend analytics discovery
- User requests **optional Upload test results** on **Step 2 · Preparation & storage** in both standard Add Kit and Add Blend Kit, ideally beneath Notes, with consistent UX. Existing code in `assets/js/03-nexus.js` already defines `nexusKitTestResultControl` and inserts it before the save action in both workflows, storing small attachments as `testResultAttachment` on kit records; do not create a second attachment system. Verify the attachment appears in step 2 after wizard DOM moves nodes, survives create/edit/export/restore, and is viewable later. PDF/JPG/PNG/WebP <=750KB currently supported; HEIC is not. Attachment storage limits and browser quota must be assessed before expansion.
- User approves the rest of the current kit layout; avoid unrelated redesign. After completing attachment QA, **next screen priority: Supplies**.
- **Future discovery, not yet approved for implementation:** Blend Composition & Dose Analytics should expose actual per-compound contributions from blend doses in relevant Stash, Log Dose, and history views. Audit current stored composition, recorded dose components and totals first; avoid double counting and protect historical logs. Do not conflate physical-vial deductions with per-component amounts.
- Mandatory-fields and app-wide nested-scrolling audits remain separate unfinished priorities.


## 2026-10-26 — Test results attachment visual correction (approved preview parity)
- User explicitly rejected the plain blue `Upload test results` link and oversized, dry explanatory paragraph: it did not match the previously shown polished card preview. Preserve the approved Step 2 location beneath Notes and optional behavior, but render a unified bordered, padded card in both Standard and Blend Kit with outline upload icon, `Test results` title, `Optional` pill, concise COA description, full-width `Choose file` outlined 46px action, and subtle concise file limit help. Selected files retain meaningful name/remove/validation feedback. Do not claim image HEIC support or server upload. Do not change record storage semantics or inventory logic.
- Draft PR #123 only, code `65ac266` and `7d36813`; CI/device acceptance pending. Supplies remains next screen after attachment QA. Mandatory-fields and app-wide nested-scrolling audits separate.


## 2026-10-26 — Kit attachment must be reopenable, not download-only (USER REQUIREMENT)
- User explicitly clarified the core reason to upload test results: **open and view the saved file later**. A filename/download-only Stash action was insufficient.
- Coded on draft PR #123: both Standard and Blend Step 2 attachment cards expose `View file` after selection, and saved Stash Kit details expose a `View file` action alongside Download. Shared in-app full-screen PDF/image viewer uses temporary local Blob URLs, native PDF frame or image display, close/return, optional download. Does not modify inventory, attachment record schema, history or storage.
- Preview supported PDF, JPEG, PNG and WebP only; unsupported/imported file blocked. No HEIC support or server upload. Browser runtime + native iPhone Safari PDF viewing/safe-area still acceptance gates, not assumed passing.
- After attachment acceptance, review Supplies screen. Mandatory-fields and app-wide nested scroll audits remain separate unfinished priorities.


## 2026-10-27 — Step 2 Kit/Blend consistency audit from physical iPhone screenshots
- User confirmed persistent unequal-looking Cost field widths and broader Standard vs Blend layout mismatch, asked assistant to enumerate actual differences and enforce consistency. **Approved reusable principle:** equivalent Step 2 input groups must use the same field order, paired widths, labels, input height, multiline Notes and actions, except truly blend-specific data. The user previously approved keeping Standard Kit's introduction at top, so do not remove it solely to make headers identical.
- Scope implemented on draft #123: Blend Step 2 now orders BAC+Expiry, Total Cost+Currency, Storage, Notes, Test Results, rather than Storage+Cost and standalone currency; grid uses `repeat(2,minmax(0,1fr))` shared with standard; cost+currency controls use equal width. Standard Notes is now multiline; both labels standardized to TOTAL COST (optional), STORAGE LOCATION, NOTES (optional). Blend open-vial checkbox styled as full-width selection. No change to underlying field IDs, values, validators or inventory mutation handlers.
- Required-fields audit and app-wide nested scrolling still separately unfinished. Physical iPhone acceptance of this exact UI pending; no merge/deploy approval.


## 2026-10-27 — Supplies empty-state UX (targeted design improvement)
- User identified Stash > Supplies as the next screen for review; screenshot shows a thin green dashed “+ Add Supply” button, weak floating empty-state copy, and excessive blank space. **User direction:** align Add Supply CTA and empty-state UI with the rest of the app, preserving existing inventory behavior.
- Targeted draft design implemented on PR #123: when no supplies exist, show a single compact centered empty-state card with outline inventory icon, short inviting title, purposeful explanatory copy, and one accessible lavender **Add supply** CTA. Once inventory exists, keep the same add action above the inventory list. No duplicate calls to action in the empty view; button ID `add-equipment` and `equipmentModal(null)` remain unchanged.
- Scope limited to initial empty presentation and CTA styling; no saved supply schema, consumption, forecasting, reconstitution, editing or delete logic changed. Await visual approval and current-head CI. Mandatory-fields and app-wide nested-scroll audits remain separate unfinished priorities. No merge or production deploy authorization.


## 2026-10-27 — Supplies form and populated-card visual alignment (user approved continuation)
- User approved Supplies empty-state direction and explicitly requested continuing to the **Add Supply form and populated Supplies cards**. Preserve current equipment types, pack units, open/sealed state, BAC water use-by, consumption forecasting, history, restock and editing semantics.
- Draft PR #123 UI work: Add/Edit Supply heading brought into shared 20px hierarchy, create action `Add to Supplies` / edit `Save changes`, lavender primary actions, equal-width paired fields, 48px touch controls, multiline Notes, existing unit/status fields and logic preserved. Populated supply cards receive unified rounded surface, outlined secondary Details and lavender primary action, consistent spacing and accessible focus treatment. No destructive data changes, nor release approval.
- App-wide mandatory-fields and nested-scrolling audits remain independent priorities. Historical kit iPhone keyboard/attachment acceptance still outstanding.


## 2026-10-27 — Wizard navigation and first-dose Today principle (user requested)
- User approved investigating/fixing Today-versus-active-Protocol first-dose visibility, then upgrading Protocol and Goal wizards together. Design System 2.0 navigation standard: **Back** for prior step, **Continue** for advancing intermediate steps, explicit final actions (Save Draft, Activate, Save changes/Add Goal). Do not mix “Next →” with “Continue” for equivalent navigation.
- An active protocol's scheduled first occurrence should be visible on Today even before any logged dose, if due on that date; no fabricated dose record or premature inventory deduction. Future-start, paused and wrong-weekday protocols must not generate a due-today item. Use canonical occurrence logic; verify edge cases before release.
- Protocol Schedule uses labelled groups and touch-friendly controls; Goal's optional target date is visibly labelled and Check-In connection shows an honest empty state when no observed symptoms exist. Preserve all choices and existing save/data mapping. This code is **draft pending QA**, not a released/fully accepted design.


## 2026-10-27 — First-dose UX confirmation (draft QA, not deployment)
- Preserve the decision that Protocol activation may generate scheduled Today occurrences before the first administration is recorded. The new test fixture verifies an active scheduled first dose is displayed without logging it, while pause/future/wrong-weekday cases remain absent. An automated PASS does not imply medical advice, a dose taken, a physical-device PASS, or authorization to deploy.
- Maintain the unified Back/Continue convention and clearly labelled date and schedule inputs across Protocol and Goal; obtain visual acceptance before calling both wizards fully complete.


## 2026-10-27 — Goal status should be editable without reopening full wizard
- User requested quick Goal Planned → In progress changes from the ellipsis action sheet. Use four explicit actions with persisted canonical statuses `planned`, `active`, `paused`, `completed`; display `active` as “In progress” in this context, without renaming saved values. Only mutate the selected goal's `status`; never cascade to linked Protocols or dosage history without separate approval. Keep Edit/Delete available; use shared lavender DS2 visual treatment. Implementation is draft pending device/CI acceptance.

- Approved audit direction (2026-10-27): Protocol `Ready for first log` is informational rather than success; avoid neon green. Use neutral title text and shared lavender CTA in both themes, without changing status semantics or log action. Implementation draft pending visual/contrast QA.


## 2026-10-27 — Today header grouped controls (draft design decision)
- Group existing Needs Attention bell, Profile and light/dark theme toggle on one aligned Today header rail, replacing separate top-row/Profile placement on Today only. Retain icons, action handlers, alert badge, profile update dot and non-Today header; do not duplicate actions. Three 44×48px touch targets, safe responsive spacing, outline/focus and accessible labels. Avoid touching schedule/dose state or storage. Approval remains subject to visual iPhone review.


## 2026-10-27 — Dose Review source labels and observations disclosure
- Present *readable source identity first* in Log Dose Review (compound name, vial size/remaining, prepared-dose description), while retaining exact kit/vial and multi-source IDs in an opt-in disclosure for auditability. Never suppress source traceability or change which source is deducted. Explicit dose confirmation continues to invoke original validation/allocation/save code; entering Review is read-only.
- Keep Observations optional and progressive (collapsed in Quick Log, expanded when editing existing record) so symptoms, notes and escalation remain available without extending the default form. Don't lose entered observations when changing Quick/Guided mode or navigating steps. Approved as part of DS2 continuation, pending device/browser acceptance.


## 2026-10-27 — Supplements and Stash details DS2
- Remove the legacy `Import from Notion` canned supplement action from the public-facing Profile screen. Never delete an existing supplement or historical supplement log as part of removing the importer. Allow a new supplement to be created in the daily Supplements logging sheet, even with an empty catalogue; adding the name saves it to the catalogue and selects it, but recording it as taken still requires the existing explicit Save supplements confirmation.
- Apply DS2 lavender/neutral hierarchy to Profile's Add, align Stash opened-vial status next to its vial title and constrain Prepare Dose source amount controls without changing allocation/reconstitution math or logging behaviour. Design remains draft pending browser and physical iPhone review.

- Supplements inline creation must also work in Daily Check-In, even when catalogue empty. New catalogue name is selected in unsaved Check-In draft; existing Check-In Save remains the only path recording day-specific supplement use. Historical logs preserved.


## 2026-10-27 — Supplement search-first ordering and readable dose sources
- In Check-In and Supplements logger, searching/browsing and selecting is primary; new supplement creation is fallback BELOW Browse/results and Selected today, not interposed between search and results. Retain search-as-you-type, multi-select, empty catalogue creation and date-specific history.
- Log Dose editable source rows should never display a long numeric Kit/Vial ID as their primary label. Use compound + Vial sequence and open/finished status; preserve authoritative internal IDs in an optional collapsed disclosure labelled `Source identifiers` for support/traceability. Do not modify allocation IDs, math, source selection, dose confirmation or deductions. This addresses user-submitted physical Safari screenshot, pending acceptance.

- If multiple kits of one compound exist, distinct human-facing kit ordinals (`Kit 1`, `Kit 2`) are needed in addition to vial sequence; neither ordinal replaces persistent IDs. Technical IDs in disclosure must explain why they exist. Never use bare timestamp-length IDs as user-facing kit labels.


## 2026-10-27 — Unified supplement combobox / source identifiers / observations (draft implementation)
- User-approved targeted direction: one search-and-select multi-select for supplements with explicit Add “name” in unmatched results; remove redundant standalone Add input. Catalogue creation selects only the current unsaved entry and **must never log taken** until separate Save. Preserve date-specific history and duplicates by case-insensitive matching.
- Technical kit/vial identifiers are disclosed in a full-width row below source action controls; underlying authoritative IDs, allocation and maths are unchanged. Human-readable kit/vial labels remain primary.
- Observations is a separately labeled optional collapsed section in Log Dose; symptoms, intensity and notes remain available, independent of dose save. New mandatory wizard step is NOT approved. Physical iPhone acceptance pending. Draft PR #123 must not merge or deploy without explicit authorization.


## 2026-10-27 — Reaction vs Check-In architecture APPROVED, partial implementation
- User-approved direction: Log Dose captures administration facts only. Separate optional Record Reaction captures an event observed at/after a dose (actual observedAt and recordedAt, intensity, note), linked to persistent dose ID. Daily Check-In remains the place for delayed or ongoing experiences such as perceived sleep, appetite, energy and recovery. Never infer a specific compound caused a symptom or outcome solely from temporal association.
- Protect prior dose symptoms, notes, escalation, history, backups and inventory. Legacy observations are not auto-migrated or deleted. A dose can have multiple reaction events, and a reaction must not deduct inventory or create an additional dose.
- **Approved target:** Record Reaction from dose detail and saved-dose action menu, optionally after save, including hours/days later. **Partially coded** access from saved-dose Edit; context menu and after-save invitation pending, as are reaction edit/delete design and device acceptance. Keep PR #123 draft, unmerged, production unchanged.


## 2026-10-27 — Timed Record Reaction prompts for future native iOS/Android (USER-REQUESTED DIRECTION)
- After a confirmed and saved dose, offer an opt-in delayed notification inviting the user to record a reaction. This is a **reminder to observe**, not a claim that the compound should cause an effect. Notification opens Record Reaction pre-linked to the exact persistent dose ID. Do not require reactions to complete a dose or edit inventory when a reaction is saved.
- UX proposal pending timing/default approval: enable notifications contextually and only with explicit platform permission; suggested scheduling presets 15 min, 30 min, 1 hour, next day and custom per-compound/user setting; optional no prompt, snooze and dismiss, quiet hours and notification grouping. Keep a persistent one-tap Record Reaction action on Today/saved dose; reminders cannot be the sole access path. Avoid displaying sensitive compound names on lock screen by default; users may opt in to descriptive labels.
- Native iOS should use device local notifications, Android should use the platform's scheduled notifications with runtime notification permission (and avoid restricted exact-alarm permissions where not necessary). Reschedule or cancel pending reminders on edits/deletions; prevent duplicate notifications; account for time zones, device reboot and app data restore. Native scheduling not implemented in web PR #123.
- Current web/PWA is a separate capability: iPhone web push requires a Home Screen web app and server push; no assumption that closed Safari can run a client-only timer. No remote notification endpoint or production notification permission introduced. **Status: proposed native feature specification; not coded, QA NOT TESTED, deployment NOT AUTHORIZED.**


## 2026-10-27 — Today navigation: Completed replaces redundant Upcoming (USER-DIRECTED, CODED ON DRAFT)
- The top schedule filter becomes **Today · Active · Completed · All**, keeping plus/Add distinct. User found top Upcoming redundant with the dedicated lower Coming up preview, which already links to Calendar for complete future dates. Today remains needs-action first plus its own Completed Today section; Active retains every active compound; Completed is only today's completed/taken or explicitly skipped occurrences, not historical records; All retains status filtering. Calendar and coming-up remain the future schedule access path. Existing recorded doses, source allocations and reaction history unchanged.
- Keep compound card design/actions consistent across view contexts. Completed cards retain direct Record reaction for a recorded dose. Change is approved as filter direction; physical iPhone UI acceptance still pending and PR #123 remains DRAFT/UNMERGED.


## 2026-10-27 — Post-dose reaction invitation and event management (APPROVED / CODED ON DRAFT)
- New single-compound Log Dose save displays an optional, skippable post-save invitation: **Would you like to record a reaction?** Not now closes it; Record reaction opens standalone editor linked to the just-saved dose ID. Invitation must not save a reaction or deduct inventory; no prompt when merely editing an existing dose. User retains manual Today/Calendar/History access. No timed browser notifications; native iOS/Android reminders remain future separate implementation.
- Saved reaction history displays Edit/Delete per event. Edit preserves event ID and original recordedAt, changes only label/observedAt/intensity/notes; Delete requires explicit confirmation and removes only the chosen reaction. Dose event, all other reactions, source allocations, history and vial balances preserved. No automatic migration. Physical iPhone UI approval pending.


## 2026-10-27 — Design System 2.0 unfinished work ordering (USER CORRECTION)
- Keep Profile/Supplements and Stash/Prepare Dose as OPEN user-directed workstreams, despite partially implemented source and earlier test coverage. Prioritize these before broad form/scroll consistency audits. No new green actions, Notion personal importer, clipped Stash pill corners, hidden source amount fields or detached opened-vial status. Preserve supplement history, vial math, source IDs and all saved records. PR #123 draft and unmerged until explicit release approval.


## 2026-10-27 — Whole-app DS2, accepted screens and future sprint retention (USER DIRECTED)
- User confirms Calendar, Protocol/Plans and Supplies are **okay for now**, so avoid unrequested redesign. Design System 2.0 must cover **every subpage** as well as primary tabs: especially Trends/Nexus/Insights, Profile/Settings/Supplements, More/Learn/Intel and hidden sheets. Use approved hybrid Soft Depth + Porcelain + Obsidian. Track all child routes in docs/design/DS2_SCREEN_COVERAGE.md; no implicit Done without acceptance.
- Put accessibility/VoiceOver, required fields, app-wide scrolling, typography, navigation, motion/reduced-motion and consistency testing **LAST** in the DS2 styling sequence; retain as tracked commitments, not discarded.
- Separate long-horizon product roadmap (core workflow design, onboarding, personalization, platform expansion to iOS/Android and future functionality) in docs/product/NEXUS_MASTER_ROADMAP.md. Do not overwrite with the current sprint. Screenshot shows squared selected Stash kit detail tabs: draft CSS repair 135848e and automated guard e97a2d5; native iPhone acceptance pending.


## 2026-10-27 — Future UX ideas captured; NOT APPROVED FOR IMPLEMENTATION
User asks to retain potential swipe left/right contextual actions (including swipe-to-delete), drag-and-drop, and a more capable Nexus Ask assistant with improved visual formatting, UI and UX. They are roadmap discovery ideas P-08/P-09/P-10, not a decision about which screens to change or an authorization for destructive gestures. Require preview and scope approval; use safe confirmations/Undo, accessible alternatives and prevent scroll conflicts. Preserve current DS2 priority, production data and existing app flows.


## 2026-10-27 user clarifies DS2 review scope includes subpages accessible FROM other subpages, not only tabs or More first-level destinations. Follow paths recursively to details, editors, sheets, confirmation and empty/error states. Source inventory 85a604a9; no implicit acceptance from shared CSS or overall CI. Keep earlier accepted screens stable, perform global polish last, no merge/deploy without approval.


## 2026-10-27 USER-DIRECTED BUTTON CONSISTENCY: audit every page, nested child, modal and action button against semantic hierarchy; arbitrary gradients/grey/lavender variants are not acceptable. Different appearance must signal a distinct role (primary progression/commit, secondary/back, danger/destructive, selection, disabled). Physical Log Dose screenshot provided; provisional CSS action-family normalization afced369, pending visual acceptance. Keep data logic and selected source calculations unchanged; verify 300mg dose versus 10mg remaining before allowing release. Global a11y/motion/type/scroll sweep last.


## 2026-10-27 UX consistency refinement: Initial Dose chooser Continue/Combo and Quick/Guided Continue/Confirm/Back must share consistent semantic action colours; scoped CSS d7a45b4b and afced369 provide proposal, pending screenshot and iPhone acceptance. Automated button inventory CI added a08f62f9 to reveal deviations before approving broader tokens. No assumption that a blue/purple shade difference indicates functionality unless documented.


## 2026-10-27 DS2 button visual proof: the same semantic primary fill #C6A6F2 is now applied to Today Log dose, Plans Add Goal, Stash Add Kit and Supplements Add; Log Dose chooser/step primary family aligned. Danger family differentiates destructive Settings actions from neutral navigation; full reset gets stronger red. Separate visual/semantic classification justified. Evidence 40618241161 computed styles and screenshots; native device acceptance pending. Keep nested modal confirmation and inventory validation separate from button visual proof.


## 2026-10-27 DS2 action semantics clarified by real rendered child screenshot: Add Kit wizard Continue advances flow and is a primary lavender CTA; Trends Pattern Explorer/Symptom Timing Done merely dismisses read-only information and is neutral secondary. Implemented as CSS-only 42560603, pending exact-head evidence. Import Backup invokes native file chooser, so browser modal screenshot is not the right verification; requires dedicated file selection/confirmation test with isolated backup fixtures.


## 2026-10-27 — DS2 button role rule reaffirmed by user screenshots
Primary Continue, Save, Confirm Log, Add to Stash, Record/Save reaction uses a coherent solid lavender action treatment unless semantics differ; do not vary gradients arbitrarily. Neutral secondary Back/Cancel/informational Done; destructive danger red; selection/disabled have distinct states. Protocol 'Ready for first log' is context not success status, so mint-framed compact CTA is redesigned to neutral vertically stacked card and full-width primary Log first dose. User request authorizes this focused Protocol change despite prior acceptance of other Protocol surfaces. No functional algorithm changes.


## 2026-10-28 — USER REQUIREMENT: blend kit action parity and component reporting
- User explicitly requires blend kits to expose the applicable management actions available to ordinary kits; missing `Log outflow`, `Finish this kit`, `Reopen kit`, `Add to open vial` (when physically valid), and constituent `Compound intel` are FUNCTIONAL GAPS, not acceptable intentional omissions. `Mark as premixed blend` is logically inapplicable to a kit already a blend. Do not wire blend menus to standard handlers without validating blend physical ledger, component proportions and historical records. Keep PR #123 draft, no merge/deploy.
- User additionally requests dose-level and aggregate constituent reporting: per-vial recipe, per-dose amount of each ingredient, cumulative constituent totals, reporting by period and blend, source-vial attribution, and clear difference between blend-wide inventory deductions and analytic components. UI destinations: blend Kit details, dose review/history, Trends/Insights. Do NOT create separate physical inventory kits or duplicate administered dose events.
- Current code evidence: `assets/js/03-nexus.js` blend kit records save `composition` [{compound,mg}] and physical vial mg; `assets/js/05-nexus.js` blend doses are recorded with isBlendDose/allocations and ledger consumption. Existing `docs/continuity/DECISIONS.md` 2026-10-26 calls broader composition analytics future discovery; THIS entry supersedes that approval-status description: now REQUESTED/REQUIRED, not verified implemented. Validate historic ratio snapshots and legacy-v2 kit migrations before calculating prior doses; display unresolvable history as unknown, never fabricate.
- Accepted kit layouts protected; use existing details panels/new child reporting surfaces. Target tests: 320/390 light/dark, multi-vial ratios, old composition edits, partial/whole outflows, idempotent ledger, reversals, insufficient stock, archive/reopen, historical reporting without double-count. Physical iPhone acceptance separate. Global polish LAST.
- ONE NEXT ACTION: implement blend-aware outflow/finish/reopen paths with fictional transaction regression first, then build and verify ingredient contribution reporting. Do not claim either completed until rendered tests pass.


## 2026-10-28 — Blend parity phase 1 code (DRAFT, QA NOT YET VERIFIED)
- User confirmed blend ingredient totals should appear in Trends and approved continuing implementation. On PR #123, `287e8ca4` adds read-only Blend composition & history cards in Trends, displaying saved composition and physical blend-ledger draw counts/total mg. It does NOT infer constituent exposure from unversioned historic recipes, write separate dose records, or modify inventory. Test `af2bab34` checks the section on 320/390 light/dark fictional browser states.
- Stash blend-menu parity begins with `d517cbe7`: blends now show Finish This Kit, and finished blends show Reopen Kit. `1ac22ae9` adds a blend-specific confirmation that records remaining material as outflow and retires physical vials while preserving original logs. `84a7d05c` adds fictional confirmation/cancel UI test, not the full commit/restore transactional test. No real data touched. **All code is unmerged and post-change test results pending**; do not treat as accepted.
- Required incomplete scope: Log Outflow and Add To Open Vial for blends with safe ledger semantics, per-vial composition snapshots, accurate per-component dose/time reporting, historical unknown cases, outflow undo and finish/reopen transaction regression. Do not use standard kit handlers blindly or double count physical stock. Full release DEMO/LIVE parity and physical iPhone acceptance outstanding. Global polish LAST.
- ONE NEXT ACTION: inspect latest nested/mobile/build QA, repair failures, add explicit blend finish transaction/idempotence and inventory integrity tests, then proceed to blend outflow and constituent analytics.


## 2026-10-28 — User clarifies Add to Open Vial means CORRECT FOUND REMAINING (blend)
- User explicitly corrected the interpretation: no physical substance is added or mixed; actual open-vial remainder is greater than expected. This supersedes prior mass-mixing blocker for this use case. Existing ordinary-kit `Add to open vial` wording remains unchanged; blend menu now says **Correct open vial balance** to avoid implying physical addition.
- `9602572c` implements explicit confirmed positive balance correction on the currently open blend vial with `balanceCorrections[]` transaction ledger, no sealed vial deduction, no component/dose event, and no changes to immutable vial recipe. `3f21ee05` exposes the action on blend menu; legacy-v2 path adjusts direct physical vial balance. Balance derivation counts active corrections only. `20efc274` adds fictional correction/consumption/reversal math checks.
- `76195155` and `ade739c0` add Trends blend period filtering (7/30/90/all) and administered-only versus all physical draws; contributions continue to require original vial composition snapshots, and old unverified histories are not backfilled. `6be513ee` adds fictional blend transaction matrix for rejection, valid outflow, finish and reopen preservation, without live data access.
- Latest source changes and new exact-source QA **NOT YET VERIFIED**; no production deployment/merge. Remaining risks: existing historical data lacking vial snapshots; blend transaction undo and reopened-state presentation; full iPhone 320/390 light/dark/keyboard acceptance, new LIVE/DEMO packaging, and analytics data parity. Test/inspect before claiming passes.
- ONE NEXT ACTION: read new CI workflow outcomes and screenshots, repair any failing transaction tests or source issues, then complete package QA and physical preview acceptance. Global accessibility/typography/scroll/navigation/motion LAST.


## 2026-10-28 — User iPhone screenshot: Trends blend detail routing + validation alert (DRAFT FIX)
- Physical iPhone screenshot showed selected blend (KLOW) rendered with separate full-width Blend composition & history cards rather than only compound-centric dose history, and `Log blend outflow` attempted 50mg with 48.50mg available showing a red `SCRIPT ERROR — send to Claude` banner. Overdraw rejection is expected; banner classification and outdated Claude wording are defects.
- `517f6a4d` separates normal `showErrorBanner` validation (inline alert within modal / toast outside) from `showScriptErrorBanner` for actual uncaught errors, removes Claude reference. `9ca4348e` hides standalone Blend Analytics section when compound selected and adds estimated per-injection ingredient values within selected compound Dose history, sourced from dose allocations + locked physical-vial composition only. Missing trusted snapshot explicitly shows unavailable; old dose history unchanged. `a9010959`/`c48b92aa` add selected-blend route regression fixture; no production writes.
- This is CODED, **new CI/screenshots and physical retest NOT VERIFIED**. The current injection-level display is inside selected compound's Dose history, not yet a full replacement of all historical detail screens. More holistic Trends IA to be revisited after tests, without altering accepted parent layouts.
- ONE NEXT ACTION: inspect latest nested/browser/mobile CI and actual selected-blend screenshots; fix regressions. Verify validation warning stays in modal, no Claude copy anywhere in source. Preserve PR #123 draft, production untouched, no merge/deploy. Global polish last.


## 2026-10-28 — Explicit assistant/user action ownership in every Nexus update (APPROVED)
- Every progress, QA, design and release response must clearly distinguish **What I'm doing / What I'll do next (assistant-owned)** from **What I need you to do (user-owned)**. Never phrase an assistant's next task as if the user must initiate it; if no user action is needed, explicitly state **Nothing needed from you right now**. Use **Decision needed from you** only when approval or a choice is genuinely required. Label planned, coded, tested, verified, and deployed distinctly.
- For release gating, assistant owns GitHub checks, code, artifacts and automated browser testing; user owns physical iPhone hands-on acceptance and explicit approval to merge/deploy. Don't request repeated confirmations or imply background execution without automation.


## 2026-10-28 — User REJECTED inline blend injection ledger design; replacement PREVIEW REQUIRED
- Physical iPhone screenshots reject `Blend ingredients by recorded injection` as long repeated text on the selected compound Trends parent page. Also reject small Dose history heading and repeated 'unavailable' message under each injection; information belongs in dedicated `Explore dose records` child detail, with a scannable chart, date/range exploration, selected injection and ingredient contribution details. Parent selected compound should have a concise preview/summary and prominent link, not another 80-row ledger. Treat old inline approach as superseded; preview new child screen before redesign implementation approval, preserve accepted parent layouts otherwise.
- Current source `assets/js/09-nexus.js` 168-190 requires `dose.allocations[]` linking to a specific `kit.vials[].composition`; `kit.composition` displayed correctly in Stash is a CURRENT RECIPE, not proof of original composition for every historical vial. Source `assets/js/09-nexus.js` history does not currently backfill older records. Do not silently infer retroactive per-injection totals or rewrite history. Investigate historical dose/kit links and offer an explicit user-confirmed vial/period recipe attribution workflow with evidence and previews; show one summarized provenance warning rather than repeating unknown per row. No data migration approved.
- New UX proposal status PROPOSED/NOT IMPLEMENTED. No merge/deploy. NEXT ASSISTANT ACTION: create interactive child-screen proposal and inspect matching storage/mapping code, then implement only after approval. USER ACTION: review/approve proposed layout and any retrospective attribution separately.


## 2026-10-28 — User-approved chart-first blend explorer + opt-in historical reconciliation
- User APPROVED replacing the rejected inline 80-row ingredient ledger with a dedicated chart-first `Explore dose records` detail surface: period filters, recorded dose trend, selectable dated injection, and ingredient breakdown in selected detail. Parent compound history must remain compact; user requested a narrative from older blend records, including ordinary kit later marked as premixed blend.
- Code: `b63497ca` adds per-dose attribution resolver and explicit date-scoped historical recipe review/confirmation saved as `kit.blendHistoryAttributions[]` only after user approval; original dose events/allocations and physical inventory are not mutated. `f80f9e54` removes huge parent ledger and adds chart-first selected-injection explorer with a reconciliation entry. `d768390b` fixes date-range inclusivity and permits a previously allocated single legacy vial to use a confirmed recipe where physical vial snapshot absent. Saved-vial snapshot still takes precedence. Histories with ambiguous multi-vial attribution remain unknown; inferred values labelled **user-confirmed**, not laboratory-verified.
- Test `bc7deed1` updates nested suite to check compact parent, chart-first modal, selected injection ingredient values, 320/390 light/dark, and no overflow. **New post-change CI and physical Safari not yet verified**. Future regression needed for historical attribution confirmation, cancel, non-overlap, linked/unlinked legacy doses, and persistence; no destructive migration authorized.
- Existing production main untouched, PR #123 stays draft, no merge/deploy. Exact-source LIVE/DEMO artifacts and physical iPhone acceptance for this change INCOMPLETE.
- ONE NEXT ACTION (ASSISTANT): verify new CI, inspect chart-first screenshots and add isolated reconciliation regression; remediate failures. USER ACTION: nothing now; preview acceptance and historical confirmation will be requested when candidate passes.


## 2026-10-28 — APPROVED: chart-first blend dose explorer and historical reconciliation
- User explicitly APPROVES chart-first Explore Dose Records child view, selected-injection ingredient breakdown, compact parent compound card, and historical blend reconciliation. This supersedes repeated inline injection list. Maintain one physical injection as one dose; ingredient contributions are derived components, not extra administrations.
- Support legacy ordinary-compound kits converted later into blends via Stash. Reconciliation must map historical doses to actual kit/vial/date ranges, preserve original ledger and amounts, show evidence/confidence, request user confirmation for ambiguous composition/period, and keep an audit trail; never silently apply current recipe retroactively. Permit correction/reversal without destructive overwrite, avoid double-counting in Trends, and distinguish measured/recorded vs estimated. Protect localStorage and backups. Approved direction is not blanket permission to overwrite historical records.
- User explicitly wants a narrative over time: chart total blend doses and ingredient contributions, with filters and an inspectable injection detail; provenance warnings concise and contextual. Keep PR #123 draft and production unchanged until separate merge/deploy approval.


## 2026-10-28 — Physical iPhone UX feedback: redesign SECOND ITERATION (user direction, preview pending)
- User rejects horizontal date-pill scrolling within Explore Dose Records as clunky. Prefer a chronological date list / date rows, tap a date to drill into that injection's estimated constituent amounts (one additional tap acceptable); keep chart and date navigation legible without a horizontally scrolling selection rail. Review before shipping.
- User wants constituent compound names (GHK-Cu/KPV/TB-500/BPC-157 etc.) navigable to Intel and an aggregated compound history view that includes contributions from blends, explicitly labeled 'from KLOW/Deadpool'; distinguish independently administered doses from derivative ingredient contributions to prevent double counting. Current separate Blend composition & history at bottom of Trends is considered redundant/unhelpful; move to relevant compound/detail flows or remove in proposed design.
- Navigation defects reported on physical Safari: selecting a compound scrolls into middle/down instead of starting at top; leaving/reopening Trends or refreshing retains last `_nxHistorySelected` instead of resetting to Trends home. Source `assets/js/12-nexus.js` uses `renderBody()` then `#nx-compound-library?.scrollIntoView()` which is absent on selected screen; fix navigation ownership and reset selected route on new Trends tab entry, while preserving temporary in-flow back behaviour.
- Design-system issues: `Explore symptom records & compare periods` uses a forward arrow, inconsistent text size/hierarchy with related accordion rows and standardized chevrons; historical-attribution review buttons are neutral/blue rather than aligned with DS2 button roles. Correct by semantic roles; no unrelated global polish.
- User wants reconciliation accessed as one 'Review full historical records' entry point, auto-detect dated candidate records and preview summary/ambiguities; avoid requiring manual date-from/date-to as default. Require explicit confirmation per plausible historical formulation/period, and preserve auditable reversal. Never automatically rewrite all 41 historic doses from today's recipe.
- Status: UX DIRECTION CAPTURED, NEW SCREEN DESIGN PROPOSAL NOT YET ACCEPTED/IMPLEMENTED. Do not undo currently functioning features until replacement preview accepted. Maintain PR #123 draft, production unchanged.


## 2026-10-28 — APPROVED: compound drill-down navigation with distinct Intel action
- Approved flow: **Trends → Compound History → Select compound → Explore Dose Records → Tap dated injection row → Injection Details → Tap ingredient → Ingredient Compound History**, where **Intel** is a separate clearly labelled action from that compound-history screen (not an automatic substitution for history). Support direct doses and labelled derived contributions “From KLOW/Deadpool” without duplicate administered events.
- Child screens start scrolled to top, use clear Back destination; entering Trends fresh or after refresh starts at Trends home, not last selected compound. No horizontal date-pill carousel. Blend history reconciles through a single whole-history review entry point, with user confirmation for ambiguous historical provenance; original records never overwritten.
- This approval is for navigation and information architecture, not permission to merge/deploy or destructively migrate saved data. Preserve accepted other layouts and current functionality; implementation and real-iPhone verification pending. Global polish remains scheduled last.


## 2026-10-28 — Trends navigation consistency (IMPLEMENTED ON DRAFT; pending iPhone acceptance)
- Adopt one local Trends navigation grammar: right-aligned 18px outline chevron means moving into a destination/detail; left-aligned outline back chevron means returning; icons and labels are vertically centred on at least 48px targets. Do not use alternating text glyphs (`›`, `→`, `‹`) for equivalent drill-down actions.
- Ingredient History has two separate full-width secondary actions, ordered Back to injection/compounds and Compound Intel, rather than a half-width text Back competing with a prominent purple CTA. Remove duplicate links to the same ingredient history from a compound card. Based on user's physical iPhone screenshots and request for consistent alignment, pending retest; global design-system polish remains last and accepted Calendar/Plans/Supplies are unchanged.


## 2026-10-28 — APPROVED: Compact Intel replaces full-width Ingredient History actions
- User explicitly selected **Compact Intel** instead of full-width footer buttons, then reviewed the updated Cloudflare draft on physical iPhone and responded “perfect looks good”. **Approved design**: Back to injection/compounds as subtle, left-aligned text navigation with left chevron; Compound Intel as a compact outlined right-aligned action with right chevron in the same horizontal row. Preserve at least 44px touch targets and clear baseline/spacing at 320 and 390px, both themes. Two equally sized summary cards; preserve source and history navigation. This **supersedes** the 2026-10-28 earlier full-width stacked Back and Intel footer decision in this file (retain old entry as historical).
- Current draft SHA `50eb4faa`; compact layout regression succeeded in #40770526500. Approval applies to this visual design only and does not authorise PR merge, production deployment, data migration or wholesale design revisions.

## 2026-10-28 — Historical composition and reporting safeguard
- **Status:** existing user-approved preservation principle; targeted engineering correction CODED, QA pending.
- Ingredient History must derive contributions from saved vial composition snapshots or uniquely user-confirmed date-bounded historical recipes, not filter older dose records through today's kit ingredient list. Report user-confirmed provenance without pretending independent verification. No destructive retrospective edits, attribution auto-confirmation, dose-event rewrites or physical stock migration. Commits `21ac2094`, `3ca0f351` on draft PR #123; release approval NOT granted.

## 2026-10-28 — Mandatory explicit next action and user action in every Nexus response
- **User-directed non-negotiable communication rule:** Every Nexus development response, including Session Brief, milestone/progress update, answer to a product/design request, and Session Completion Report, must explicitly state **WHAT I WILL DO NEXT** with specific work/actions, and **WHAT I NEED FROM YOU** with an exact requested action and reason. When no user action is needed, say exactly **Nothing needed right now.** Do not bury either requirement in narrative or omit them because the answer is brief. Never imply background work or deployment approval. Include these headings in future chat handoffs and response templates.

## 2026-10-28 — What's New publication gate and history accuracy
- User requested reliable release-triggered What's New and thorough chronological update history. Only the generated `NEXUS_RELEASE` publication status may trigger an automatic announcement; draft/unverified code remains silent. Manual App Updates reading never acknowledges a release or writes main saved state. `Later` defers to a future session; `Got it` acknowledges that version independently. Historical `CHANGELOG` entries without verified publication metadata are explicitly labelled **Earlier update notes**, never misrepresented as independently verified production releases. Pending: migrate authoritative historical releases into the manifest once exact publication provenance is verified, not invented. No production merge/deploy without approval.

## 2026-10-28 — Published release history archive is canonical
- Use `release/published-history.json` for independently verified older published releases, compiled into runtime and in-app generated notes by `tools/generate-release-notes.mjs`. Include documented version, date, actual source commit, verification evidence, user-facing changes and data impact; never infer draft/merged-only candidate was published. Keep earlier `CHANGELOG` notes visible but label as older notes with no independently verified publication provenance. The current release must be `published` in canonical `release/release.json` (with deployment evidence) to trigger a notice. Preserve old localStorage and never silently acknowledge based on reading history.

## 2026-10-28 — What's New historic presentation and Store-launch proposal
- User feedback after 8/8 real iPhone preview checks: unify legacy emoji and new plain note rows; standardize public semantic versions; clarify why automatic popup does not display for unpublished preview. Implemented draft preference: icon-free text hierarchy for all What's New entries; verified publications display canonical v0.x.y-beta, earlier raw CHANGELOG numeric indices labelled Update #N in a collapsed Earlier development notes archive, explicitly NOT certified public app versions. App Updates explains published first-launch and Later/Got it rules. Preserve historic source records; no deletion. **Proposed for App Store (not approved):** keep internal history in repository but present a curated public release history/onboarding notes in the consumer build, not dozens of pre-store beta development entries. Do not destructively delete notes without separate user approval.

## 2026-10-28 — What's New visual acceptance and release-update requirement
- User accepted the new icon-free, consistently versioned What's New history on a physical iPhone. Treat **visual presentation approved**, not approval to merge, deploy, remove early history, or evidence that automatic popup was seen. A draft `unverified` manifest correctly prevents automatic popup. Existing fictional isolated browser QA covers simulated published release.
- Durable release discipline: each user-facing production deployment must have a curated and synchronized canonical manifest and verified publishing follow-up. The current generator synchronizes notes **only after manifest content is supplied**; it is not an autonomous release-changelog writer. Full procedure at `docs/product/WHATS_NEW_RELEASE_PROCESS.md`. App Store public-history curation remains proposed; do not delete archived beta notes without separate decision.

## 2026-10-28 — Strict stale-release-note CI gate, no automatic false publishing
- Approve principle of enforceable release-note readiness without fabricating human-authored release notes. Draft PR checks may warn on unchanged release version/notes, whereas release/main CI fails if user-facing application files change with no new version and notes; checks are against previous Git source, not a calendar timer. Maintain publication `unverified` until separately approved and independently verified live deployment. Script `tools/check-release-readiness.mjs`, wired to `.github/workflows/nexus-release-validation.yml`. This is an engineering safeguard, not proof that Cloudflare could not deploy a failing build or that changelog covers every feature; human review and host parity remain gates. User-approved Calendar/Plans/Supplies/What's New designs unaffected.

## 2026-10-28 — Prepared-batch deletion must fail closed on missing exact source
- Preserve prepared batch and source allocations if an unused prepared dose explicitly references a kit or vial absent from current inventory; do not silently delete it or guess a replacement vial. Show error prompting review. Do not retroactively rewrite historical records. Retain legitimate legacy source fallback only where the record does not contain a usable explicit vial ID. Implemented as draft candidate `4968983c`, subject to full fictional and iPhone regression acceptance before any release.

## 2026-10-28 — Legacy prepared attribution must not guess an active vial
- User-directed safety constraint: preserve historic prepared doses and associated stock; do not silently credit a currently open vial when the old record lacks exact original `vialId` or allocations. Draft candidate `0ad1f6cb` blocks ambiguous unused prepared-batch deletion with visible warning, retaining old records for future source reconciliation and preserving explicit-linked paths. This narrows the earlier legacy fallback deliberately; no implicit retrospective auto-assignment, destructive migration, production merge or deployment approved. Test `af1b789b` pending CI and physical Safari acceptance.

## 2026-10-28/29 — User accepts isolated iPhone orphan-source warning UI
- User reported 12/12 PASS on physical iPhone fictional historical prepared-dose blocked-deletion preview, including modal fit, legible warning, cancellation, preserved batch and vial balances, light/dark. Treat as acceptance of **this tested safety interaction**, not blanket DS2 release authorization, clinical accuracy, VoiceOver signoff or permission to merge/deploy. Preserve fail-closed behavior and historical records.

## 2026-10-28 — Profile/Settings fresh-entry navigation and Compound History scrolling (ACCEPTED, NOT RELEASED)
- User approved Profile/Settings opening the overview on fresh entry through main navigation; normal Back within Settings remains intact. This is a view-state reset, not browser reload, storage reset or destructive migration. Implemented `441d22a0`.
- User accepted the Compound History single-scroll sheet and bottom actions on physical iPhone (4/4 focused test including Profile/Settings); implemented CSS fix `fb601b97`. Preserve single primary vertical scroll per sheet where practical; do not assume PWA/Capacitor packaging fixes nested scrolling automatically.
- These approvals are scoped to the tested interactions and do not authorize merging/deploying PR #123 or revising accepted Calendar, Plans and Supplies designs.


## 2026-10-29 — Administration units and deferred discovery UX reaffirmed
- Preserve per-dose mg/mcg display choice; normalize mass arithmetic to mg (250 mcg = 0.25 mg), retain the selected display unit with the record. IU is biological activity and MUST remain separate unless a verified product-specific potency conversion is explicitly available; never infer universal IU-to-mass conversion. This is an approved requirement, not proof of implementation.
- Existing historical blend reconciliation remains protected. Show its entry point only in eligible compound empty-history contexts; attribution must never fabricate a new dose or deduct physical stock a second time.
- Defer interactive body map to a later UX sprint; require accessible text alternative and simple regions before fine left/right granularity.
- Consider floating Log Dose only on Today and selected tracking pages after safe-area, keyboard, bottom-nav and sticky-action collision tests; no globally persistent FAB approved.
- Atomic transfer and source-integrity work remains higher priority. Do not merge/deploy PR #124 without explicit approval.

## 2026-10-29 — Administration-site depth, method controls, and separate formulations
- Restore granular SubQ site positions (upper/lower left/right/middle abdomen, left/right limbs and other previously available regions) and separate named IM regions. Preserve legacy site labels during edits; do not rewrite historical doses.
- Preferred design direction for review: six 44px+ method buttons in a 3×2 segmented grid (SubQ, IM, IV, Oral, Nasal, Topical) rather than another dropdown; this is a **preview direction**, not an approved major redesign or implemented control.
- Supply identity must include **formulation and physical container**, not just compound name: e.g. the same compound as an injectable vial, a nasal preparation/bottle and oral capsules must have individually selectable, non-fungible stock pools. Do not treat capsules as vials or infer mg-to-capsule or nasal-to-injection conversions. Preserve original kit IDs and historical allocation references.
- Block dose saves if requested route/formulation lacks an eligible explicit stock source. Do not silently substitute a vial, bottle or capsule; keep separate active containers and transactions.
- Real transfer controls remain disabled pending coordinated persistence and full CI verification. No merge/deploy without approval.


## 2026-10-29 — Approved administration selector
- User explicitly approved the 3x2 administration method button layout with grouped detailed site buttons (SubQ, IM, IV, Oral, Nasal, Topical). Approval applies to the selector UI, **not** merging/deploying PR #124, not a capsule data migration, and not enabling transfers. Preserve historical per-dose site text and granular left/right site positions.


## 2026-10-29 — Combo Dose symptoms removal reaffirmed
- User confirmed symptoms must be absent from Log Combo Dose, matching the regular Log Dose simplification. Do not show a symptom picker or capture temporary combo symptom selections when saving new combo entries. Never delete or rewrite historical dose symptoms or Check-In data. Preserve date/site/notes, multi-compound amounts, favourites, inventory debits, and dose history.


## 2026-10-29 — Separate formulation inventory implementation boundary
- Non-destructive formulation-aware Stash inventory may be added as new records separate from existing vial kits. Capsule bottles track count and labelled mg per capsule; nasal bottles track remaining mL and known mg, with mg-per-spray unset absent verified conversion. All record IDs and existing vial histories remain unchanged.
- Adjustment controls must audit before/after balance, never fabricate an administration or deduct a separate vial. No implicit conversion/migration from old supply records. Explicit route-specific Log Dose deductions and physical transfer controls are not authorised by this inventory-only work; preserve transfer safety gate.


## 2026-10-29 — User rejected standalone formulation Stash UI; site picker correction
- User explicitly rejected separate Other formulations, + Capsules and + Nasal bottle cards as the inventory information architecture. **Do not treat that design as approved or merge/release it.** Required direction is KIT-FIRST: physical kit/package is the parent; individual vials or containers and their intended method belong to that source. One kit may have separately intended injectable/nasal vials, while capsules/raw/topical products need appropriate kit types. Avoid falsely linking unlabelled previously saved formulation records to a specific physical kit. Preserve all existing records.
- User explicitly corrected Log Dose: ONLY administration METHOD uses the 3×2 buttons. Administration SITE is one detailed native dropdown, preserving previous site text on edit. Nasal explanatory message appears only while Nasal selected and clears on exit; no persistent global warning from merely selecting a method.
- Kit-centric flow is a MAJOR redesign requiring in-chat preview and product acceptance before replacing accepted Stash kit flow; no transfer, route recategorisation or implicit vial conversion until ledger safety fully tested.


## 2026-10-29 — Approved single Add Kit entry, five product forms
- User approved ONE existing Stash Add Kit action leading to a card/button choice: Vials, Capsules, Raw Powder, Topical, Nasal Spray, with short explanations. SLU-PP capsules are a normal capsule package, not fake vials. No independent +Capsules/+Nasal buttons or Other formulations section.
- Purchased nasal spray can be entered as its own physical kit/package. A nasal preparation made from a vial must instead identify a specific source vial in its parent vial kit and use separately validated transfer accounting; intent selection alone performs no transfer.
- Preserve existing kit/vial records and independently created formulationStocks; never auto-link them by compound name. All new product forms are inventory only; no automatic dose deductions. No merge/deploy approval implied.


## 2026-10-31 — Backed dose correction safety boundary (implemented candidate, NOT product release approval)
- For new fresh inventory-backed physical Log Dose only, a correction/Undo must reconcile the original recorded exact vial and dose history in one exclusive durable transaction. Append an audit of the previous record; do not auto-assign another kit or refund current open stock. Reject concurrent stale tabs and failed storage readback.
- Candidate intentionally limits automatic correction to the latest saved single-vial source with matching method; multi-vial, historical/prepared/blend or missing attribution is fail-closed until a separately designed and tested reconciliation flow. This is a conservative engineering guard, not approval to delete old data or restrict existing features in production. Prepared transfer gates stay OFF. Draft PR #124 has no merge/deploy approval.


## 2026-10-31 — User correction supersedes non-vial cards inline with vial kits
- User rejected oversized Stash cards, the unstyled per-result bordered dropdown used by non-vial Add forms, and inline non-vial package cards mixed with full vial kits. The user explicitly requested **segmented inventory views for kits and everything else** and consistent compound selection with the Vials editor. This latest explicit feedback supersedes the 2026-10-29 layout assumption that Capsules/Nasal/Raw/Topical should appear among vial kit cards. It does NOT supersede preservation of inventory/IDs, the approved single Add Kit entry point, per-vial method labels, or disabled preparation transfers.
- Implemented candidate: top-level Stash tabs **Vial kits / Other forms / Supplies**; compact vial kit card spacing with 44px+ interactions; separate compact non-vial list rows (compound, form, amount, Adjust), no verbose standalone package disclaimer in each row; non-vial compound inputs use Vials picker pattern (up to five options, View all compounds) and keep free text entry. Save/adjust navigates to Other forms. UI is not yet physical iPhone accepted; PR #124 remains draft and undeployed.


## 2026-11-01 — PR124 writer gate policy reaffirmed
- No synchronous/unlocked ordinary save or erase APIs may remain; every durable write uses awaited exclusive Web Lock + durable readback and stale rejection. Mixed-writer release gate must test currently supported exclusive settings/inventory paths, not a removed saveLegacy method. A passing simulated contention test does not replace real Chromium two-tab application-handler tests; both are required before reconsidering P0.
- Existing production data is protected; prepared transfer and nasal administration gates remain OFF; no merge or deployment without explicit user approval.


## 2026-11-01 — Do not weaken Check-In browser verification
- Keep Check-In supplement search/add/save as a required full-suite assertion. Missing modal control is FAIL, not skipped or automatically retried. Trace actual close/render cause before changing application behaviour. LIVE fictional fixtures go through the exclusive writer; DEMO remains memory-only. Preserve production records and nasal feature gates OFF. Draft PR #124 not eligible for merge/deployment on focused passes alone.


## 2026-11-01 — Scoped settings writer must distinguish transient UI from persistent stock
- Permit top-level _UI-only properties to differ from canonical durable snapshot during a scoped setting/history save. Do not permit any persistent-field mismatch (especially supplies/vials), stale-tab CAS mismatch, missing Web Lock or readback failure to be acknowledged. Apply scoped change to writer's verified durable snapshot and retain transient UI keys in memory. Test fixtures with legacy vial shape must normalize and durably save fictional vial IDs before UI interactions; never infer safety from a test that wrote only the in-memory fixture. Draft PR #124 release remains blocked pending comprehensive tests and explicit merge/deploy approval.
