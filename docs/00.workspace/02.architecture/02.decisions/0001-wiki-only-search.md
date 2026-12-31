---
title: "Wiki Only Search"
version: "1.0.2"
type: "governance/workspace-decision"
status: "active"
owner: "System Architect"
updated: "2026-12-31"
artifact_id: "WS-ADR-0001"
initial_authorization: "SPEC-0076-TSK-0002"
scope: {"subject": "Vault Related Notes", "layer": "workspace"}
---
# Wiki Only Search

## 내용 계약

### 본문과 규칙

#### Context

##### Problem and Drivers

The vault had its own Qdrant index and embedding model, used by this plugin alone, and the plugin started another program for search. The project owner wanted the vault's related notes and search to come from the owner's Wiki, which collects the pushed notes and answers over one HTTPS API, and wanted Qdrant and Ollama gone.

##### Decision Scope

Where the plugin gets related notes and search results, which outside parts it may reach and how it holds the access. It binds `src/wiki.ts`, `src/main.ts` and the settings. The data on the owner's server and the vault's own search CLI are outside this decision.

#### Options

##### Considered Options

| Option | Benefit | Cost and Risk | Reason |
| --- | --- | --- | --- |
| The Wiki alone | One path, no child process, no write key near the plugin | No panel or search while the Wiki is down or a note is not collected | Chosen |
| Both sources, with a setting | The two can be compared, and going back is one click | Qdrant and Ollama have to keep running; two sets of settings, keys and tests | Used for the comparison, then rejected |
| Qdrant alone | No change | Does not meet the request | Rejected |
| A second plugin for the Wiki | No change here | The panel and the graph would exist twice | Rejected |
| An index update started by the plugin | No terminal command | The plugin starts a program that can change and delete index entries | Used up to `0.9.2`, then withdrawn; the Wiki collects by itself |

##### Trade-offs

The Wiki knows a note only after it is pushed and collected, so an answer can be older than the file. The plugin shows such notes and says so.

#### Decision

##### Chosen Option

- The plugin asks the Wiki's HTTPS API and nothing else. It starts no child process and reads no environment variable.
- `src/wiki.ts` holds everything about the Wiki.
- The Wiki's address and a read-only token live in Obsidian `SecretStorage` only.
- The plugin sends the open note's path, the search text, the project name and the exclusions, and never note text.
- The personal bundle is excluded in the request and again in the answer. An excluded open note is not sent. The plugin applies its own exclusion rule to every answer.
- The plugin reads major version 1 of the API's contract. Another major version stops with a request to update the plugin.
- One lookup of related notes runs at a time, a changed, renamed or deleted note sends none, and an answer is reused for five minutes at most.

This list states what was chosen. [WS-AD-0003](../01.descriptions/0003-plugin-structure.md) owns the present behavior of each point.

##### Authority and Effect

The project owner approved the Wiki as a source on 2026-12-30, ordered the removal of Qdrant and Ollama on the same day, and approved the merge after a comparison on real notes. The maintainers of the Wiki gave the contract of the API on the same day. The decision is in effect on `main` and not yet in a release.

#### Consequences

##### Impacts

A user without access to the Wiki stays on `0.9.2`. Going back from a later version needs the Qdrant address and keys entered again, since the plugin deletes the retired secrets.

##### Follow-up

A change that adds another outside address, a child process, an environment variable or a write key changes this decision first. `core.unit.test.mjs`, `wiki.unit.test.mjs` and `plugin.wiki.integration.test.mjs` in `tests/application/` show it applied. Look again when the API changes its major version or the plugin has to work without the Wiki.

It answers `REQ-0001-FR-0007`, `REQ-0001-NFR-0001` and `REQ-0001-NFR-0002`, withdraws `REQ-0001-FR-0004` and `REQ-0001-FR-0006`, and takes the place of `ADR-0031` and `ADR-0032`. `ADR-0030`, the index update, was withdrawn by `ADR-0032`.
