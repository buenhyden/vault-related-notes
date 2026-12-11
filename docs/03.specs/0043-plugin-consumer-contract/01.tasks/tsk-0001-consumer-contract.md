---
title: "Plugin Consumer Contract and Freshness"
version: "0.1.8"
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

The project owner subsequently directed removal of the live-service
comparison. This withdraws the WU2 candidate and CLI
comparison, its independent connection, its live read-scope receipt, and its
representative cases. The Spec and Plan retain isolated regression and desktop
lifecycle verification and the operator's lifecycle and adoption decisions.
The revised scope passed all-document contracts with 252 documents and zero
diagnostics before this evidence entry (EVD-0049). The 38 evidence rows
already committed on the branch were verified against its HEAD.

The owner subsequently made Obsidian downloadability the delivery condition.
This authorizes source integration after the required checks, the matching
`0.5.1` tag on main and publication by the existing release workflow. The
delivery check installs the published update via BRAT in an isolated Vault.
Operating Vault adoption remains a separate decision.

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

2026-12-11 source reconciliation: blog-data `dev` is now
`fbdab6aa48ede17a10a0d1ae29642a99154ed6a3`. Its CLI entry and search
implementation blobs still match the 2026-12-10 pins below. Infrastructure
`main` is now `bab9b0033e77cf9d66ea5c004b9be421d7e57cde`. Its service
integration policy blob changed from `fc38279f81f795965fdc6267a39a7cc28bf4b62c`
to `9cb8718e96743a03b796e376a9186ebc1d3cf319`; the public-search policy blob
is unchanged. A value-redacted structural comparison found the existing three
Qdrant/Vault-related interface entries unchanged but found a newly introduced
bindings section containing a Qdrant/Vault-related entry. This comparison does
not establish deployed configuration, active credential scope, operator
approval or current service access. Under the former comparison scope, the
new binding would have required an effective read-scope attestation.
The previously recorded 2026-12-10 source identities are historical, not the
current branch tips. GitHub still reports public release 0.5.0.

A later 2026-12-11 read-only check found the local blog-data `dev` checkout and
remote `dev` at `ec7a08a32ea93c83f7c64a562e80d94b63512f93`; the checkout had
no tracked or untracked changes in its reported status. The same two CLI blobs
remain unchanged. A filename and redacted-presence search of the current
blog-data specification and operations documentation and plugin integration
guides found the existing public 0.5.0 inventory, but did not find an explicit
0.5.1 independent read-only connection, temporary Vault or opaque comparison
case receipt (EVD-0041). This was a scoped documentation search, not proof
that no receipt exists elsewhere; no notes, credential values or live service
were accessed. The comparison and its handoff have since been withdrawn.
During the same check, the blog-data checkout changed concurrently to a separate
documentation branch with staged changes. A keyword-presence check of its newly
staged operator-acceptance document found no mention of this plugin, 0.5.1,
SPEC-0043, an independent read-only temporary Vault or an opaque case ID. This
is not proof of that document's complete meaning or of other private records.
No blog-data files or staging state were modified; recheck its branch and head
before relying on the checkout for subsequent work.
A subsequent read-only recheck on 2026-12-11 observed local and remote blog-data
`dev` at `318d43453579820e1556c297e71888f48728a901`, with the same two CLI
blobs cited above. An unrelated untracked user file exists and was not opened or
modified. The Obsidian app and CLI were running, but the CLI reported only one
registered Vault; this does not establish an independent test Vault or authorize
using the existing Vault's credentials. Desktop automation failed to initialize,
so no new activation, reload, connection or adoption observation is claimed.

2026-12-10, WU2 handoff reconciliation: the product candidate is repository
`main` at `0922a1527a34f1363fcc56df637f5dbc344681b4`; PR #4 is merged. The
public release remains `0.5.0`, whose tag peels to
`586a0fd2feb67284da110ffdb55c2c26eef5e7b5`. Its three published assets are
`main.js`, `manifest.json` and `styles.css`. The previously observed installed
`0.5.0` and candidate built from main are different evidence subjects; this
read-only source and release check does not establish a new installation.
The existing local candidate bundle has SHA-256
`929ef956a534dbbecf5f960b77c6e75ec0059692388e2dd988ef96b76eacdb04`, matching
the prior candidate receipt; this is not a fresh clean rebuild or live test.

Blog `dev` remains `e150978a58190f981c6c6687807de39ac4cde025`, with CLI entry
blob `48838d7b8243f8a6a5b10528c5828e4f3fbed026` and search implementation
blob `c6098aa4069b78937db92d12113f773da581dff3`, matching the supplied input.
The prior synthetic and isolated consumer evidence is therefore reused rather
than replayed. Normal query is not represented as `query --provided`. The
infrastructure source `main` remains
`e82a1b2f006adf03e8b8ad575dbfea31b4933cd3`; source continuity alone does not
establish the current deployment or authorize live credential inspection.
Wiki `main` remains `e549e706dc2ad0e186ea5b6cba472c3e438a48f3` with no
GitHub release. That is repository metadata, not proof of no deployment.

Separate PR #5 is open at `887ab22ad81c4098cd55bb5d0cc353c0baadb1b6`; its
Windows process creation interruption boundary and actual high-risk review
remain open. Its checks do not accept this product's WU2. If that PR is
integrated and changes build, test or publication boundaries, reassess only
the affected product evidence. This Task does not merge or modify PR #5.

A provisional `0.5.1` release candidate was prepared in an isolated local
clone of product main `0922a1527a34f1363fcc56df637f5dbc344681b4`, without a
commit, tag, release or installation. Only `manifest.json`, `package.json`
and root package-lock version entries changed. With Node 26.13.1 and npm
11.20.0, `npm ci --offline --ignore-scripts --no-audit --no-fund` succeeded;
`npm test` rebuilt the bundle and passed all 21 application tests with no
skips (EVD-0036). Candidate SHA-256 values are `main.js`
`929ef956a534dbbecf5f960b77c6e75ec0059692388e2dd988ef96b76eacdb04`,
`manifest.json` `de809ff89aabd5cd54580fd3f32b4f8a6321ca60a648e2caf2ff6c45213e2836`
and `styles.css` `3c8e8b864b7be644a8f859860311e8fa28109b63cbd993283788beb33ed9bbcd`.
The bundle matches the previously reviewed candidate, but version `0.5.1` is
provisional; these local bytes are neither a public release nor an operational
installation or acceptance. A final version commit and tagged build must be
verified again after applicable review, publication conditions and any PR #5
release-workflow integration.

The project owner subsequently requested implementation of the reviewed work
items. The same version-only patch is now applied in the WU2 working branch;
no tag, publication or operating Vault change has occurred. On the exact
working input, Windows Node 26.13.1 and npm 11.20.0 completed offline `npm ci`
and `npm test` with all 21 application tests passing (EVD-0037). The three
asset hashes match EVD-0036. `npm run test:coverage` ran the same 21 tests and
measured 98.00% line coverage for `src/core.ts`; native Windows Git Bash then
passed the declared 90% gate (EVD-0038). The first coverage-gate attempt invoked
Windows' WSL `bash` and failed because the threshold environment variable did
not cross that boundary; this failed attempt is not a gate pass. The candidate
remains subject to operator evidence,
final-input checks, risk review and publication approval.

Preliminary author review of PR #6 source `2c0e237` found that EVD-0028
exercised the earlier candidate with a 0.5.0 manifest, not the later 0.5.1
manifest; the acceptance and work-list wording below now distinguishes them.
The prior candidate's `main.js` matches the 0.5.1 candidate, but an unchanged
bundle does not establish 0.5.1 installation, settings recovery or operator
acceptance. The read-only key allowlist, CLI argument boundary and current-file
hash checks remain in the integrated source. These source observations do not
confirm the active service credential or a live result. PR #6 hosted CI failed
because the all-ref identity history includes the separate SPEC-0044 branch
while this candidate's main-based registry ends at SPEC-0043; product and
coverage jobs did not run. This writer's preliminary inspection is not the
required independent high-risk review or a human acceptance.
A new file-level check used a disposable directory and synthetic `data.json`.
It downloaded the published 0.5.0 assets and verified their existing recorded
hashes, checked all three 0.5.1 archive entries against EVD-0036, replaced the
three files, checked the new manifest version and unchanged synthetic settings,
then restored and rechecked the three public files and settings (EVD-0039).
No Obsidian process was running and desktop automation could not initialize;
plugin activation, window reload, live connections and actual operator
acceptance were not exercised. This file-level test does not close EVD-0028's
0.5.1 desktop gap or any production installation condition.
On 2026-12-11, an isolated native Obsidian 1.15.1 profile and a synthetic Vault
were created under this workspace with an empty environment apart from isolated
profile and OS paths. The running app's Vault path was checked before each
interaction. The previous public 0.5.0 assets were hash-verified and activated;
then the 0.5.1 candidate's three assets were installed, activated and verified
again after a window reload. The original 0.5.0 assets were restored and
verified after a second reload, while a synthetic settings file remained
byte-for-byte unchanged (EVD-0044). No production connection, credentials,
notes or service query were used. The final harness SHA-256 is
`b40ac213ffa6849cf20cfbf1c9fc9bebc5bae0a78c5767442d005d2d30f998c6` and its
local copy is retained with the candidate for inspection. Initial attempts
failed because the new synthetic profile was in restricted mode (EVD-0042);
an immediate reload also failed verification (EVD-0043). The final test enabled
community plugins only in the verified synthetic profile and waited
four seconds before reload. These failures remain historical observations, not
claims about the product's operating Vault. The final synthetic test does not
establish live service behavior or operator acceptance. The owner subsequently
reported creating an independent Vault named `test`. A read-only Obsidian CLI
check found exactly one registered `test` Vault and established that its path
is distinct from and non-overlapping with the blog-data Vault; it is outside
this workspace's writable root. The Vault reported one file. Plugin metadata
did not indicate an enabled 0.5.1 candidate (EVD-0045). No Vault file contents,
settings or secrets were read and nothing was installed. Its independent
read-only service connection and approved sample remain unconfirmed. After the
owner selected actual comparison in this independent Vault, the previously
absent plugin directory was created and the three hash-verified 0.5.1 assets
were staged without overwriting an existing installation (EVD-0046). A separate
readback found only the three expected files, no `data.json` and matching asset
hashes. No note, setting, credential or plugin activation was changed. The user
selected the candidate comparison; this staging does not itself authorize or
prove a service query, operational Vault installation or adoption.
The selected comparison was for the provisional 0.5.1 assets whose hashes are
recorded above. The outside-workspace write received a separate sandbox
authorization after the target Vault and absent plugin directory were checked.
Rollback is to remove only those three staged assets after confirming their
hashes and that the directory remains the one created for this test; preserve
any subsequently added files. No rollback has been performed.
After a Windows sandbox ACL repair, all-document validation under the sandbox
account failed because its Git history reader cleared ambient Git settings and
Git rejected the worktree's different owner (EVD-0047). The same validation
under the current user passed 252 documents with no diagnostics (EVD-0048).
This was before these evidence rows and is not an exact final-input result.
Current work list:

| Work item | Status | Evidence or next owner |
| --- | --- | --- |
| WU1 consumer behavior and integration | Complete | Merged PR #4; historical WU1 evidence remains unchanged. |
| 0.5.1 version preparation | Prepared | Version-only patch and EVD-0036; EVD-0037. No release or tag. |
| Live-service comparison and its prerequisites | Withdrawn | Project owner's scope decision. Historical observations remain in this Task. |
| Temporary lifecycle and operational installation | Waiting | Synthetic 0.5.1 desktop lifecycle passed EVD-0044; Vault owner decides acceptance and actual installation scope. |
| Adoption decision | Waiting | Vault operator evaluates retained observations and isolated candidate evidence. |
| Release and integration | Delivered | PR #6 merged, 0.5.1 published, and the BRAT update verified in isolated Obsidian. |

PR #6 merged as `6dccf5a4c73eb1bceff2a013b0c827e1cdaefe66` after independent
source review and the required GitHub checks on `6348416`. The reviewer ran
in a separate Codex CLI 0.173.0 WSL session. Controlled probes confirmed
source reads and scratch writes, denied source writes, and hid a protected
dummy file from the sandbox namespace (EVD-0052). The merged source passed
the release lint and style checks and all 21 application tests, with 98
percent line coverage for `src/core.ts`.

The protected `0.5.1` tag points to the verified merge commit. GitHub's
Plugin Release workflow published the three assets (EVD-0053). Their
published SHA-256 digests match EVD-0036. BRAT 2.2.0 in a freshly isolated
Obsidian 1.15.1 Vault downloaded public 0.5.0 and then updated it to 0.5.1
(EVD-0054). The installed `main.js` and `styles.css` matched the published
bytes. The installed manifest named version 0.5.1 and matched the published
JSON fields after BRAT reserialized it. Its installed SHA-256 is
`88b76d6521ff88e508efe686f75cdb70b813c9882b8d5856c27c2a6112594115`.

The Vault operator has the next acceptance decisions on isolated lifecycle
evidence and adoption. A future request to install in an operating Vault
requires its own authorization and confirmation of its effective read scope.

Windows native document checks on the shared Git worktree first failed under
the default CP949 locale because Git history output could not be decoded. With
`PYTHONUTF8=1`, lifecycle transitions passed. The all-document contract check
then found `REG_INVALID_IDENTITY_HIGH_WATER`: the main registry has SPEC 43
while its all-ref history also sees SPEC 44 from separate PR #5. A temporary
single-branch clone of main, given the Task bytes before this evidence entry and run with
`PYTHONUTF8=1`, passed all-document contracts with 252 documents and zero
diagnostics. This isolates the shared-ref conflict; it does not modify or accept
PR #5 and does not claim the shared-worktree check passed. Document readiness
for the changed package also returned success; the initial CP949 run emitted a
reader decoding error, so the UTF-8 contract result is the reliable observation.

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
- **Live public-build observation (2026-12-09 UTC).** With the owner's separate
  authorization to check directly in Obsidian, the agent used the existing
  Vault B app with the public `0.5.0` asset hash, not the candidate. On the
  active Markdown note, Backlinks counted 11 source notes and 23 link
  occurrences. An uncached related-panel refresh took 8,887 ms and returned
  10 Markdown targets, all present, with 10 nonempty excerpts; five had no
  existing link in either direction. Excerpt accuracy, exclusions, withdrawal
  and adoption were not inferred. A fixed public-topic query failed through
  the plugin's CLI path. The app's search form later showed an embedding-side
  error with zero displayed rows; the exact cause and successful CLI/UI parity
  were not established. The test search form was closed and the installed
  asset hashes were unchanged. No notes, plugin assets or settings were
  written, no credential values were inspected, and nothing tested write
  denial or current credential scope. No private note or result text was logged.
- **Search configuration diagnosis.** An Obsidian presence-only check found no
  Ollama URL in either the live plugin setting or the app process environment;
  the Qdrant URL setting was present. The pinned blog-data CLI rejects an
  absent Ollama URL before building its transport. A synthetic run with only
  a dummy Qdrant URL reproduced the configuration message, exit 2, and zero
  fetches. Separately, the Windows Ollama process owned port 11434 on a
  wildcard IPv4 bind; a credential-free loopback `GET /api/tags` returned
  HTTP 200 and confirmed the CLI's default model was installed. This checks
  the missing prerequisite and local model inventory, not embedding success
  against the live index. The existing app settings were not changed.
- **Ollama setting authorization.** Following that diagnosis, the owner approved
  setting only `ollamaUrl` in the active Vault B public `0.5.0` plugin to the
  verified local `http://127.0.0.1:11434` and retrying read-only semantic search.
  The before-state was unset in the plugin and app environment. The authorized
  route is the installed plugin's Obsidian storage API, preserving all other
  persisted settings. Recovery is to clear that field alone to restore the
  prior effective unset state. Do not change Qdrant configuration, credentials,
  notes, index, bind address, or install assets. The risk is a read-only query
  using the existing index and local model, not an index or release mutation.
- **Public search recovery readback.** The pre-write guard found that the unset
  before-state had already changed, so the agent did not save any settings.
  It read back the approved loopback URL both in memory and in Obsidian's
  persisted plugin data. In the existing Obsidian `0.5.0` installation, the
  same public-topic query then returned 30 current rows from the CLI in
  8,244 ms. The UI returned 15 rows in 350 ms on the subsequent call; all
  15 matched CLI metadata, and no changed row was observed. These are two
  sequential observations, not a cold latency benchmark or a test of stale
  results. Final readback confirmed the saved loopback setting, closed test
  dialog and unchanged public asset hashes. No candidate, indexing, write
  denial, or adoption test took place.
- **Former candidate live-test preparation.** The owner selected a temporary
  Vault and required an independently provisioned read-only connection.
  The three exact candidate assets were staged in a new scratch Vault and
  hash-checked; the plugin was not enabled and the Vault had no copied notes,
  settings, or credentials. The final comparison scope was withdrawn before
  a candidate service query was recorded.
- **Offline candidate preflight.** Rechecked all three staged asset hashes.
  The temporary Vault has no default relative CLI entry. From that Vault as
  the working directory, the existing absolute blog-data CLI entry and its
  implementation matched the pinned blobs. With no service settings in the
  child environment, `query --json --limit 30 --vault <temporary-vault>
  --help` exited 0, and the query without `--help` stopped before creating a
  client (exit 2, missing service URLs, empty stdout). Use the parser-checked
  absolute entry as the temporary Vault's search CLI path; the plugin still
  passes the temporary Vault as `--vault`. No plugin setting or Vault content
  was written. This establishes CLI launch and argument handling, not live
  candidate results. The Wiki repository still had the recorded template
  revision and no release; a ready Wiki API remains unverified.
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
- **E16 reconciliation authorization.** The owner approved an in-app-only check
  of the currently effective public `0.5.0` Vault B Qdrant JWT's collection and
  read role, and one built-in read-only Qdrant connection check. E16's wrong
  Basic `401`, scoped `r` write `403`, and `rw` write/deletion `200` are distinct
  controls after the recorded signing-key rotation. The current scope check
  discloses only a verdict, not credential material, signature or endpoint.
  It does not mint, rotate, copy or change a credential, index, setting or
  service. No current write probe is authorized; no rollback mutation applies.
- **E16 reconciliation (2026-12-10 KST).** Obsidian confirmed in-process that
  the effective JWT of the exact public `0.5.0` in Vault B declares HS256 and
  exactly one collection with role `r`, matching the collection tested in E16;
  the configured transport is HTTPS. The infrastructure Task and the four
  tracked Qdrant and Traefik policy files compared were unchanged between the
  pinned E16 revision and the inspected infrastructure `main`. This is source
  continuity, not proof of the currently deployed policy or signing key.
  The first UI locator did not find a unique button and sent no request. The
  checked plugin tab then dispatched its built-in read check once; the notice
  observer timed out without confirming an outcome, despite CLI exit 0. The
  check was not repeated. The settings dialog was closed and the public bundle
  hash remained unchanged. No new live denial was attempted or inferred.
  Full document readiness timed out (exit 124); the affected-package check
  `python scripts/validation/readiness.py doc-readiness --base HEAD` passed.

##### Blockers and Decisions

The provider filesystem makes the current `.git` read-only: `git switch -c
fix/plugin-consumer-contract` failed creating the ref. A local clone also failed
because Git's shell could not create its Windows process synchronization object.
At that point the execution environment operator needed to restore the writable
Git worktree and shell. Later entries record the private CLI and desktop checks.
Final review and applicable repository validation remain open for delivery.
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

Before 0.5.1 publication, the disposition was to keep the existing release
pending operator adoption and the publication decision. `buenhyden/hy-home.llm-wiki` had
template material
at `e549e706dc2ad0e186ea5b6cba472c3e438a48f3` and no releases. There is no
verified running API, evidence retrieval, authorization or withdrawal path;
there is no basis for an adapter or retirement. The direct observation
partially covers active-note Backlinks and the public panel, not adoption or
a candidate service query. The later public-build service query is recorded
above. The Vault operator can use the retained observations to decide adoption
or record why a decision remains open. Verified extra value and a ready API
would be prerequisites for a future optional
read-only adapter. Equivalence and operator adoption would instead trigger
disable, replacement acceptance, restore-and-reload test, then end distribution.

The missing Ollama URL caused the public search prerequisite failure. After
the approved URL appeared in live and persisted settings, the public CLI and
UI query succeeded. This observation applies to public version 0.5.0.
The Vault operator's install, reload and rollback report applies to the public
`0.5.0` only. The candidate-specific desktop lifecycle was observed in the
approved temporary Vault, not in Vault B. The declared role and collection in
Vault B match historical E16. No write was attempted here. Review
`t_49b36e56` read the prior snapshot and returned advisory and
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

The earlier follow-up used read-only GitHub source checks, not production
credentials.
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
| EVD-0034 | AC-0003 | WU2 | automated | active Markdown note, existing public installation; counts only, no adoption | Obsidian native CLI 1.15.1, JSON counts | `Obsidian.com vault=blog-data backlinks counts format=json` | 0 | PASS | [Work Performed](#work-performed) | false | none |
| EVD-0035 | AC-0002 | WU2 | automated | effective public 0.5.0 JWT matched E16's declared collection and read role only | Obsidian native CLI 1.15.1, verdict only | `Obsidian.com vault=blog-data eval` | 0 | PASS | [Work Performed](#work-performed) | false | none |
| EVD-0036 | AC-0002 | WU2 | automated | provisional 0.5.1 main-source candidate, local clone | Windows Node 26.13.1 and npm 11.20.0, offline lockfile | `npm test` | 0 | PASS | [Work Performed](#work-performed) | false | none |
| EVD-0037 | AC-0002 | WU2 | automated | provisional 0.5.1 version patch applied to WU2 working branch | Windows Node 26.13.1 and npm 11.20.0, offline lockfile | `npm test` | 0 | PASS | [Work Performed](#work-performed) | false | EVD-0036 |
| EVD-0038 | AC-0002 | WU2 | automated | provisional 0.5.1 working input, src/core.ts | Windows Node 26.13.1, native Git Bash, threshold 90% | `npm run test:coverage` | 0 | PASS | [Work Performed](#work-performed) | false | none |
| EVD-0039 | AC-0002 | WU2 | automated | public 0.5.0 and provisional 0.5.1 assets with synthetic settings | Windows Python 3.12, temporary directory and SHA-256 | `python -B -` | 0 | PASS | [Work Performed](#work-performed) | false | none |
| EVD-0040 | AC-0002 | WU2 | automated | 2026-12-11 current blog-data and infrastructure source metadata and redacted structural policy comparison | GitHub CLI and Windows Python 3.12, no credentials disclosed | `python -B -` | 0 | PASS | [Work Performed](#work-performed) | false | none |
| EVD-0041 | AC-0002 | WU2 | automated | blog-data dev metadata and scoped documentation presence search, no service or secret access | Windows Python 3.12, read-only local checkout | `python -B -` | 0 | PASS | [Work Performed](#work-performed) | false | none |
| EVD-0042 | AC-0002 | WU2 | automated | 0.5.1 native lifecycle probe before enabling community plugins | Windows Obsidian 1.15.1, isolated synthetic Vault | `node probe.cjs` | 1 | FAIL | [Work Performed](#work-performed) | false | none |
| EVD-0043 | AC-0002 | WU2 | automated | 0.5.1 native lifecycle probe before waiting for settings save | Windows Obsidian 1.15.1, isolated synthetic Vault | `node probe.cjs` | 1 | FAIL | [Work Performed](#work-performed) | false | none |
| EVD-0044 | AC-0002 | WU2 | automated | 0.5.1 candidate and public 0.5.0 rollback, synthetic settings | Windows Obsidian 1.15.1, isolated synthetic Vault and Node 26 | `node probe.cjs` | 0 | PASS | [Work Performed](#work-performed) | false | EVD-0042; EVD-0043 |
| EVD-0045 | AC-0002 | WU2 | automated | operator-created test Vault identity and plugin metadata only, no note or credential access | Windows Obsidian CLI 1.15.1, read-only metadata | `Obsidian.com vault=test vault info=path` | 0 | PASS | [Work Performed](#work-performed) | false | none |
| EVD-0046 | AC-0002 | WU2 | automated | 0.5.1 assets staged to previously absent plugin directory in user-selected test Vault | Windows PowerShell, SHA-256 readback | `Get-FileHash` | 0 | PASS | [Work Performed](#work-performed) | false | none |
| EVD-0047 | AC-0002 | WU2 | automated | worktree before these evidence rows | Windows sandbox account, Python UTF-8 | `python scripts/validation/documents.py contracts --mode all` | 1 | FAIL | [Work Performed](#work-performed) | false | none |
| EVD-0048 | AC-0002 | WU2 | automated | same worktree before these evidence rows | Windows current user, Python UTF-8 | `python scripts/validation/documents.py contracts --mode all` | 0 | PASS | [Work Performed](#work-performed) | false | EVD-0047 |
| EVD-0049 | AC-0002 | WU2 | automated | Spec, Plan and Task after live comparison withdrawal, before this evidence row | Windows current user, Python UTF-8 | `python scripts/validation/documents.py contracts --mode all` | 0 | PASS | [Work Performed](#work-performed) | false | none |
| EVD-0050 | AC-0002 | WU2 | automated | PR #6 candidate `ecbedc3` after integrating merged PR #5 and registry 44 | GitHub Actions Template CI, application verifier; coverage and aggregate also passed in the linked run | `pre-commit run verify-application --hook-stage manual --all-files` | 0 | PASS | [GitHub run 48681457098](https://github.com/buenhyden/vault-related-notes/actions/runs/48681457098) | false | none |
| EVD-0051 | AC-0002 | WU2 | automated | staged document changes later committed as `a5e858b` | Windows Git Bash, Python UTF-8, change profile | `python scripts/validation/cli.py --profile changed --base HEAD --stage commit` | 0 | PASS | [Work Performed](#work-performed) | false | none |
| EVD-0052 | AC-0002 | WU2 | review | PR #6 `6348416` candidate delta | Codex CLI 0.173.0 WSL, read_only_status=enforced; source_write=denied; execution_surface=restricted WSL shell | review | n/a | PASS | [PR #6](https://github.com/buenhyden/vault-related-notes/pull/6) | true | none |
| EVD-0053 | AC-0002 | WU2 | automated | tag `0.5.1` at `6dccf5a`, three published assets | GitHub Actions release workflow, matching asset digests | `gh release edit 0.5.1 --repo buenhyden/vault-related-notes --draft=false` | 0 | PASS | [Plugin Release run](https://github.com/buenhyden/vault-related-notes/actions/runs/48684568927) | true | none |
| EVD-0054 | AC-0002 | WU2 | automated | public 0.5.0 to 0.5.1 download in isolated Vault | Windows Obsidian 1.15.1, BRAT 2.2.0, GitHub, three assets checked | `node brat-download.cjs 0.5.1 expected-051.json` | 0 | PASS | [Work Performed](#work-performed) | true | none |

##### Resolution Links

EVD-0028 refers to the earlier WU1 candidate with a 0.5.0 manifest; it is
not an exact 0.5.1 manifest test. EVD-0044 separately observes 0.5.1 in a
synthetic isolated Obsidian Vault; neither establishes operational acceptance.

EVD-0009 passes the freshness tests that could not load before the new cache
was implemented in EVD-0007. Neither result verifies the live CLI or Obsidian.
EVD-0027 reruns the same full profile after restoring the POSIX shell route
and local tool discovery; EVD-0005 and EVD-0023 remain historical observations.

#### Acceptance Decision

##### Criterion Decisions

| Criterion | Intent | Acceptance | Evidence | Decision | Accepted By | Current Owner | Reassigned To |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AC-0001 | undecided | pending | EVD-0018; EVD-0020; EVD-0021; EVD-0022; EVD-0027 | WU1 integrated with read-only behavior, exclusions and freshness evidence. Record the criterion decision using the retained checks | none | Frontend Engineer | none |
| AC-0002 | undecided | pending | EVD-0044; EVD-0052; EVD-0053; EVD-0054 | Published update downloaded successfully through BRAT. The isolated recovery record is available to the Vault operator | none | Frontend Engineer | none |
| AC-0003 | undecided | pending | EVD-0034; EVD-0044 | Existing usage and isolated candidate observations available for the operator's adoption decision or reason for deferral | none | Frontend Engineer | none |

##### Remaining Conditions

Resume these conditions independently; none is closed by passing an offline
check or by the public `0.5.0` query.

| Condition | Responsible Owner | Evidence That Clears the Condition |
| --- | --- | --- |
| Desktop lifecycle acceptance | Vault operator | Accept or reject EVD-0028 and EVD-0044. The 0.5.1 lifecycle was tested in a synthetic isolated Vault only. Keep the decision distinct from BRAT, operating Vault installation and live search. |
| Adoption decision | Vault operator | Record the decision based on existing usage and isolated candidate observations, or explain why it remains open. |

Installation in Vault B has its own scope and approval. Its last recorded
installed version is `0.5.0`. BRAT download of public `0.5.1` was verified in
the isolated Vault.

On 2026-12-10 KST, `bash scripts/ws.sh validate` exited 0 with full document
readiness passing. The derived-workspace `template-distribution` check was not
applicable; it was not a pass. `npm test` rebuilt the same candidate bundle and
passed 21 of 21 application tests with no skips. These resolve local verification
uncertainty only. The earlier prepared synthetic Vault had three candidate
assets and no sample Markdown, plugin settings file, or activation file at
readback.

Record the date, candidate version, evidence IDs, lifecycle decision and
adoption decision or reason for deferral. Keep private endpoints and note data
out of the public Task.

#### Handoff

##### Promotion Receipt

No promotion has occurred.

##### Next Owner

The Vault operator decides lifecycle acceptance and adoption. The
Frontend Engineer maintains the published 0.5.1 delivery evidence.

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
