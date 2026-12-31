---
title: "Wiki Search Source"
version: "1.1.1"
type: "sdlc/architecture-decision"
status: "accepted"
owner: "System Architect"
updated: "2026-12-31"
layer: "architecture"
artifact_id: "ADR-0031"
initial_authorization: "SPEC-0071-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Wiki Search Source

## 내용 계약

### 입력과 전제

The current document is [Wiki Only Search](../../00.workspace/02.architecture/02.decisions/0001-wiki-only-search.md); this text is no longer edited.

[ADR-0029](0029-plugin-build-and-delivery.md) lets the plugin read one Qdrant address and start the search CLI, and nothing else. This decision adds one more address that the user can choose.

### 본문과 규칙

#### Context

##### Problem and Drivers

The vault keeps its own Qdrant index and embedding model only for this plugin. The project owner wants the vault's search and related notes to come from the owner's Wiki, which collects the pushed notes and answers over one HTTPS API, and wants the old parts removed only after a comparison.

##### Decision Scope

Where the panel and the semantic search get their results, and how the plugin holds the access. The consumers are the plugin's user and the Wiki's API.

#### Options

##### Considered Options

| Option | Benefit | Cost and Risk | Reason |
| --- | --- | --- | --- |
| Both sources, chosen by a setting, Qdrant as default | The two can be compared on the same notes, and going back is one click | Two code paths for a time | Chosen |
| Replace Qdrant at once | One code path | The panel stops if the Wiki is not ready, and nothing is left to compare with | Rejected |
| A second plugin for the Wiki | No change here | The panel and the graph would exist twice | Rejected |

##### Trade-offs

The Wiki knows a note only after it is pushed and collected, so its answers can be older than the file. The plugin shows them and says so, where the Qdrant source hides them.

#### Decision

##### Chosen Option

- Amended by [ADR-0032](0032-wiki-only-search.md): the setting is gone and the Wiki is the only source. The points below about the API, the token and the requests stay in effect.
- A setting chooses the source for the panel and the semantic search together. The default stays Qdrant, and the plugin sends nothing to the Wiki until the user changes it.
- `src/wiki.ts` holds everything about the Wiki. The plugin reads its HTTPS address and a read-only token from SecretStorage only.
- The plugin sends the open note's path, the search text, the project name and the exclusions. It never sends note text.
- The personal bundle is excluded in the request and again in the answer. An excluded open note is not sent at all.
- The plugin reads contract version 1 of the API. Another major version stops with a request to update the plugin.
- One lookup of related notes runs at a time. Only opening or unpinning a note, the refresh command and a saved setting send one; a changed, renamed or deleted note does not. An answer is kept for five minutes at most.
- The Wiki has its own lowest similarity, because another model gives other values.

##### Authority and Effect

The project owner approved the direction and this implementation on 2026-12-30. It takes effect with SPEC-0071.

#### Consequences

##### Impacts

The plugin can reach a second address. The Qdrant source, the CLI and the index update work as before.

##### Follow-up

SPEC-0071 applies the decision, and its Task records the evidence. After a comparison on real notes the project owner decides whether the Wiki becomes the default and whether the Qdrant source is removed. That removal needs its own decision.

## 적용과 확인

### 적용 방법

A change to the Wiki source keeps these points or amends this decision first.

### 확인 기준

The tests in `tests/application/wiki.unit.test.mjs` and `tests/application/plugin.wiki.integration.test.mjs` show the decision applied.

## 관계와 출처

### 관련 문서

| Relation | Target | Purpose |
| --- | --- | --- |
| requires | [REQ-0001](../../01.requirements/0001-project-intake.md) | The owning Requirement |
| requires | [ADR-0029](0029-plugin-build-and-delivery.md) | The decision that this one extends with a second address |
| cites | [ADR-0032](0032-wiki-only-search.md) | Amends this decision: the Wiki is the only source |

### 외부 근거

The API's contract was given by the Wiki's maintainers on 2026-12-30. The tests hold its shape with made-up values.
