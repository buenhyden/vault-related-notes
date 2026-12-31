---
title: "Template Document Lifecycle and Ownership"
version: "11.3.0"
type: "governance/rule"
status: "active"
owner: "Governance Architect"
updated: "2026-12-31"
artifact_id: "WS-PRC-0008"
scope: {"subject": "Vault Related Notes", "layer": "workspace"}
---
# Template Document Lifecycle and Ownership

## 내용 계약

### 본문과 규칙

#### Purpose and Scope

##### Objective

Keep the working tree limited to current authority, current evidence, and
current work while delegating each document's state machine to Stage 99.

###### Authority

The Governance Architect owns this policy, as its front matter records.
This file cites no amendment basis of its own. Any Stage 00 policy change still
falls under the first row of the [Approval Boundaries](../04.quality/0001-approval-boundaries.md)
Surface or action table.

##### Applies To

Applies to governed documents, reusable forms, derived-project seeds, current
Spec Packages, Stage 90 reference structure (plus `dev`-maintained Stage 90 evidence in template mode), and exceptional Stage 98
Tombstones.

###### Exclusions

This policy records no separate exclusion. The Requirements state its
boundary with other owners: the selected Registry profile owns each
document's lifecycle states and transitions, and the
[Documentation Protocol](0002-documentation-protocol.md) owns disposition.

#### Rules

##### Requirements

| Rule ID | Condition | Requirement | Enforcement | Evidence |
| --- | --- | --- | --- | --- |
| R1 | Document path, identity, sections, lifecycle and retention | The selected Registry profile owns path, identity, allowed keys and sections, lifecycle states and transitions, form, exception class, and retention mode; prose explains meaning and must not define a second state graph [Requirements] | Registry/document validation | none |
| R2 | Profile vocabulary | Profiles select only the common vocabulary their family actually produces; Requirement approval, ADR acceptance, Task execution, Incident response, and Postmortem publication remain distinct domain semantics; withdrawal or supersession exists only where the profile declares and can satisfy it [Requirements] | Registry/document validation | none |
| R3 | Stage contents | Stage 01, 02, 05, and standing Stage 00/99 documents retain current authority; Stage 03 contains current Spec work; Stage 90 contains only selected current Audit, Research, and Data evidence on the maintenance surface; Stages 01-03 hold no superseded, deprecated, retired, rejected or cancelled document other than a cancelled Task in a live package [Requirements] | none | no replaced, withdrawn, or resolved payload remains current authority |
| R4 | Spec Package identity and execution | A Spec declares `SPEC-####` in `artifact_id`; its Plan and Tasks reference the direct owner through one-element `parent_ids`, Plan to Spec and Task to Plan; Tasks own execution input; under the authority-only contract, Spec and Plan retain authority status and the shared read-only view derives execution and completion [Requirements] | Registry/document validation | none |
| R5 | Package completion | Completion requires Task evidence, full acceptance coverage, review and the sole Promotion receipt carrying durable meaning to its current Stage 00, 01, 02 or 05 owner [Requirements] | none | Task evidence and the Promotion receipt |
| R6 | Lifecycle state and disposition | They are separate contracts; the Documentation Protocol owns disposition meaning, movement, citation, and current-authority boundaries [Requirements] | none | none |
| R7 | Retention | Every profile selects one registered retention mode; Git history owns provenance for a former Stage 98 body [Requirements] | none | none |
| R8 | Historical-evidence citation and current-link repair | They follow the Documentation Protocol; no lifecycle state creates a redirect, compatibility copy, or current authority dependency by itself [Requirements] | current-link validation | compatibility copies and redirects are absent |
| R9 | Maintenance surface, release projection and generated evidence | The maintenance surface retains its selected current Stage 90 evidence; the release-template projection keeps the registered empty routing structure; generated evidence remains transient under `.workspace/**` unless a registered profile and approved owner explicitly promote it [Requirements] | strict distribution checks | the release output retains only the skeleton admitted by the distribution validator |
| R10 | Runtime caches, diagnostics, previews, auth material, personal notes, and provider memory | They are never document authority [Requirements] | none | none |
| R11 | Derived-project bootstrap | It creates only the smallest current seed required by intake; template-maintenance Stage 90 bodies are omitted from the release projection and are not copied into a derived project [Requirements] | strict distribution checks | none |
| R12 | Completed Stage 03 packages | They stay only for a reason a Task records and leave only by explicitly authorized removal to Git history [Verification] | none | the Task-recorded reason |
| R13 | Common Stage 98 archive contract and post-`P17` baseline | `docs/98.archive/` retains only officially `deprecated` persistent documents needed for audit or security provenance (requiring `lifecycle: "deprecated"`, `archived_at`, `archive_reason`, and `superseded_by`); a Stage 02 design, whether implemented, superseded or withdrawn, leaves through Git history as Documentation Protocol sections 2 and 5 state; `docs/03.specs/`, and one-off `.workspace/**` outputs whose durable facts are promoted are retired directly rather than archived; archived files are read-only and persistent documents under `docs/00.workspace/`, `docs/05.operations/`, and `.agents/` must never cite existing `docs/02.architecture/` or `docs/98.archive/` payload files as normative authority; in this derived repository, `docs/98.archive/` is already at the `docs/98.archive/README.md`-only baseline [Requirements] | document contract and reference-boundary validation | `docs/98.archive/README.md` baseline |
| R14 | Stage 90 reference initialization contract | Under the post-`P17` initialized baseline, `docs/90.references/` retains only `docs/90.references/README.md`, `docs/90.references/01.research/README.md`, `docs/90.references/02.audits/README.md`, and `docs/90.references/03.data/README.md` (with their standing folder routers) in this derived repository; any operational facts are promoted to `docs/00.workspace/` or `docs/05.operations/` rather than kept as unowned Stage 90 bodies [Requirements] | strict distribution and readiness checks | initialized Stage 90 skeleton |
| R15 | A standing Incident or Postmortem | It may remain when law, audit, or operations policy defines a current retention need; the owning Operations policy must name that need; no exception creates a redirect or SHA-based recovery contract [Exceptions] | none | the owning Operations policy naming the need |
| R16 | Acceptance-record-only update or merge | Updating or merging an acceptance record alone never automatically spawns a new acceptance obligation, product full check, or repeated independent review unless the accepted target's behavior, scope, verdict, or evidence changed [Requirements] | selective gate and lifecycle validation | existing acceptance scope and exclusions preserved |
| R17 | Provider native-asset projections under `.agents/` | Provider-native hook, agent, and rule files under `.agents/` (including Antigravity native assets) are owned per file as `native-asset` projections distinct from common `.agents/governance/` and `.agents/roles/` owners, and are not forced into the common document envelope; presence of a provider file never proves native loading or enforcement [Requirements] | provider contract and readiness checks | per-file ownership binding and actual runtime observation |

The rule text below is canonical; this table is its index.

1. The selected Registry profile owns path, identity, allowed keys and sections,
   lifecycle states and transitions, form, exception class, and retention mode.
   Prose explains meaning and must not define a second state graph.
2. Profiles select only the common vocabulary their family actually produces.
   Requirement approval, ADR acceptance, Task execution, Incident response, and
   Postmortem publication remain distinct domain semantics. Withdrawal or
   supersession exists only where the profile declares and can satisfy it.
3. Stage 01, 02, 05, and standing Stage 00/99 documents retain current authority.
   Stage 03 contains current Spec work. Stage 90 contains only selected current
   Audit, Research, and Data evidence on the maintenance surface. Stages 01-03
   hold no superseded, deprecated, retired, rejected or cancelled document
   other than a cancelled Task in a live package.
4. A Spec declares `SPEC-####` in `artifact_id`; its Plan and Tasks reference the
   direct owner through one-element `parent_ids`: Plan to Spec and Task to Plan.
   Tasks own execution input. Under the authority-only contract, Spec and Plan
   retain authority status and the shared read-only view derives execution and
   completion. Historical packages keep their bounded behavior under Documentation Protocol. Indexes carry navigation.
   Completion requires Task evidence, full acceptance coverage, review and the
   sole Promotion receipt carrying durable meaning to its current Stage 00, 01,
   02 or 05 owner.
5. Lifecycle state and disposition are separate contracts. The
   [Documentation Protocol](0002-documentation-protocol.md) owns disposition
   meaning, movement, citation, and current-authority boundaries.
6. Every profile selects one registered retention mode. Git history owns
   provenance for a former Stage 98 body.
7. Historical-evidence citation and current-link repair follow the Documentation
   Protocol. No lifecycle state creates a redirect, compatibility copy, or
   current authority dependency by itself.
8. The maintenance surface retains its selected current Stage 90 evidence. The
   release-template projection keeps the registered empty routing structure. Generated evidence remains
   transient under `.workspace/**` unless a registered profile and approved
   owner explicitly promote it.
9. Runtime caches, diagnostics, previews, auth material, personal notes, and
   provider memory are never document authority. Hosted or live outcomes are
   not inferred from repository-static validation.
10. Under the `A02B` common archive contract, `docs/98.archive/` stores only
    officially `deprecated` persistent documents that require audit or security
    retention (`lifecycle: "deprecated"`, `archived_at`, `archive_reason`, and
    `superseded_by`). A Stage 02 design, whether implemented, superseded or
    withdrawn, leaves through Git history as Documentation Protocol sections 2
    and 5 state. Stage 02 working drafts,
    `docs/03.specs/` packages, and one-off `.workspace/**`
    outputs whose durable knowledge has been promoted to persistent owners are
    never archived as ROT data and are retired directly to Git history. Archived bodies are
    read-only; persistent documents under `docs/00.workspace/`,
    `docs/05.operations/`, and `.agents/` must not reference existing payload
    files in `docs/02.architecture/` or `docs/98.archive/`. In this derived
    repository, `docs/98.archive/` already holds `docs/98.archive/README.md`
    alone (post-`P17` baseline).
11. Under the Stage 90 initialization contract, `docs/90.references/` in this
    derived repository holds only
    `docs/90.references/README.md`,
    `docs/90.references/01.research/README.md`,
    `docs/90.references/02.audits/README.md`, and
    `docs/90.references/03.data/README.md` (plus standing folder routers).
    Durable operational content belongs in `docs/00.workspace/` or
    `docs/05.operations/` rather than unowned Stage 90 bodies.
12. Acceptance records do not create recursive acceptance obligations. Re-opening
    acceptance or re-running full product verification requires a change in the
    accepted target's behavior, scope, verdict, or evidence; an
    acceptance-record-only change selects document structure, link, and state
    checks without creating a new review chain.
13. Provider native assets under `.agents/` (including Antigravity native
    hook, agent, and trigger-rule files) are owned per file as native
    projections separate from common `.agents/governance/` and `.agents/roles/`
    policy owners. Their native loader format takes precedence over the
    common document envelope, and static file presence is never reported as
    observed native loading or enforcement.

Derived-project bootstrap creates only the smallest current seed required by
intake. Template-maintenance Stage 90 bodies are omitted from the release
projection and are not copied into a derived project.

##### Exceptions

A standing Incident or Postmortem may remain when law, audit, or operations
policy defines a current retention need. The owning Operations policy must name
that need. No exception creates a redirect or SHA-based recovery contract.

###### Approval and Review

The owning Operations policy names the retention need, as Exceptions states. This policy names no separate approver and records no
review or withdrawal step.

#### Enforcement

##### Mechanisms

###### Verification

Run Registry/document validation, lifecycle tests, current-link validation, and
strict distribution checks. Confirm no replaced, withdrawn, or resolved payload
remains current authority, completed Stage 03 packages stay only for a reason a Task records and leave
only by explicitly authorized removal to Git history, and unselected Stage 90 packages, compatibility
copies, and redirects are absent. Confirm the maintenance source keeps its
current evidence while the release output retains only the skeleton admitted
by the distribution validator, with no maintenance records or broken links.

##### Limits

Hosted or live outcomes are not inferred from repository-static validation
(Requirements item 9).

#### Ownership

##### Owner

The Governance Architect writes this policy, as its front matter records.
This policy names no separate reviewer or approver for itself.

##### Review Triggers

The front matter `version` and `updated` fields identify the current revision.
This policy records no separate migration or adoption step.

###### Related Documents

- [SDLC](0007-sdlc.md)
- [Documentation Protocol](0002-documentation-protocol.md)
- [Current structure](../02.architecture/README.md)
- [Designs not implemented yet](../../02.architecture/README.md)
- [Document Registry](../../99.templates/README.md)
