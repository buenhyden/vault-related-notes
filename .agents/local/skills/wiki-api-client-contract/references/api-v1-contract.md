---
title: "Wiki API v1 Contract Reference"
version: "1.0.0"
type: "governance/skill-reference"
status: "active"
owner: "Frontend Engineer"
updated: "2026-12-31"
scope: {"subject": "Vault Related Notes agent execution", "layer": "agent"}
---
# Wiki API v1 Contract Reference

#### Purpose

Step 1 of [Wiki API Client Contract](../SKILL.md) sends the reader here for the
exact HTTP endpoints, headers, status meanings, limits, and privacy invariants
implemented in `src/wiki.ts`.

#### Reference

| Surface | Contract |
| --- | --- |
| Transport & auth | `POST` to HTTPS-only `config.url` (`core.httpsUrl` rejects non-HTTPS, credentials in URL, query/fragment) with `Authorization: Bearer <token>`, `Accept: application/json`, `Content-Type: application/json`, `throw: false`, and `30_000` ms timeout. |
| Contract header | Response must carry `Wiki-Contract` with major version `1`. Mismatched major prompts plugin update; missing header on `403`/`404` maps to gateway allow-list or disabled-feature guidance; HTML `<500` maps to login-page error; missing header on `2xx` retries. |
| `POST /v1/related` | Sends `{ path, project?, limit: 50, exclude, links: { min_similarity: 0.6, limit: 50 } }`. Handles statuses `FOUND`, `NO_NEIGHBOR`, `NOT_COLLECTED`, `NOT_EMBEDDED`, `UNAVAILABLE`. Filters to valid vault Markdown paths, drops self/excluded/missing/`< minScore`, caps displayed links at `MAX_LINKS = 10` above `max(0.6, bestScore)`. |
| `POST /v1/search` | Rejects queries over `MAX_QUERY = 200` chars. Sends `{ query, project?, limit: 50, exclude }`. Accepts `FOUND`, `WEAK_EVIDENCE`, `NO_EVIDENCE`; deduplicates paths; formats null `similarity` with the Korean keyword-match label and finite scores to 3 decimals; reports `meaning` `OFF`/`UNAVAILABLE` and `complete === false`. |
| `wiki.check()` | Calls `/v1/search` (Korean connection-check probe, `limit: 1`, `meaning: false`) and `/v1/related` (`path: "vault-related-notes-check.md"`, `limit: 1`) without waking the embedding model. |
| Exclusion floor | `wiki.exclude()` always starts with `"**/R-Personal-Briefing"`, strips leading/trailing slashes, skips wildcards or entries `> 200` chars, caps at `200`, and prefixes bare `.md` filenames with `**/`. Local `core.excluded()` re-applies all patterns on responses. |
| Credentials & errors | URL and read-only token stay in `SecretStorage` (`vault-related-notes-wiki-url`, `vault-related-notes-wiki-token`); legacy secret IDs are purged on `onload`. Thrown errors never include the URL, token, or raw response body. |

#### Related Documents

- [Wiki API Client Contract](../SKILL.md)
- [Wiki-Only Search](../../../../../docs/00.workspace/02.architecture/02.decisions/0001-wiki-only-search.md)
- [Data Handling](../../../../../docs/00.workspace/04.quality/0002-data-handling.md)
