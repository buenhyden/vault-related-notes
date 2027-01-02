---
title: "Obsidian Theme and Accessibility Tokens"
version: "1.0.0"
type: "governance/skill-reference"
status: "active"
owner: "Frontend Engineer"
updated: "2026-12-31"
scope: {"subject": "Vault Related Notes agent execution", "layer": "agent"}
---
# Obsidian Theme and Accessibility Tokens

#### Purpose

Step 1 of [Obsidian UI and Theme](../SKILL.md) sends the reader here for the
concise CSS token hierarchy, component scopes, and accessibility floors derived
from `DESIGN.md`.

#### Reference

| Area | Contract |
| --- | --- |
| Root scopes | `.vrn-view`, `.vrn-search`, `.vrn-search-modal` define `--vrn-*` tokens with `.theme-dark` Midnight overrides; never pollute global Obsidian styles. |
| Variable precedence | Obsidian host variables first (`--interactive-accent`, `--background-primary`, `--background-secondary`, `--text-normal`, `--text-muted`, `--background-modifier-border`), `hy.design-system` `console` tokens as fallbacks. |
| Contrast floors | Normal text `>= 4.5:1`, controls and graph edges `>= 3.0:1` (WCAG 2.2 AA). Use `color-mix` with `--text-normal` for `--vrn-text-2`, `--vrn-strong`, `--vrn-link-ink`, and `--vrn-node-*`; use opaque `--vrn-surface` for text on accent fills. |
| High contrast & motion | Reinforce mixes and dividers under `@media (prefers-contrast: more)`; suppress transitions and animations under `@media (prefers-reduced-motion: reduce)`. |
| Typography & Korean copy | Inherit `--font-interface`; metadata floor `max(var(--font-ui-smaller, 12px), 12px)`; `font-variant-numeric: tabular-nums` on `.vrn-score`; `word-break: keep-all` with `overflow-wrap: anywhere` on paths and excerpts. |
| Targets & signaling | Minimum `24px` height on buttons, selects, and legend chips (WCAG 2.5.8). Pair color with labels/strokes (linked-state badge in Korean UI, solid linked vs dashed peer edges, legend text). |
| Layering & modals | Inherit native Obsidian `Modal` and `Menu` top-layer stacking; avoid arbitrary `z-index` overrides. |

#### Related Documents

- [Obsidian UI and Theme](../SKILL.md)
- [Design System](../../../../../DESIGN.md)
- [Design System Policy](../../../../../docs/00.workspace/04.quality/0003-design-system.md)
