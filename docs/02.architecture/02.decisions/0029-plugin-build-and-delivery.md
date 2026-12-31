---
title: "Plugin Build and Delivery"
version: "1.3.1"
type: "sdlc/architecture-decision"
status: "accepted"
owner: "System Architect"
updated: "2026-12-31"
layer: "architecture"
artifact_id: "ADR-0029"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Plugin Build and Delivery

## 내용 계약

### 입력과 전제

The current document is [Plugin Structure](../../00.workspace/02.architecture/01.descriptions/0003-plugin-structure.md); this text is no longer edited.

[REQ-0001](../../01.requirements/0001-project-intake.md) chose TypeScript, the Obsidian plugin API, npm, Node 26 for build and tests, GitHub Releases installed by BRAT, a read-only Qdrant key and no network beyond the configured Qdrant and the local search CLI.

### 본문과 규칙

#### Context

##### Problem and Drivers

Version 0.4.0 is one hand-written CommonJS `main.js` inside another repository, installed by copying. The plugin needs a typed source, a reproducible bundle and a release that BRAT can follow, without widening what it may reach or which key it may use.

##### Decision Scope

The plugin's source language and layout, build, external boundary and delivery. Consumers are the vault operator and the vault's search CLI. Feature behaviour belongs to the Spec Packages under `docs/03.specs/`.

#### Options

##### Considered Options

| Option | Benefit | Cost and Risk | Reason |
| --- | --- | --- | --- |
| TypeScript bundled by esbuild into one CommonJS `main.js` | Types, one file Obsidian loads, the community default | A build step and devDependencies | Chosen |
| Keep hand-written CommonJS | No build | No types; the Requirement chose TypeScript | Rejected |
| Community plugin directory | Discovery and updates inside Obsidian | Review process and public listing the owner did not ask for | Rejected |

##### Trade-offs

The build and static quality toolchain adds `esbuild`, `typescript`, `obsidian`, `@types/node` and `oxlint` as exact devDependencies; none ships in the bundle except the plugin's own code.

#### Decision

##### Chosen Option

- One component: `src/core.ts` holds logic with no Obsidian import, `src/main.ts` holds the Obsidian views; esbuild bundles them into `main.js`, keeping `obsidian`, `electron` and Node built-ins external.
- The plugin reads Qdrant over HTTPS through Obsidian's `requestUrl` with the read-only key only, and starts the vault's search CLI as a child process with that key; it reaches nothing else. [ADR-0030](0030-confirmed-index-update.md) amended this point, and [ADR-0032](0032-wiki-only-search.md) replaces it: the plugin reads the Wiki's HTTPS API only and starts no child process.
- Secrets live in Obsidian SecretStorage, never in `data.json` or the repository.
- Local and CI verification separates static checks (`npm run lint` with `oxlint --deny-warnings`, `npm run typecheck` with `tsc --noEmit`) from the single bundle-and-test coverage producer (`npm run test:coverage` using `npm run build:bundle` and `node:test`, 90% line coverage threshold) so no PR repeats compilation or test execution.
- A version tag publishes `main.js`, `manifest.json` and `styles.css` to a GitHub Release; BRAT installs from the repository.

##### Authority and Effect

The project owner's instruction of 2026-12-09 set these choices; the decision takes effect when accepted together with SPEC-0042.

#### Consequences

##### Impacts

The release workflow must refuse a tag that differs from the manifest version, or BRAT would install a mismatched build. A dependency upgrade changes the bundle and is reviewed as a change.

##### Follow-up

SPEC-0042 applies the decision; its Task records the evidence. Reconsider if the plugin itself needs another network endpoint, a write key or mobile support.

## 적용과 확인

### 적용 방법

Changes to the plugin keep this boundary; a change that crosses it amends this decision first.

### 확인 기준

The plugin lint (`npm run lint`), typecheck (`npm run typecheck`), tests (`npm test`), coverage (`npm run test:coverage`) and the release workflow (`.github/workflows/plugin-release.yml`) show the decision applied.

## 관계와 출처

### 관련 문서

| Relation | Target | Purpose |
| --- | --- | --- |
| requires | [REQ-0001](../../01.requirements/0001-project-intake.md) | The owning Requirement |
| cites | [ADR-0030](0030-confirmed-index-update.md) | Amended this decision; withdrawn in effect by ADR-0032 |
| cites | [ADR-0032](0032-wiki-only-search.md) | Amends this decision: the external boundary is the Wiki alone |

### 외부 근거

BRAT installs Obsidian plugins from a GitHub repository's Releases; the Obsidian sample plugin uses esbuild with `obsidian` external.
