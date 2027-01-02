# Documentation Hygiene Checklist (`docs-upkeep` / `doc-hygiene-auditor`)

1. **Bloated**: Keep active operational/policy docs focused (`<= 600` lines); split oversized monoliths.
2. **Stale**: Remove dead references (`scripts/ws.sh`, Python validators, `.workspace/`, top-level `docs/02.architecture/`, pre-2027 models).
3. **Deficient**: Ensure frontmatter (`title`, `version`, `status`, `owner`, `updated`) and required sections are complete.
4. **SSOT Violation**: Do not restate policy rules outside `docs/00.workspace/` or runtime routing outside `workspace-profile.yaml` and `.agents/config/harness-routing.json`.
5. **Code-Doc Drift**: Keep `.github/repository-surface.md`, `src/AGENTS.md`, and `tests/application/README.md` synchronized with live files and `package.json` scripts.
6. **Cross-Doc Conflict**: Verify all relative links resolve and lifecycle statuses match current truth.
7. **Undocumented Implementation**: Every tracked module in `src/` and `.github/scripts/` must be indexed in its owning surface document.
