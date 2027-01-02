# Codification Priority Rubric

1. **Zero-Token Deterministic Guard First**: If lint, typecheck, regex, or schema validation can enforce the invariant deterministically, add a check to `.oxlintrc.json` or `.github/scripts/`.
2. **Merge Existing Skill Second**: For procedural workflows overlapping an existing skill (`nameHits >= 1 || totalHits >= 2`), update that skill instead of creating a sibling.
3. **New On-Demand Skill Third**: Create a focused skill with internal `references/`, `assets/`, `scripts/`, `examples/` only when no existing skill fits.
4. **Conditional Rule Fourth**: Use path-scoped rules (`.agents/local/rules/`, `.claude/rules/`) for path-specific invariants.
5. **Governance Last**: Reserve Stage 00 (`docs/00.workspace/`) for enduring cross-cutting policies.
6. **Prune Stale Rules**: Review rules unused/unmodified for `>= 30` days to keep context lean.
