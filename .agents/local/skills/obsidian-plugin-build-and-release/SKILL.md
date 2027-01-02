---
name: "obsidian-plugin-build-and-release"
description: "Build, verify version alignment, and prepare tagged GitHub Releases for the Vault Related Notes Obsidian desktop plugin installed through BRAT. Use when bundling main.js, bumping manifest.json and package.json versions, or checking release readiness before tagging on main."
metadata:
  title: "Obsidian Plugin Build and Release"
  version: "1.0.0"
  type: "governance/skill"
  status: "active"
  owner: "Frontend Engineer"
  updated: "2026-12-31"
---

# Obsidian Plugin Build and Release

## Trigger

### When to Use

Use when building the production `main.js` bundle, bumping the plugin version
across manifests, or verifying release artifacts (`main.js`, `manifest.json`,
`styles.css`) for a BRAT-compatible GitHub Release.

### When Not to Use

Do not use for workspace template distribution releases, CI workflow edits
(owned by Infra DevOps), or Wiki API changes without a release boundary.

## Procedure

### Steps

1. Read [Release Checklist](./references/release-checklist.md) and confirm the
   target SemVer tag carries no `v` prefix (Obsidian and BRAT require bare
   `MAJOR.MINOR.PATCH`).
2. Keep `manifest.json`, `package.json`, and `package-lock.json` on the exact
   same version string, keep `isDesktopOnly: true`, and keep `package.json`
   free of external runtime `dependencies` (`WS-AD-0003`).
3. Run `npm run format`, `npm run check`, and `npm run test:unit` to build
   `main.js` with `esbuild.config.mjs production` and verify lint, typecheck,
   unit/integration tests, and coverage floors.
4. Run `node .agents/skills/obsidian-plugin-build-and-release/scripts/verify-version-sync.mjs`
   to confirm version parity, desktop-only metadata, zero runtime dependencies,
   and presence of the three release assets.
5. Wait for explicit human approval before creating or pushing a release tag or
   approving the protected `release` environment deployment in GitHub Actions.

#### Inputs

- Approved release version and target commit on `main`.
- Current `manifest.json`, `package.json`, `package-lock.json`, `esbuild.config.mjs`,
  and `styles.css`.
- Bundled [Release Checklist](./references/release-checklist.md) and
  [verify-version-sync.mjs](./scripts/verify-version-sync.mjs).

#### Related Documents

- [Release Checklist](./references/release-checklist.md)
- [Plugin Structure](../../../../docs/00.workspace/02.architecture/01.descriptions/0003-plugin-structure.md)
- [CI/CD Workflow](../../../../docs/00.workspace/03.process/0001-ci-cd-workflow.md)
- [Approval Boundaries](../../../../docs/00.workspace/04.quality/0001-approval-boundaries.md)
- [Frontend Engineer](../../../roles/frontend-engineer.md)
- `docs/01.requirements/0001-project-intake.md`

### Failure Handling

- STOP if `manifest.json`, `package.json`, and `package-lock.json` versions
  disagree; reconcile them in a reviewed PR before tagging.
- STOP if `package.json` introduces any runtime `dependencies` entry or changes
  `isDesktopOnly` away from `true`.
- STOP before running `git tag`, `git push --tags`, or `gh release` without
  explicit per-action user authorization (`Approval Boundaries`).

## Outputs

### Artifacts

- Verified `main.js`, `manifest.json`, and `styles.css` matching the release
  contract, plus stdout evidence from `verify-version-sync.mjs` and
  `npm run check`.

### Handoff

Record the checked version, commit SHA, command outputs, and pending human
approval gate in the owning Spec Task or PR body before tagging on `main`.

## Verification

### Checks

| Check | Command |
| --- | --- |
| Build, lint, typecheck, tests, and LCOV floors | `npm run check` |
| Manifest, lockfile, zero-dependency, and asset sync | `node .agents/skills/obsidian-plugin-build-and-release/scripts/verify-version-sync.mjs` |
| Fast pure-logic unit suite | `npm run test:unit` |

### Limits

Local checks confirm build reproducibility and manifest parity only. They do
not prove GitHub Actions protected `release` environment approval or BRAT
installation on an operator's Obsidian vault.
