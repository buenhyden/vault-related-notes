---
title: "Wiki Only Search"
version: "1.0.1"
type: "sdlc/architecture-decision"
status: "accepted"
owner: "System Architect"
updated: "2026-12-31"
layer: "architecture"
artifact_id: "ADR-0032"
initial_authorization: "SPEC-0072-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Wiki Only Search

## 내용 계약

### 입력과 전제

The current document is [Wiki Only Search](../../00.workspace/02.architecture/02.decisions/0001-wiki-only-search.md); this text is no longer edited.

[ADR-0031](0031-wiki-search-source.md) added the Wiki as a second source beside Qdrant so that the two could be compared. The Wiki collects the vault's pushed notes and answers from this computer.

### 본문과 규칙

#### Context

##### Problem and Drivers

Two sources mean two sets of settings, keys and tests, a vector database and an embedding model that run for this plugin alone, and a plugin that starts another program. The project owner wants Qdrant and Ollama gone.

##### Decision Scope

Where the plugin gets related notes and search results, and which outside parts it may reach. It amends ADR-0029 and ADR-0031 and withdraws the index update of ADR-0030. Data on the owner's server and the vault's own search CLI are outside this decision.

#### Options

##### Considered Options

| Option | Benefit | Cost and Risk | Reason |
| --- | --- | --- | --- |
| The Wiki alone | One path, no child process, no write key anywhere near the plugin | No panel or search while the Wiki is down or a note is not collected | Chosen |
| Keep both, with the Wiki as default | A way back in one click | Qdrant and Ollama have to keep running | Rejected |
| Keep Qdrant alone | No change | Does not meet the request | Rejected |

##### Trade-offs

A new or edited note appears only after it is pushed and collected. The plugin says when an answer is older than the file.

#### Decision

##### Chosen Option

- The plugin asks the Wiki's HTTPS API only. The Qdrant client, the search CLI, the Ollama address, the index update and their settings are removed.
- The plugin starts no child process and reads no environment variable.
- The Wiki address and its read-only token live in SecretStorage only. On load the plugin deletes the retired Qdrant secrets without reading them.
- The plugin keeps its own exclusion rule and applies it to every answer.

##### Authority and Effect

The project owner's instruction of 2026-12-30 set this choice. It takes effect with SPEC-0072, which is merged only after a comparison on real notes and the owner's approval.

#### Consequences

##### Impacts

A user without access to the Wiki stays on `0.9.2`. Going back from a later version needs the Qdrant address and keys entered again.

##### Follow-up

SPEC-0072 applies the decision, and its Task records the evidence. Reconsider if the Wiki's API changes its major version or the plugin has to work without the Wiki.

## 적용과 확인

### 적용 방법

A change that adds another outside address, a child process or an environment variable amends this decision first.

### 확인 기준

The tests in `tests/application/wiki.unit.test.mjs` and `tests/application/plugin.wiki.integration.test.mjs` show the decision applied.

## 관계와 출처

### 관련 문서

| Relation | Target | Purpose |
| --- | --- | --- |
| requires | [REQ-0001](../../01.requirements/0001-project-intake.md) | The owning Requirement |
| requires | [ADR-0029](0029-plugin-build-and-delivery.md) | The decision whose external boundary this one amends |
| requires | [ADR-0031](0031-wiki-search-source.md) | The decision that this one amends: the Wiki is the only source |
| cites | [ADR-0030](0030-confirmed-index-update.md) | The index update that this one withdraws |

### 외부 근거

No outside source; the reasons above come from this repository and the project owner.
