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
