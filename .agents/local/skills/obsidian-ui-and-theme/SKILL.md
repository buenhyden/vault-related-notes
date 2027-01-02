---
name: "obsidian-ui-and-theme"
description: "Design and implement Obsidian sidebar, graph, modal, and settings UI for Vault Related Notes while keeping host theme compatibility, DESIGN.md console fallback tokens, WCAG 2.2 AA contrast, and keyboard accessibility. Use when changing styles.css, RelatedView, SearchModal, or settings DOM in src/main.ts."
metadata:
  title: "Obsidian UI and Theme"
  version: "1.0.0"
  type: "governance/skill"
  status: "active"
  owner: "Frontend Engineer"
  updated: "2026-12-31"
---

# Obsidian UI and Theme

## Trigger

### When to Use

Use when editing `styles.css`, `DESIGN.md`, or UI rendering in `src/main.ts`
(panel header, filter/sort controls, related list, SVG force graph, inspector,
search modal, or settings tab).

### When Not to Use

Do not use for pure Wiki API networking (`wiki-api-client-contract`) or
repository governance documentation outside the plugin UI.

## Procedure

### Steps

1. Read [DESIGN.md](../../../../DESIGN.md) and
   [Theme and Accessibility Tokens](./references/theme-tokens.md) before
   editing CSS or DOM markup.
2. Keep Obsidian host CSS custom properties primary (`--interactive-accent`,
   `--background-primary`, `--text-normal`, `--text-muted`, `--color-*`) and
   supply `hy.design-system` `console` tokens only as scoped `--vrn-*`
   fallbacks inside `.vrn-view`, `.vrn-search`, and `.vrn-search-modal`.
3. Never introduce `@buenhyden/design-tokens` or any external UI package as a
   runtime dependency (`WS-AD-0003`), and never hardcode raw hex/rgb literals
   outside scoped `--vrn-*` token declarations.
4. Preserve accessibility invariants: WCAG 2.2 AA contrast (`>= 4.5:1` text,
   `>= 3.0:1` controls/edges), `@media (prefers-contrast: more)`,
   `@media (prefers-reduced-motion: reduce)`, `>= 24px` interactive targets,
   `:focus-visible` outlines, explicit `aria-label` on icon/SVG controls,
   non-hue-only signaling, and Korean `word-break: keep-all`.
5. Keep interactive filter/sort inputs stable by updating `.vrn-body` without
   tearing down focused controls, and update `tests/application/plugin.view.integration.test.mjs`
   and contrast tests whenever UI classes, tokens, or keyboard interactions change.

#### Inputs

- Approved UI/UX requirement or defect report.
- [DESIGN.md](../../../../DESIGN.md), `styles.css`, and `src/main.ts`.
- Bundled [Theme and Accessibility Tokens](./references/theme-tokens.md).

#### Related Documents

- [Theme and Accessibility Tokens](./references/theme-tokens.md)
- [Design System](../../../../DESIGN.md)
- [Design System Policy](../../../../docs/00.workspace/04.quality/0003-design-system.md)
- [Plugin Structure](../../../../docs/00.workspace/02.architecture/01.descriptions/0003-plugin-structure.md)
- [Frontend Engineer](../../../roles/frontend-engineer.md)

### Failure Handling

- STOP if a CSS edit breaks Default or Minimal Obsidian theme contrast ratios
  in light or `.theme-dark` modes or drops `prefers-reduced-motion` handling.
- STOP if any interactive button, chip, or SVG graph node loses keyboard focus
  operability or its accessible name.

## Outputs

### Artifacts

- Updated `styles.css`, `src/main.ts`, `DESIGN.md` (when tokens or component
  contracts change), and passing view/contrast tests.

### Handoff

Record affected selectors, accessibility checks, and `npm run check` output in
the owning Spec Task or PR body.

## Verification

### Checks

| Check | Command |
| --- | --- |
| Full format, lint, typecheck, build, view/contrast tests, and LCOV floors | `npm run check` |
| Formatter verification on `styles.css` and `src/main.ts` | `npm run format` |

### Limits

Automated integration tests verify DOM structure, ARIA attributes, keyboard
events, and computed contrast formulas in Node 26; visual validation inside
Obsidian desktop with community themes remains a manual operator check.
