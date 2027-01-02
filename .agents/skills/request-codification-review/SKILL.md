---
name: "request-codification-review"
description: "Periodically (weekly default / daily optional) review accumulated request-briefs, review findings, and hook logs to codify recurring requirements into 0-token guards, existing or new skills, conditional rules, or governance, and prune rules unused for 30+ days."
metadata:
  title: "Request Codification Review"
  version: "1.0.0"
  type: "governance/skill"
  status: "active"
  owner: "Infra DevOps"
  updated: "2027-01-02"
---

# Request Codification Review

## Trigger

### When to Use

Run weekly (per `workspace-profile.yaml` `periodic_request_codification.cadence: "weekly"`) or on demand after recurring review feedback to turn repeated manual instructions into durable harness upgrades without rule bloat.

### When Not to Use

- Do not promote one-off requests below `min_recurrence_threshold: 2`.
- Do not add prose rules when a deterministic 0-token Oxlint or Node 26 ESM guard enforces the invariant directly.

## Procedure

1. Run `npm run harness:codify -- --json` (invokes `.github/scripts/request-codification-review.mjs`).
2. Classify each candidate using [the codification rubric](./references/codification-rubric.md) in priority order:
   - Deterministic 0-token guard (`Oxlint` / `.github/scripts/*.mjs`)
   - Merge into an existing matching skill
   - New on-demand skill
   - Conditional path-scoped rule
   - Stage 00 governance / ADR
3. Draft proposals with [the proposal template](./assets/codification-proposal.md) and [sample review](./examples/sample-review.md).
4. Review `staleRuleCandidates` (`>= 30` days unmodified/untriggered) for pruning or consolidation.
5. Verify every promoted change with regression unit/contract tests (`npm run verify:fast && npm run test:contract`).

## Verification

- `npm run harness:codify` exits `0`.
- Every promoted guard or skill passes `npm run check`.
