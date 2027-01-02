---
name: "wiki-api-client-contract"
description: "Implement or review read-only Wiki HTTPS API client behavior in src/wiki.ts and its SecretStorage wiring in src/main.ts. Use when changing /v1/related, /v1/search, connection checks, Wiki-Contract header validation, exclusion rules, or error sanitization."
metadata:
  title: "Wiki API Client Contract"
  version: "1.0.0"
  type: "governance/skill"
  status: "active"
  owner: "Frontend Engineer"
  updated: "2026-12-31"
---

# Wiki API Client Contract

## Trigger

### When to Use

Use when modifying `src/wiki.ts`, `tests/application/wiki.unit.test.mjs`, or
how `src/main.ts` reads Wiki credentials from `SecretStorage` and calls
`wiki.client`, `wiki.related`, `wiki.search`, or `wiki.check`.

### When Not to Use

Do not use for CSS/layout work (`obsidian-ui-and-theme`) or for backend Wiki
service deployment outside this repository.

## Procedure

### Steps

1. Read [Wiki API v1 Contract Reference](./references/api-v1-contract.md) and
   [WS-ADR-0001](../../../../docs/00.workspace/02.architecture/02.decisions/0001-wiki-only-search.md)
   before altering request payloads, headers, status codes, or messages.
2. Keep `src/wiki.ts` free of `obsidian` imports (accepting `Send` from
   `src/core.ts`), strictly HTTPS-only (`core.httpsUrl`), read-only, and bounded
   by `TIMEOUT_MS` (`30_000` ms) with `clearTimeout` cleanup.
3. Preserve all privacy and security invariants: never send note body text;
   always prepend `**/R-Personal-Briefing` in `wiki.exclude()`; validate
   `Wiki-Contract` major version `1`; never leak URLs, tokens, or raw server
   response text in thrown `Error` messages; store credentials only in Obsidian
   `SecretStorage` (`vault-related-notes-wiki-url`,
   `vault-related-notes-wiki-token`) and keep `data.json` secret-free.
4. Keep `wiki.check()` lightweight so connection tests do not wake the remote
   embedding model (`meaning: false` on `/v1/search` and a synthetic note path
   on `/v1/related`).
5. Add or update unit tests in `tests/application/wiki.unit.test.mjs` and
   integration tests in `tests/application/plugin.integration.test.mjs`, keeping
   `src/wiki.ts` line coverage at or above the 90% floor.

#### Inputs

- Contract change specification or Wiki API defect report.
- `src/wiki.ts`, `src/core.ts`, `src/main.ts`, and `tests/application/wiki.unit.test.mjs`.
- Bundled [Wiki API v1 Contract Reference](./references/api-v1-contract.md).

#### Related Documents

- [Wiki API v1 Contract Reference](./references/api-v1-contract.md)
- [Wiki-Only Search](../../../../docs/00.workspace/02.architecture/02.decisions/0001-wiki-only-search.md)
- [Plugin Structure](../../../../docs/00.workspace/02.architecture/01.descriptions/0003-plugin-structure.md)
- [Data Handling](../../../../docs/00.workspace/04.quality/0002-data-handling.md)
- [Frontend Engineer](../../../roles/frontend-engineer.md)
- `docs/01.requirements/0001-project-intake.md`

### Failure Handling

- STOP if any proposed payload includes vault note body content, environment
  variables, child process execution, or write/admin API endpoints.
- STOP if an error branch reflects `config.url`, `config.token`, or untrusted
  server body text back to Obsidian `Notice` or logs.
- Escalate any breaking `Wiki-Contract` major-version bump (`!= 1`) to System
  Architect and Security Engineer under a Spec Package.

## Outputs

### Artifacts

- Updated `src/wiki.ts` (and `src/main.ts` wiring when required), unit tests in
  `tests/application/wiki.unit.test.mjs`, and passing LCOV coverage output
  (`src/wiki.ts >= 90%`).

### Handoff

Record contract changes, security invariants verified, and test/coverage
evidence in the owning Spec Task or PR body.

## Verification

### Checks

| Check | Command |
| --- | --- |
| Fast unit tests including `wiki.unit.test.mjs` | `npm run test:unit` |
| Full check including `src/wiki.ts` 90% coverage floor | `npm run check` |

### Limits

Unit and integration tests stub the `Send` transport and never call a live Wiki
endpoint; gateway allow-list rules and live TLS termination require manual
verification in the operator's environment.
