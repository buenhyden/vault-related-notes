---
title: "Plugin Consumer Contract and Freshness"
version: "0.1.2"
type: "sdlc/task"
status: "blocked"
owner: "Frontend Engineer"
updated: "2026-12-10"
layer: "specs"
artifact_id: "SPEC-0043-TSK-0001"
parent_ids: ["SPEC-0043-PLAN-0001"]
initial_authorization: "SPEC-0043-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
lifecycle: "draft"
---
# Plugin Consumer Contract and Freshness

## 문서 개요

### 목적과 독자

Record execution and evidence for the plugin maintainer and operator.

### 책임과 적용 범위

The Task owns evidence, blockers and acceptance for the Plan's work units.

## 내용 계약

### 입력과 전제

The user's request of 2026-12-10 authorizes the requested reversible work and
SPEC-0043 identity allocation. Local baseline is `caac626a61ccd2cce120ba82054ca78a98cca609`.
The owner subsequently directed that work continue in the designated repository
checkout and approved correcting or retiring tests and verification that no
longer match their governing contract. Retirement still needs a recorded
equivalent check or an authorized requirement disposition. The owner also
authorized staging, commit, PR, merge under Git Workflow, main synchronization
and cleanup of this Task's merged branch and worktrees **after completion**.
This is not an exception to required checks or approval to publish a release or
change the operating Vault. The Git rollback route is a new revert commit or PR.

The owner later explicitly authorized **WU1 only** for source integration
before WU2 is complete. This authorizes this Task's scoped commit on
`fix/plugin-consumer-contract`, work-branch push, PR to the repository's
`main`, and merge after exact-head CI succeeds. Keep this Task blocked for WU2
and retain its open criteria; do not install the candidate in Vault B, use
production credentials, create a release, or treat the PR as acceptance of
operations. After the verified merge, fast-forward the local `main`, verify
ancestry, and clean up only the merged task branch. Keep the local plan and
private test artifacts out of the commit. The PR records the delivery outcome
and the merge-revert route without rewriting history.

### 본문과 규칙

#### Scope

##### Objective and Parent

Execute WU1 and WU2 of [SPEC-0043-PLAN-0001](../plan.md), subject to the Spec's
acceptance criteria and actual operational prerequisites.

##### Inputs and Authority

###### Ownership

Frontend Engineer owns implementation; the project owner decides adoption.

| Input | Required state | Source |
| --- | --- | --- |
| Change kind | behavior | [Quality Standards](../../../00.workspace/04.quality/quality-standards.md) |
| Review risk | high | Child credential flow and the public distribution boundary |
| Plan authority and execution scope | Actual approved parent, authorization and identified input | Parent Plan and authenticated instruction |

###### Lifecycle Authorizations

| Artifact | Path | Approving instruction | Authority | Evidence |
| --- | --- | --- | --- | --- |
| SPEC-0043 | draft->approved | Project owner requested the bounded consumer and verification work on 2026-12-10 | docs/00.workspace/04.quality/approval-boundaries.md | docs/03.specs/0043-plugin-consumer-contract/01.tasks/tsk-0001-consumer-contract.md |
| SPEC-0043-PLAN-0001 | draft->approved | Project owner requested execution and approved SPEC-0043 allocation on 2026-12-10 | docs/00.workspace/04.quality/approval-boundaries.md | docs/03.specs/0043-plugin-consumer-contract/01.tasks/tsk-0001-consumer-contract.md |
| SPEC-0043-TSK-0001 | draft->ready->in-progress->blocked | On 2026-12-10 the project owner approved consumer-contract plan rev 1: finish isolated work and retain missing operational evidence as blockers; no release or live mutation | docs/00.workspace/04.quality/approval-boundaries.md | docs/03.specs/0043-plugin-consumer-contract/01.tasks/tsk-0001-consumer-contract.md |

#### Execution Log

##### Work Performed

2026-12-10: current local and remote `main` were both `caac626`; local tag 0.5.0
peels to `586a0fd2feb67284da110ffdb55c2c26eef5e7b5`. The GitHub Release asset
digests and the local build match: `main.js` SHA-256
`3f7a42a677d4fb5eb91ebb9f52c7fdd5643732bbafc6a97b3b20cbd180db7462`,
`manifest.json` `a29c53c0ceede0cf21b4c40a66d7ee9a3c102428715da2b9d195df00175681fa`,
and `styles.css` `3c8e8b864b7be644a8f859860311e8fa28109b63cbd993283788beb33ed9bbcd`.
The installed asset observation is retained in SPEC-0042; installed manifest and
reload have not been newly observed.

The source of blog-data `dev` at merge `0e85df3e73b2190473fa60a47e10ad0091f1c398`
was read through the GitHub connector. `query --json` emits an array including
`path`, `score`, `file_sha256` and `source`; changed files can be returned with
`source: changed` and no text. `--provided` separately filters to eligible,
unchanged committed files. The plugin does not invoke `--provided`.

The working candidate corrects the obsolete indexing-menu message, documents
installation recovery and current consumer limits, and adds a synthetic
exclusion fixture. The pinned CLI `isExcluded` and plugin `core.excluded` were
executed on 100 identical synthetic file/pattern pairs, with zero differences.
The CLI source blob is `dc9e0501e6e0c61d2958d96bc7b0c914399f713a`. Backslashes
are not normalized by either implementation. This does not replace a private
end-to-end CLI consumer test.

2026-12-10, continued: the panel compares each source and candidate's stored
`file_sha256` against the local Vault file, withholding absent, missing-hash,
changed and excluded candidates. Vault modify, delete and rename events and
setting changes invalidate the cache and pending writes. Search withholds CLI
rows marked changed, reports incompatible response shapes and surfaces a generic
warning when the CLI writes to stderr. Built-plugin synthetic checks exercise
file events, source hashes, excluded search rows and malformed CLI results.
When the active file closes or ceases to be Markdown, refresh also clears the
old panel result; the built-plugin test covers that transition.

2026-12-10, resumed on `fix/plugin-consumer-contract` at `caac626a61ccd2cce120ba82054ca78a98cca609`:

- **Public release.** Remote `main` equals the local baseline; the only remote
  version tag is `0.5.0`. Tag object `3b4e42ef5d986c260934b2bb9ede1fa26cffc71e`
  peels to `586a0fd2feb67284da110ffdb55c2c26eef5e7b5`. Both version files say
  `0.5.0`. Plugin Release run `48311606485` passed tag/ancestry checks, build,
  tests and publication. The isolated tag rebuild passed 16 tests and matched
  all three freshly downloaded release files byte-for-byte (hashes above).
- **Candidate.** The panel invalidates its path cache and pending refreshes on
  Vault changes, including file creation, and settings changes. The search
  dialog drops old responses and clears on Vault/settings changes. It rejects
  incompatible rows and rechecks the current local note before displaying a
  result. Copying from an already-open menu reads only the current result.
  A query requires the read key and passes only an allowlist of read-side and
  runtime values. Retired secret values are not fetched. Both paths require a
  valid HTTPS Qdrant destination. The candidate preserves the old file, including
  on later settings edits, until the legacy address is safely moved; a matching
  environment address allows cleanup even if SecretStorage cannot write.
  README records the rollback steps and distinguishes panel/search freshness
  from `query --provided`. The QA pre-review prompted a fixed `query` argv with
  `--` before the text, a startup create-event guard, a clearer stale-source
  message, and explicit rollback limits for the retired write credential.
  Rebuilt candidate `main.js` SHA-256:
  `929ef956a534dbbecf5f960b77c6e75ec0059692388e2dd988ef96b76eacdb04`.
  The isolated ZIP contained only `main.js`, `manifest.json` and `styles.css`;
  the archive integrity check and extracted-byte comparisons passed. Archive
  SHA-256: `e019737fd9f59a19b8fa1297d433bbecbfe1bc58f81ae408d76e5a794a674123`.
  A separate `npm ci --offline --no-audit --no-fund` rebuild reproduced the
  same bundle and passed typecheck and 21 of 21 application tests.
  The designated repository checkout's README, source, test and fixture matched
  the reviewed snapshot byte-for-byte. A local typecheck and build reproduced
  the same `main.js`, and `npm run test:coverage` passed 21 of 21 tests with
  98.00% line coverage for `src/core.ts`; this is not hosted CI. No check was
  retired or weakened on this evidence.
- **Private isolated consumer.** blog-data [PR #1383](https://github.com/buenhyden/blog-data/pull/1383)
  merged at `2026-12-10 00:04:45 KST` as `0e85df3e73b2190473fa60a47e10ad0091f1c398`.
  It removed the embedded plugin files and legacy test, and changed
  `00_System/Integrations/Plugins/Plugin-Inventory.md` to point at 0.5.0 via BRAT.
  The local checkout advanced from `c6d172e` to
  `61084de2b91d19a9fbc6f21eedd768d997fa8a5d` during verification. The contract
  blob matches the merge at both revisions. The final isolated consumer rerun
  at local HEAD `aa95b2cbf0832d815e00a695e0896a09e57dd848` checked both CLI files:
  entry `48838d7b8243f8a6a5b10528c5828e4f3fbed026` and search implementation
  `dc9e0501e6e0c61d2958d96bc7b0c914399f713a` matched pinned merge, HEAD and
  working bytes. This proves those files, not the whole tree. This Task made
  no edits there.
  The synthetic 0.4.0 case lineage is the merge's first parent `fe371e391f42101d318b5ab15f27ea0db6685d5f`
  and deleted test blob `8eed1becda1ea4dadca53ced82fa3e89e9dded90`.
  The actual CLI and the built plugin ran together against loopback Ollama
  and HTTPS Qdrant stubs and a synthetic Vault: exclusion parity 100/100; the
  CLI returned two current rows and one changed row with no text, withholding two deleted or
  excluded hits; the modal showed only the one current, non-excluded note.
  Two spawned plugin queries used the read key and no write key; usage and runtime
  errors exited 2 and 1, respectively; one contract filter and no unexpected
  calls were observed. The final repeated check used a query beginning with
  `-`, verifying that the actual CLI parsed it as text. This is not a live
  Qdrant, Docker or `--provided` test.
- **Installation readback.** Vault B's existing manifest has ID
  `vault-related-notes`, version `0.5.0`. Installed `main.js` and `styles.css`
  match the release again. Installed manifest SHA-256
  `4ddc9cb55db1950984ee83ebf20fff3a283c2ea9c284d07c8b6fba92fdf9a07f`
  differs in bytes but is exactly the compact JSON serialization of the
  downloaded release manifest; no field differs. The earlier SPEC-0042
  "not observed" line precedes its operator receipt (merged as `caac626`),
  which records actual BRAT install, panel and connection observation.
  This run did not reload Obsidian, change installation or publish anything.
- **New Vault B operator report.** The owner subsequently confirmed in chat
  that they checked installation, reload and rollback in Vault B using the
  public `0.5.0` build. This is additional baseline evidence, not an agent
  rerun or deployment approval. No separate rollback target or detailed
  reload and recovery outcomes were provided. The report does not attest to
  the SPEC-0043 candidate and does not close AC-0002.
- **Live Obsidian readback.** After the owner authorized checking in Obsidian,
  the native CLI matched the Vault B path and returned Obsidian `1.15.1`,
  community plugin `vault-related-notes` enabled at version `0.5.0`, four
  registered commands and one open panel element. A separate filesystem hash
  still matched the public `main.js`, not the SPEC-0043 bundle. No notes,
  settings or credentials were read for this check, and no reload, command
  invocation, install or write was performed in the Vault.
- **Candidate desktop lifecycle.** The owner separately approved native testing
  in a temporary Vault only. A second Obsidian `1.15.1` process verified the
  scratch Vault and scratch profile identity before enabling any plugin; it
  inherited no production connection settings. The checked public release was
  loaded first, then the three exact candidate assets were installed. The
  candidate reloaded both as a plugin and across a window reload, registered
  all four commands, and opened one panel and one search form. It kept the
  synthetic settings byte-for-byte. Disabling it and restoring the three
  public assets and backed-up fixture settings brought the public release
  back, including after window reload. The scratch child was shut down.
  The native test did not use BRAT, execute a search against live services,
  migrate a production secret, or measure adoption. Vault B retained the
  public bundle. Harness and capture SHA-256:
  `4dc75ba0ebd29cac78b2a419968c641beb9d1cc226d863d3aee0f4c4822281bf`,
  `1c54f457ff558fc695fb71dc286c3cf5f9c096694d62204b4717013b0370dd0b`.
- **Infra receipt reused.** [hy-home.docker E16](https://github.com/buenhyden/hy-home.docker/blob/3a62bb01019d7e7c5222b49952a82b7413cbe48f/docs/03.specs/0212-request-baseline-and-reconciliation/01.tasks/tsk-0129-qdrant-vault-notes-api.md)
  records the B-side scoped JWT probe of 2026-11-28, matched against Traefik:
  read JWT write denied (403); write JWT positive control and probe cleanup
  succeeded. It is the external owner's historical observation, not proof of
  the identity or behavior of the credential currently configured in Obsidian.

##### Blockers and Decisions

The provider filesystem makes the current `.git` read-only: `git switch -c
fix/plugin-consumer-contract` failed creating the ref. A local clone also failed
because Git's shell could not create its Windows process synchronization object.
The owner is the execution environment operator; resume after a writable Git
worktree and functional shell are provided. A current private-workspace CLI test,
installation manifest and reload, Docker write denial and representative usage
comparison have not been observed; their respective operators own them.
The implementation has not yet been exercised against a private live CLI,
actual Obsidian or operating Qdrant. The required final review and full
repository validation remain open before acceptance or delivery.
The required aggregate `bash scripts/ws.sh validate` exited 1 because Bash
could not start (`Bash/E_ACCESSDENIED`). The document-readiness command was
interrupted after it produced no result; it is not a pass. The execution query
reports `state=not-started complete=False`. The operator must restore a usable
shell and writable Git worktree, then rerun the affected checks on the final input.
On the continued attempt, `git switch -c fix/plugin-consumer-contract` again
failed to create its ref. The direct Git for Windows Bash executable also exited
1 without output. No branch, commit, PR, merge, deployment or cleanup occurred.
The subsequent attempt after the user's delivery authorization repeated both
failures. User authorization does not change the provider filesystem boundary.
On the next attempt the user created `fix/plugin-consumer-contract` and verified
Bash in their own terminal; the branch and working changes are visible here.
This execution session still cannot launch Bash (`Bash/E_ACCESSDENIED`); its
ability to write Git metadata has not been restored by that external action.
Correction: the private blog-data checkout exists at `D:\blog-data`; the earlier
checks covered only `D:\projects\blog-data` and `D:\workspace\blog-data`.
On inspection it is on `feat/spec-0172-answer-identity` at `c6d172e` with a clean
tracked worktree, newer than the pinned contract. Its existence does not establish
a successful live consumer test or authorize any modification of its working tree.

Current disposition: keep the read-only plugin at the existing release pending
same-note use evidence. `buenhyden/hy-home.llm-wiki` has only template material
at `e549e706dc2ad0e186ea5b6cba472c3e438a48f3` and no releases. There is no
verified running API, evidence retrieval, authorization or withdrawal path;
there is no basis for an adapter or retirement. The representative comparison
has not run. The Vault operator supplies a redacted same-note/semantic-query
comparison with Backlinks, plugin and Wiki if available: useful new matches,
supporting excerpts, exclusions and withdrawals, elapsed times and adopted
results. Only verified extra value plus the ready API permits an optional
read-only adapter. Equivalence and operator adoption would instead trigger
disable, replacement acceptance, restore-and-reload test, then end distribution.

The blog-data operator owns the approved read-only connection and representative
query for the actual service test; that route was not available in this session.
The Vault operator's install, reload and rollback report applies to the public
`0.5.0` only. The candidate-specific desktop lifecycle was observed in the
approved temporary Vault, not in Vault B. hy-home.docker owns confirmation
that the historical scoped JWT receipt still applies if its credential has
changed; no write was attempted here. Review `t_49b36e56` read the prior snapshot and returned advisory and
unconfirmed findings, not an approval. The final independent Codex 0.173.0
review approved WU1 only after inspecting the exact source, application-test
inputs, synthetic private harness and captured execution output. Earlier rounds
found migration, URL delimiter and evidence-binding issues; the passing review
rechecked the corrections. The review snapshot intentionally excluded the
private checkout and operating credentials. It used WSL with named read-only
source and separate writable scratch, disabled tool network, MCP, hooks, apps
and plugins, stripped inherited shell environment, and no approval escalation.
Allowed source read and scratch write, denied source dummy append and denied
protected sibling dummy read were observed in the shell. These are not tests
of the model transport or an operational runtime. The reviewer did not rerun
the private harness; it inspected the recorded output, source and pin receipts.

The follow-up used read-only GitHub source checks, not production credentials.
The infrastructure Task on `main` still resolves to the same evidence blob,
so it provides no newer confirmation for the current read credential. The
blog-data inventory on `dev` still identifies public `0.5.0` via BRAT. The Wiki
`main` remains at the recorded template revision and has no release; this is
repository evidence only, not proof about any unlisted deployment. None of
these checks substitutes for an operator receipt.

The prospective public change set was copied byte-for-byte to a scratch
directory, without staging. The ten-file scan included the source, test,
synthetic fixture and governance drafts; it excluded the private harness,
candidate archive and local plan. One report-writing scan returned exit 1
despite reporting no findings; the rerun on the same verified bytes with
the repository Gitleaks config and redaction, without report output, returned
exit 0 and no findings. This is a scoped local scan, not the PR or CI gate.

PR #4's first hosted application verifier failed on a clean checkout: it ran
`npm test` before producing ignored `main.js`, causing a skip and an ENOENT.
The fix is confined to the package's two test entry points: both build first,
then run the existing tests without filtering or skipping either bundle case.
In the WSL scratch export neither invocation started with `main.js` present;
each passed all 21 tests, and the coverage gate measured 98.00% against 90%.
The generated JS remained byte-identical to the earlier reviewed bundle.
The restricted delta reviewer approved the script-only change and matched
the package, diff, capture and bundle hashes. It observed a source read,
denied source append and allowed scratch write; no live route was used.
The failed hosted result remains evidence for the original head only. The
PR must pass its own hosted checks after the correction before integration.

The final WU1 diff, harness, capture and verdict SHA-256 values respectively:

- `1adce8d8ddafee7afecd683e5b887f5eb71bef4326fcc8a737df64fb5365e79e`
- `dfd877bc74442e8bf41634ac098574f8fc7c67cbb50085b5ea9526d7b9a69852`
- `7551d9120d2b9935a0fb9b93aaf971b5b6d73c4d8db13d83cafc14d50fe56e06`
- `971480afb29dbb78c2f30c96e489696df5859d9ba2585f731371fae5950dea34`

The WSL full profile reached document readiness, cross-links and lifecycle
transitions successfully, but exited 1 at the aggregate. It lacked WSL npm
for the dependency audit and skipped the leaves for `markdownlint-cli2`,
`yamllint`, `shellcheck` and `ruff`; `template-distribution` is not applicable
in this derived workspace. The exact lockfile separately returned zero
vulnerabilities from the Windows npm audit, not a WSL aggregate pass. The
subsequent WSL run with Node 26.13.1 and verified lint binaries on the
process-local PATH completed the full profile with exit 0. It ran all
applicable checks including dependency audit (zero vulnerabilities), lint and
format leaves, and left only the inapplicable `template-distribution` leaf.
That run preceded this evidence-only update; it does not establish hosted
checks for a later commit. The immutable candidate
archive and matching review packet are retained in local scratch by the
Frontend Engineer for handoff; remove them once reviewed evidence is retained
and the candidate no longer serves verification or rollback preparation.

Broad file-event invalidation can cost time on a large Vault. Representative
latency, live Qdrant behavior and real credential migration remain unobserved
for the candidate. No operation is authorized by these results.

#### Verification Evidence

##### Results

| Evidence ID | Criteria | Work Unit | Method | Input | Tool and Config | Command | Exit | Result | Location | Required | Resolves |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EVD-0001 | AC-0001 | WU1 | automated | baseline caac626 after offline npm install | Node 26.13.1 | `npm run build` | 0 | PASS | [Work Performed](#work-performed) | false | none |
| EVD-0002 | AC-0001 | WU1 | automated | baseline caac626 after build | Node 26.13.1 | `npm test` | 0 | PASS | [Work Performed](#work-performed) | false | none |
| EVD-0003 | AC-0001 | WU1 | automated | working candidate source after message update | Node 26.13.1 | `npm run build` | 0 | PASS | [Work Performed](#work-performed) | false | none |
| EVD-0004 | AC-0001 | WU1 | automated | working candidate and pinned synthetic fixture | Node 26.13.1 | `npm test` | 0 | PASS | [Work Performed](#work-performed) | false | none |
| EVD-0005 | AC-0001; AC-0002 | WU1 | automated | incomplete working candidate | Windows Bash | `bash scripts/ws.sh validate` | 1 | ERROR | [Blockers and Decisions](#blockers-and-decisions) | true | none |
| EVD-0006 | AC-0001; AC-0002 | WU1 | automated | incomplete working candidate | Python UTF-8 mode | `python scripts/validation/readiness.py doc-readiness` | 1 | CANCELLED | [Blockers and Decisions](#blockers-and-decisions) | true | none |
| EVD-0007 | AC-0001 | WU1 | automated | candidate with new freshness tests before implementation | Node 26.13.1 | `npm test` | 1 | FAIL | [Work Performed](#work-performed) | false | none |
| EVD-0008 | AC-0001 | WU1 | automated | candidate after freshness implementation | Node 26.13.1 | `npm run build` | 0 | PASS | [Work Performed](#work-performed) | false | none |
| EVD-0009 | AC-0001 | WU1 | automated | candidate after build | Node 26.13.1 | `npm test` | 0 | PASS | [Work Performed](#work-performed) | false | EVD-0007 |
| EVD-0010 | AC-0001; AC-0002 | WU1 | automated | candidate document contracts | Python UTF-8 mode | `python scripts/validation/documents.py contracts --mode all` | 0 | PASS | [Work Performed](#work-performed) | false | none |
| EVD-0011 | AC-0001 | WU1 | automated | candidate with active-file clearing | Node 26.13.1 | `npm run build` | 0 | PASS | [Work Performed](#work-performed) | false | none |
| EVD-0012 | AC-0001 | WU1 | automated | candidate after build | Node 26.13.1 | `npm test` | 0 | PASS | [Work Performed](#work-performed) | false | none |
| EVD-0013 | AC-0001; AC-0002 | WU1 | automated | candidate on `fix/plugin-consumer-contract` | Python UTF-8 mode | `python scripts/validation/documents.py lifecycle` | 0 | PASS | [Work Performed](#work-performed) | false | none |
| EVD-0014 | AC-0002 | WU1 | automated | public tag `0.5.0` rebuilt and compared with fresh release files | Node 26, GitHub CLI, SHA-256 | `cmp` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0015 | AC-0001 | WU1 | automated | refreshed isolated candidate, Obsidian stub and synthetic fixtures | Node 26, after install/typecheck/build | `npm test` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0016 | AC-0001 | WU1 | automated | built candidate and pinned actual CLI; disposable Vault and loopback stubs | Node 26, no operating services | `node private-consumer.mjs D:/blog-data` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0017 | AC-0002 | WU2 | automated | installed B assets; manifest fields compared separately | Node JSON parse and SHA-256 | `sha256sum main.js manifest.json styles.css` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0018 | AC-0001 | WU1 | automated | historical infra receipt E16; no fresh credential exercise | GitHub CLI and infra source record | `gh api` | 0 | PASS | [Work Performed](#work-performed) | false | none |
| EVD-0019 | AC-0001 | WU1 | automated | final candidate lockfile in clean scratch | Windows npm | `npm ci --offline --no-audit --no-fund` | 0 | PASS | [Work Performed](#work-performed) | false | none |
| EVD-0020 | AC-0001 | WU1 | automated | exact final source and pinned fixture after clean rebuild | Windows Node 26 | `npm test` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0021 | AC-0001 | WU1 | automated | exact final bundle and two CLI blobs matched to pinned merge, HTTPS loopback and synthetic Vault | Windows Node 26 | `node private-consumer.mjs D:/blog-data` | 0 | PASS | [Work Performed](#work-performed) | true | none |
| EVD-0022 | AC-0001; AC-0002 | WU1 | review | exact WU1 snapshot, bundle, private harness and check output with SHA-256 recorded | Codex 0.173.0 in WSL named restricted profile | review | n/a | PASS | [Blockers and Decisions](#blockers-and-decisions) | true | none |
| EVD-0023 | AC-0001; AC-0002 | WU1 | automated | working candidate prior to final review receipt | Ubuntu WSL, npm and four lint/format tools unavailable | `bash scripts/ws.sh validate` | 1 | ERROR | [Blockers and Decisions](#blockers-and-decisions) | true | none |
| EVD-0024 | AC-0001 | WU1 | automated | exact final candidate lockfile | Windows npm | `npm audit --audit-level=high --fetch-retries=0 --fetch-timeout=12000` | 0 | PASS | [Blockers and Decisions](#blockers-and-decisions) | false | none |
| EVD-0025 | AC-0001 | WU1 | automated | designated checkout build byte-matched to the reviewed bundle | Windows Node 26 built-in test runner | `npm run test:coverage` | 0 | PASS | [Work Performed](#work-performed) | false | none |
| EVD-0026 | AC-0002 | WU2 | automated | selected Vault B, existing public build; not candidate installation | Obsidian native CLI 1.15.1 | `Obsidian.com vault=blog-data plugin id=vault-related-notes` | 0 | PASS | [Work Performed](#work-performed) | false | none |
| EVD-0027 | AC-0001; AC-0002 | WU1 | automated | designated working checkout before this evidence update | Ubuntu WSL, scoped PATH with Node 26 and applicable lint tools | `bash scripts/ws.sh validate` | 0 | PASS | [Blockers and Decisions](#blockers-and-decisions) | true | EVD-0005; EVD-0023 |
| EVD-0028 | AC-0002 | WU2 | automated | exact candidate ZIP and checked public 0.5.0 assets, synthetic settings and isolated Vault | Windows Obsidian 1.15.1, local fixture driver | `python native-lifecycle.py` | 0 | PASS | [Work Performed](#work-performed) | false | none |
| EVD-0029 | AC-0001 | WU1 | automated | ten prospective public files copied to scratch and hash checked before this evidence update | WSL Gitleaks, repository config, full redaction | `gitleaks dir --config "$PWD/.gitleaks.toml" --redact=100 --no-banner --no-color "$s/input"` | 0 | PASS | [Blockers and Decisions](#blockers-and-decisions) | false | none |
| EVD-0030 | AC-0001 | WU1 | automated | original PR #4 head, clean GitHub checkout without main.js | Ubuntu hosted verify-application hook | `pre-commit run verify-application --hook-stage manual --all-files` | 1 | FAIL | [CI run 48421362344](https://github.com/buenhyden/vault-related-notes/actions/runs/48421362344/job/148723199247) | false | none |
| EVD-0031 | AC-0001 | WU1 | automated | corrected package scripts, clean Linux export without main.js | WSL Node 26.13.1 | `npm test` | 0 | PASS | [Blockers and Decisions](#blockers-and-decisions) | true | none |
| EVD-0032 | AC-0001 | WU1 | automated | corrected package scripts, Linux export reset to no main.js | WSL Node 26.13.1 | `npm run test:coverage` | 0 | PASS | [Blockers and Decisions](#blockers-and-decisions) | true | none |
| EVD-0033 | AC-0001 | WU1 | review | package-only diff and exact unchanged bundle; review capture `69b633de3254222bfbda0c9dd3cecc8ec3d9b884275197b475b8a849e168318b` | Codex in restricted WSL profile | review | n/a | PASS | [Blockers and Decisions](#blockers-and-decisions) | true | none |

##### Resolution Links

EVD-0009 passes the freshness tests that could not load before the new cache
was implemented in EVD-0007. Neither result verifies the live CLI or Obsidian.
EVD-0027 reruns the same full profile after restoring the POSIX shell route
and local tool discovery; EVD-0005 and EVD-0023 remain historical observations.

#### Acceptance Decision

##### Criterion Decisions

| Criterion | Intent | Acceptance | Evidence | Decision | Accepted By | Current Owner | Reassigned To |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AC-0001 | undecided | pending | EVD-0018; EVD-0020; EVD-0021; EVD-0022; EVD-0027 | Isolated consumer, WU1 review and full local validation passed; current live service and applicable credential scope remain | none | Frontend Engineer | none |
| AC-0002 | undecided | pending | EVD-0014; EVD-0017; EVD-0026; EVD-0028 | Public build live readback and operator report, exact candidate install/reload/rollback in an authorized temporary Vault; no BRAT or Vault B candidate trial | none | Frontend Engineer | none |
| AC-0003 | undecided | pending | none | Representative adoption evidence remains | none | Frontend Engineer | none |

##### Remaining Conditions

Collect actual-service and adoption observations, confirm credential-scope
applicability without exposing secrets or notes, and obtain operator acceptance
of the installation evidence. Any future candidate install in Vault B or public
release needs its own scope and approval; the existing `0.5.0` remains installed
and published.

A redacted operator handoff can use an opaque case ID. Record the date and
build, CLI and plugin outcomes (including counts, elapsed times and whether
eligible matches agreed), whether the existing read-scope receipt still
applies, and the same-note Backlinks/plugin/Wiki comparison. For each available
surface, record useful new matches, whether supporting passages were accurate,
whether exclusion and withdrawal worked, and what the operator adopted. Mark
unavailable or untested surfaces as such. Record acceptance of the temporary
Vault lifecycle evidence separately. Do not include query text, note paths or
contents, private endpoints, or credentials in the public Task.

#### Handoff

##### Promotion Receipt

No promotion has occurred.

##### Next Owner

The Frontend Engineer owns the candidate and workspace verification; blog-data
owns the query/index contract and Vault data. Its operator supplies the service
query; the Vault operator owns reload, rollback and usage observation;
hy-home.docker owns Qdrant and the read-scope receipt. Keep the published
version unchanged pending these gates.

## 적용과 확인

### 적용 방법

The Plan's work units.

### 확인 기준

Retain actual results and do not treat baseline evidence as candidate acceptance.

## 관계와 출처

### 관련 문서

| Relation | Target | Purpose |
| --- | --- | --- |
| implements | [Plan](../plan.md) | Parent Plan |

### 외부 근거

blog-data PR #1383 and the GitHub Release 0.5.0.
