# Nexus Development Operating System 2.0 — Phase 1
Status: implementation candidate on a separate ops branch; adoption/merge requires explicit authorization. Builds on [PR176](https://github.com/Deidrajw/Peptide-Tracker/pull/176) and [its preserved operating model](../continuity/archive/2026-12-23-phase1/pr176/NEXUS_DEVELOPMENT_CONTROL_CENTRE.md). No application or production data changes. All existing release and safety checks remain mandatory. Parallel CI, qualified review packs, and isolated hosted preview now have independent evidence; integrated rehearsal and its limitations tracked in [adoption plan](../engineering/NEXUS_DEVELOPMENT_OS_ADOPTION.md).

## Single source of truth
| Information | Canonical home |
|---|---|
| Current released app and one next global action | PROJECT_STATE.md |
| Active work/owner, dependencies, next action | WORKSTREAMS.md and individual issue/PR |
| Durable approvals and protected behaviours | DECISIONS.md plus archived decision context |
| Published releases | RELEASE_HISTORY.md, release manifests, independent host evidence |
| Reusable cases and previous failures | REGRESSION.md, existing test source, archived case detail |
| Individual test run / artifact / code | Exact SHA, GitHub Actions, PR conversation |
| Planning and screen design | Roadmap and DS2 coverage, issue-specific specs |
| Backlog views | [Project #1](https://github.com/users/Deidrajw/projects/1); verify actual membership, not authority for approval |

## Session start (every chat, even if the chat says Continue)
1. Read current main SHA, root app/architecture and relevant source, current four continuity files, WORKSTREAMS, relevant issue/PR exact head, branch changed paths, current CI/deployment and other touching active streams. Read applicable roadmap/DS2 and feature-specific historical archive entries. Do not announce stale status.
2. Brief: verified main/version, branch/PR/production evidence, objective, protected scope, user action if needed.
3. Select one issue; search open and closed issues/PRs before creating new work. Reuse its branch if appropriate, or create isolated branch from exact main. One release-facing owner for overlapping source/transactions; obtain agreement on integration order via issue/PR before changing those paths. Keep discussions and nonoverlapping development independent.
4. Work to the next genuine blocker within the session. Do not require repeated Continue for routine steps. Record evidence promptly to issue/PR, update active snapshot only for material state changes. Never assume background work continues or another chat sees unsaved changes.
5. Finish with Done, Incomplete, Next, approval/testing needed or nothing, release state and concise copyable handoff. User supplies priorities, actual physical acceptance and specific release consent.

## Status and priority
Inbox → Triage → Ready → In progress → Review/QA → Release ready → Released; Blocked explicit. Discovery is not approved. P0 data integrity/safety, P1 core defect, P2 usability, P3 improvement. Existing Project-native Type, status fields and views remain untouched. Authenticated board membership reconciled 2026-12-24: 14/14 open issues, eight scoped PRs; manually track state, do not infer release acceptance from cards. Do not duplicate projects or issue cards. Issue form templates preserved from PR176.

## Branch and integration policy
- Before editing: refresh main and PR heads, inspect diffs/affected files, identify shared contract. Maintain one implementation owner in [WORKSTREAMS](../continuity/WORKSTREAMS.md); isolate other work to compatible model/test/design paths. Record dependencies as links rather than duplicate prose.
- Before release: refresh comparison vs main; bring in latest changes on correct branch using reviewed reconciliation. Preserve accepted UX, old data and protected test assertions; never blindly resolve conflicts by choosing newest or by overwriting all docs. For ops continuity cutover conflicts, archive any branch-specific history by blob/commit first, then port its current state into concise docs and PR; verify archive equality before replacing. Do not cherry-pick an entire stale PR or overwrite other active branches.
- Source of truth is PR head/commit; do not close/relabel historical PRs until verifying successor coverage and user authorizes the disposition. Retain original head, patch and evidence. No force-push, branch deletion or data reset.
- Candidate tests/metadata changes must be SHA-specific. Keep app, docs, versioning and publication distinction. Required guards unchanged; explicit approval by scoped PR or exact integration set. Check primary host independently after authorized release, with rollback plan.

## Concise documentation policy
Replace current snapshot in place, rather than prepend duplicate dated paragraphs to four files. Keep PROJECT_STATE under about 100 lines; WORKSTREAMS under about 150, exceptions justified; decision entries compact, regression catalogue indexed, release history append-only. Add detail to issue/PR and exact run attachments, not four copies. Archive original history as immutable tracked files with original Git blob hashes and pinned source links; create additional cutover archive snapshots only when needed. All historical decisions remain consultable; summary omission never supersedes a decision. Keep user records, personal screenshots and secrets out of GitHub.

## Proposed next phases (not authorized to alter gates now)
2. Consolidated CI report, risk classification, artifact/source digest deduplication and metrics. Critical safety always required; changes to gates explicitly reviewed.
3. Isolated hosted preview; separate origin, fictional records, no production sync/import, exact SHA.
4. Explicit approval-gated automated release/independent parity/rollback readiness.
5. Incremental architecture boundaries; no rewrite or migration without review.

## Mandatory DS2 conformance (owner direction 2026-12-30)
Every UI change follows [DS2 conformance](../design/DS2_CONFORMANCE.md). Reuse existing patterns before coding; required per-PR diff-linked evidence and actual comparison before ready/release. A functional pass with inconsistent design is incomplete. New patterns require explicit owner approval; routine reuse requires no design decision. The candidate workflow checks evidence structure, not visual truth; all existing safety/release/device checks remain. Adoption requires explicit approval. See #193; PR184 remains separate.
