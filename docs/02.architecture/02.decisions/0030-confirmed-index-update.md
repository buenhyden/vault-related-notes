---
title: "Confirmed Index Update"
version: "1.1.1"
type: "sdlc/architecture-decision"
status: "accepted"
owner: "System Architect"
updated: "2026-12-31"
layer: "architecture"
artifact_id: "ADR-0030"
initial_authorization: "SPEC-0061-TSK-0001"
scope: {"subject": "Vault Related Notes", "layer": "product"}
---
# Confirmed Index Update

## 내용 계약

### 입력과 전제

The current document is [Wiki Only Search](../../00.workspace/02.architecture/02.decisions/0001-wiki-only-search.md); this text is no longer edited.

[ADR-0029](0029-plugin-build-and-delivery.md), up to its version 1.1.1, let the plugin start the search CLI with the read-only key only and said that it "never indexes". This decision amends that one point. Since [ADR-0032](0032-wiki-only-search.md) the plugin has no index update, so nothing below is in effect; the text stays because completed Specs cite it.

### 본문과 규칙

#### Context

##### Problem and Drivers

The index does not follow the notes by itself. The user updates it with a terminal command and wants to do it from the plugin's settings. The CLI's `index` needs a write key, and version 0.4.0 removed indexing so that the plugin holds no such key.

##### Decision Scope

How the plugin starts the CLI's `index` and where its write key comes from. The consumers are the plugin's user and the vault's search CLI.

#### Options

##### Considered Options

| Option | Benefit | Cost and Risk | Reason |
| --- | --- | --- | --- |
| Node loads the vault's env file in the CLI process (`--env-file`) | The plugin never holds the write key; the same file as the terminal command | The plugin can start a process that changes the index | Chosen |
| Keep the write key in SecretStorage | No env file | The plugin holds and passes on a write key, which 0.4.0 removed | Rejected |
| Keep the terminal command only | No change of principle | Does not meet the request | Rejected |
| Index automatically | No click | Changes and deletes without a decision by the user | Rejected |

##### Trade-offs

A confirmed run can change and delete index entries. The notes themselves stay unchanged, and a new `index` run restores entries of notes that exist.

#### Decision

##### Chosen Option

- The plugin starts `index` only after the user has seen the counts of a `--dry-run` and confirmed. Pruning is a separate choice.
- The plugin passes the path of the env file. Node loads the addresses and the write key inside the CLI process. The plugin never opens the file and never reads, stores, shows or passes on a write key.
- The child gets only the variables that Node needs, so no inherited credential reaches it and none overrides the file.
- Nothing starts an index run on its own, and unloading the plugin or quitting Obsidian stops a run.
- The panel and the semantic search keep the read-only key.

##### Authority and Effect

The project owner's instruction of 2026-12-28 set this choice. It takes effect with SPEC-0061.

#### Consequences

##### Impacts

A vault that has not finished its sync could look as if notes were removed. The window warns about it, and the preview refuses a vault without any note. The CLI scans again for the confirmed run and has no limit on what a prune removes, so a vault that empties while the window is open can still lose its entries. Such a limit belongs in the CLI. A wrong env file updates another collection, as the terminal command would.

##### Follow-up

SPEC-0061 applies the decision, and its Task records the evidence. Reconsider if the CLI changes its `index` summary or its key names, or if someone asks for automatic runs.

## 적용과 확인

### 적용 방법

A change to the index update keeps these points or amends this decision first.

### 확인 기준

The tests for this decision were removed with the index update; Git history holds them.

## 관계와 출처

### 관련 문서

| Relation | Target | Purpose |
| --- | --- | --- |
| requires | [REQ-0001](../../01.requirements/0001-project-intake.md) | The owning Requirement |
| requires | [ADR-0029](0029-plugin-build-and-delivery.md) | The decision that this one amends in one point |
| cites | [ADR-0032](0032-wiki-only-search.md) | Withdraws the index update |

### 외부 근거

The Node.js command-line option `--env-file` loads variables from a file, and a variable that is already set wins over the file.
