---
title: "Obsidian Plugin Release Checklist"
version: "0.2.0"
type: "governance/skill-reference"
status: "in-review"
owner: "Frontend Engineer"
updated: "2026-12-31"
scope: {"subject": "Vault Related Notes agent execution", "layer": "agent"}
---
# Obsidian Plugin Release Checklist

## 내용 계약

### 본문과 규칙

#### Purpose

Step 1 of [Obsidian Plugin Build and Release](../SKILL.md) sends the reader
here for the exact BRAT and GitHub Release contract enforced by this
repository.

#### Reference

| Contract Area | Requirement |
| --- | --- |
| Tag format | Bare SemVer `MAJOR.MINOR.PATCH` without a `v` prefix (for example `0.9.3`), matching `[0-9]+.[0-9]+.[0-9]+`. |
| Commit ancestry | The tagged commit must be an ancestor of `origin/main` (enforced by `.github/workflows/plugin-release.yml`). |
| Manifest parity | `manifest.json` `version`, `package.json` `version`, and `package-lock.json` `version` (and `packages[""].version`) must match the tag exactly. |
| Desktop boundary | `manifest.json` keeps `"isDesktopOnly": true`; `esbuild.config.mjs` targets CJS on Node/Electron with `obsidian`, `electron`, `@codemirror/*`, `@lezer/*`, and Node built-ins externalized. |
| Zero runtime deps | `package.json` has no `dependencies` block or an empty one (`WS-AD-0003`); all build/test packages live in `devDependencies`. |
| Release assets | Exactly three non-empty files uploaded to the Draft GitHub Release and byte-verified before publishing: `main.js`, `manifest.json`, `styles.css`. |
| Clean install & gate | Publication runs `npm ci --ignore-scripts` without cache under GitHub Actions `environment: release` to prevent cache poisoning and unapproved releases. |

#### Related Documents

- [Obsidian Plugin Build and Release](../SKILL.md)
- [Plugin Structure](../../../../docs/00.workspace/02.architecture/01.descriptions/0003-plugin-structure.md)
- [CI/CD Workflow](../../../../docs/00.workspace/03.process/0001-ci-cd-workflow.md)
- [Approval Boundaries](../../../../docs/00.workspace/04.quality/0001-approval-boundaries.md)
