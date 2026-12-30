/**
 * Pure unit tests for src/core.ts and static read-only source guarantees.
 * No Obsidian runtime or esbuild bundle is required: Node 26 imports src/core.ts directly.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  core,
  DEFAULTS,
  LIMIT,
  MAX_LIMIT,
  MAX_SCORE,
  MIN_LIMIT,
  MIN_SCORE,
  RevisionCache,
} from "../../src/core.ts";

const repoRoot = path.resolve(import.meta.dirname, "../..");
const source = ["src/main.ts", "src/core.ts", "src/wiki.ts"]
  .map((file) => readFileSync(path.join(repoRoot, file), "utf8"))
  .join("\n");

test("an invalidated pending lookup cannot repopulate the path cache", async () => {
  const cache = new RevisionCache();
  let finish;
  const old = cache.get(
    "a",
    () =>
      new Promise((resolve) => {
        finish = resolve;
      }),
  );
  cache.clear();
  const fresh = await cache.get("a", async () => "fresh");
  finish("old");
  await old;
  assert.equal(fresh, "fresh");
  assert.equal(await cache.get("a", async () => "wrong"), "fresh");
  cache.clear();
  assert.equal(await cache.get("a", async () => "changed"), "changed");
});

test("layout puts closer notes nearer the centre and keeps every node in the box", () => {
  const items = [0.9, 0.8, 0.7, 0.5].map((score, i) => ({ path: `20_ZK/${i}.md`, score }));
  const pos = core.layout(items);
  const dist = pos.map((p) => Math.hypot(p.x - 100, p.y - 100));
  assert.deepEqual(
    [...dist].sort((a, b) => a - b),
    dist,
    "radius grows as score falls",
  );
  assert.ok(pos.every((p) => p.x >= 0 && p.x <= 200 && p.y >= 0 && p.y <= 200));
  const one = core.layout([{ path: "20_ZK/x.md", score: 0.7 }]);
  assert.ok(Number.isFinite(one[0].x) && Number.isFinite(one[0].y));
  assert.equal(core.rootClass("20_ZK/a.md"), "vrn-zk");
  assert.equal(core.rootClass("40_Journal/a.md"), "vrn-other");
});

test("an excerpt drops headings and line breaks and stays short", () => {
  assert.equal(core.excerpt("### H\nfirst   line\nsecond"), "first line second");
  assert.equal(core.excerpt("## 상세 설명"), "");
  assert.equal(core.excerpt("x".repeat(300)).length, 160);
});

test("the plugin starts no process and reads no environment variable", () => {
  assert.doesNotMatch(source, /child_process|process\.env|node:fs/u);
});

// isExcluded of the vault's search CLI (blog-data scripts/lib/search/vault-semantic-search.mjs
// at 0.4.0), evaluated per file and pattern: the patterns that exclude each file.
// The table does not follow later CLI changes; refresh it when the CLI's isExcluded changes.
const CLI_EXCLUDED = [
  ["30_PARA/39_Archives/x.md", ["30_PARA/39_Archives"]],
  ["30_PARA/39_ArchivesX/x.md", []],
  ["20_ZK/AGENTS.md", ["AGENTS.md", "20_ZK/*.md"]],
  ["README.md", ["**/README.md"]],
  ["30_PARA/a/README.md", ["**/README.md"]],
  ["20_ZK/20_ZK-Dashboard.md", ["*-Dashboard.md", "20_ZK/*.md"]],
  ["20_ZK/sub/n.md", []],
  ["10_Inbox/a.md", ["10_Inbox"]],
];

test("exclusion patterns mean the same as the CLI's", () => {
  const patterns = [
    "30_PARA/39_Archives",
    "AGENTS.md",
    "**/README.md",
    "*-Dashboard.md",
    "20_ZK/*.md",
    "10_Inbox",
  ];
  for (const [file, expected] of CLI_EXCLUDED) {
    assert.deepEqual(
      patterns.filter((pattern) => core.excluded(file, [pattern])),
      expected,
      file,
    );
  }
});

test("synthetic exclusion contract matches the pinned blog-data implementation", () => {
  const fixture = JSON.parse(
    readFileSync(path.join(repoRoot, "tests/application/fixtures/exclusion-contract.json"), "utf8"),
  );
  for (const [i, file] of fixture.files.entries()) {
    assert.deepEqual(
      fixture.patterns.map((pattern) => core.excluded(file, [pattern])),
      fixture.expected[i],
      file,
    );
  }
});

test("the personal bundle is excluded whatever the patterns say, as in the CLI", () => {
  const fixture = JSON.parse(
    readFileSync(path.join(repoRoot, "tests/application/fixtures/exclusion-contract.json"), "utf8"),
  );
  for (const [file, expected] of fixture.without_patterns)
    assert.equal(core.excluded(file, []), expected, file);
});

test("characters that cannot be seen are shown as their code, and links keep the original text", () => {
  const cases = [
    ["관련 노트 é\t끝\n줄", "관련 노트 é\t끝\n줄"],
    ["관련\u200B노트", "관련[U+200B]노트"],
    ["x\u202Efdp.md", "x[U+202E]fdp.md"],
    ["\uFEFF제목\u0007", "[U+FEFF]제목[U+0007]"],
    ["\u3164", "[U+3164]"],
    ["a\u200Db", "a[U+200D]b"],
    ["\u{1F468}\u200D\u{1F469}\u200D\u{1F467}", "\u{1F468}\u200D\u{1F469}\u200D\u{1F467}"],
    ["\u{E0041}", "[U+E0041]"],
    ["가\u200D\u{1F600}", "가[U+200D]\u{1F600}"],
    [
      "\u2764\uFE0F\u200D\u{1F525} 1\uFE0F\u20E3 \u{1F469}\u{1F3FD}\u200D\u{1F4BB}",
      "\u2764\uFE0F\u200D\u{1F525} 1\uFE0F\u20E3 \u{1F469}\u{1F3FD}\u200D\u{1F4BB}",
    ],
    ["가\uFE0F\u{E0100}\u034F\u2800\u2028", "가[U+FE0F][U+E0100][U+034F][U+2800][U+2028]"],
    ["2026\uFE0F", "2026[U+FE0F]"],
    [2026, "2026"], // a stored title can be a number, as in `title: 2026`
    ["\u0600 \u06DD 가\u1161", "\u0600 \u06DD 가\u1161"],
  ];
  for (const [text, expected] of cases) assert.equal(core.visible(text), expected);
  assert.equal(core.visible(core.excerpt("\uFEFF 본\uFEFF문\n\n 끝 ")), "[U+FEFF] 본[U+FEFF]문 끝");
  assert.equal(core.place("a\u200B/b.md", ""), "a[U+200B]/b.md");
  assert.equal(core.place("a/b.md", "소\u200B제목"), "a/b.md › 소[U+200B]제목");
  assert.equal(core.wikilink({ path: "a\u200B/b.md", title: "b\u200B" }), "[[a\u200B/b|b\u200B]]");
  const group = core.folderGroup("a\u200B/b.md");
  assert.deepEqual([group.key, group.label], ["a\u200B", "a[U+200B]"]);
});

test("force layout settles every note inside the box with a gap between them", () => {
  const items = [0.92, 0.91, 0.9, 0.89, 0.88, 0.87, 0.86, 0.85, 0.84, 0.83].map((score, i) => ({
    path: `20_ZK/${i}.md`,
    score,
  }));
  const pos = core.forceLayout(items, [
    [0, 1, 0.95],
    [2, 3, 0.93],
  ]);
  assert.equal(pos.length, 10);
  assert.ok(pos.every((p) => p.x >= 10 && p.x <= 190 && p.y >= 10 && p.y <= 190));
  let min = Infinity;
  for (let i = 0; i < pos.length; i++)
    for (let j = i + 1; j < pos.length; j++)
      min = Math.min(min, Math.hypot(pos[i].x - pos[j].x, pos[i].y - pos[j].y));
  assert.ok(min >= 18, `closest pair ${min.toFixed(1)}`);
  assert.ok(
    pos.every((p) => Math.hypot(p.x - 100, p.y - 100) >= 25),
    "no note sits on the centre",
  );
  assert.deepEqual(core.forceLayout([], []), []);
});

test("link list", () => {
  assert.equal(
    core.linkList([
      { path: "20_ZK/a.md", title: "A" },
      { path: "30_PARA/b c.md", title: "B" },
    ]),
    "- [[20_ZK/a|A]]\n- [[30_PARA/b c|B]]",
  );
});

test("isVaultMarkdownPath accepts vault-relative markdown paths and rejects unsafe traversal", () => {
  for (const valid of ["note.md", "20_ZK/a.md", "30_PARA/sub/my note.md"]) {
    assert.equal(core.isVaultMarkdownPath(valid), true, valid);
  }
  for (const invalid of [
    "",
    "20_ZK/a.txt",
    "../secret.md",
    "20_ZK/../secret.md",
    "./a.md",
    "/etc/passwd.md",
    "20_ZK//a.md",
    "20_ZK\\a.md",
    "C:/vault/a.md",
    "20_ZK/a\0.md",
    null,
    123,
  ]) {
    assert.equal(core.isVaultMarkdownPath(invalid), false, String(invalid));
  }
});

test("manifest.json and package.json stay version-synchronized for BRAT releases", () => {
  const manifest = JSON.parse(readFileSync(path.join(repoRoot, "manifest.json"), "utf8"));
  const pkg = JSON.parse(readFileSync(path.join(repoRoot, "package.json"), "utf8"));
  assert.equal(manifest.id, "vault-related-notes");
  assert.equal(manifest.isDesktopOnly, true);
  assert.match(manifest.version, /^[0-9]+\.[0-9]+\.[0-9]+$/u);
  assert.equal(
    manifest.version,
    pkg.version,
    "manifest.json and package.json versions must match before release tagging",
  );
});

test("no user-visible text names a private server", () => {
  assert.doesNotMatch(source, /서버 [AB]|home\.arpa/u);
});

test("limit normalization clamps valid integers to [1, 50] and falls back to default", () => {
  assert.equal(DEFAULTS.limit, LIMIT);
  assert.equal(MIN_LIMIT, 1);
  assert.equal(MAX_LIMIT, 50);
  assert.equal(core.normalizeLimit(undefined), LIMIT);
  assert.equal(core.normalizeLimit(null), LIMIT);
  assert.equal(core.normalizeLimit(""), LIMIT);
  assert.equal(core.normalizeLimit("   "), LIMIT);
  assert.equal(core.normalizeLimit("abc"), LIMIT);
  assert.equal(core.normalizeLimit(Number.NaN), LIMIT);
  assert.equal(core.normalizeLimit(Number.POSITIVE_INFINITY), LIMIT);
  assert.equal(core.normalizeLimit(0), 1);
  assert.equal(core.normalizeLimit(-5), 1);
  assert.equal(core.normalizeLimit("1"), 1);
  assert.equal(core.normalizeLimit(" 24 "), 24);
  assert.equal(core.normalizeLimit(12.6), 13);
  assert.equal(core.normalizeLimit(50), 50);
  assert.equal(core.normalizeLimit(999), 50);
});

test("isNewTabModifier respects macOS Cmd-only vs Ctrl/Meta on other platforms", () => {
  assert.equal(core.isNewTabModifier({ ctrlKey: true, metaKey: false }, "darwin"), false);
  assert.equal(core.isNewTabModifier({ ctrlKey: false, metaKey: true }, "darwin"), true);
  assert.equal(core.isNewTabModifier({ ctrlKey: true, metaKey: true }, "darwin"), true);
  assert.equal(core.isNewTabModifier({ ctrlKey: true, metaKey: false }, "win32"), true);
  assert.equal(core.isNewTabModifier({ ctrlKey: false, metaKey: true }, "linux"), true);
  assert.equal(core.isNewTabModifier({ ctrlKey: false, metaKey: false }, "win32"), false);
});

test("DESIGN.md and styles.css align with hy.design-system console/Operate tokens and Obsidian host priority", () => {
  const design = readFileSync(path.join(repoRoot, "DESIGN.md"), "utf8");
  const css = readFileSync(path.join(repoRoot, "styles.css"), "utf8");
  assert.doesNotMatch(design, /<Color>|<Dimension>|fontFamily:\s*<string>/u);
  assert.match(design, /hy\.design-system/u);
  assert.match(design, /#0B6485/u);
  assert.match(design, /#4CC3E6/u);
  assert.match(css, /\.vrn-view[\s\S]*--vrn-accent:\s*#0B6485/iu);
  assert.match(css, /\.theme-dark\s+\.vrn-view[\s\S]*--vrn-accent:\s*#4CC3E6/iu);
  assert.match(css, /var\(--interactive-accent,\s*var\(--vrn-accent\)\)/u);
  assert.match(css, /word-break:\s*keep-all/u);
  assert.match(css, /:focus-visible/u);
  assert.match(css, /prefers-reduced-motion:\s*reduce/u);
  assert.match(css, /prefers-contrast:\s*more/u);
  assert.match(css, /max\(var\(--font-ui-smaller,\s*12px\),\s*12px\)/u);
});

test("minScore normalization clamps to [0, 1]", () => {
  assert.equal(DEFAULTS.wikiMinScore, 0);
  assert.equal(MIN_SCORE, 0);
  assert.equal(MAX_SCORE, 1);
  assert.equal(core.normalizeMinScore(undefined), 0);
  assert.equal(core.normalizeMinScore(null), 0);
  assert.equal(core.normalizeMinScore(""), 0);
  assert.equal(core.normalizeMinScore("   "), 0);
  assert.equal(core.normalizeMinScore("abc"), 0);
  assert.equal(core.normalizeMinScore(Number.NaN), 0);
  assert.equal(core.normalizeMinScore(Number.POSITIVE_INFINITY), 0);
  assert.equal(core.normalizeMinScore(-0.5), 0);
  assert.equal(core.normalizeMinScore("0.75"), 0.75);
  assert.equal(core.normalizeMinScore(0.756), 0.76);
  assert.equal(core.normalizeMinScore(1.5), 1);
});

test("wikilink formats path without .md and folderGroup assigns known, custom deterministic, and root groups", () => {
  assert.equal(core.wikilink({ path: "20_ZK/note.md", title: "Note" }), "[[20_ZK/note|Note]]");
  assert.equal(core.wikilink({ path: "plain", title: "Plain" }), "[[plain|Plain]]");
  assert.deepEqual(core.folderGroup("10_Inbox/a.md"), {
    key: "10_Inbox",
    cls: "vrn-inbox",
    label: "Inbox",
  });
  assert.deepEqual(core.folderGroup("20_ZK/a.md"), { key: "20_ZK", cls: "vrn-zk", label: "ZK" });
  assert.deepEqual(core.folderGroup("30_PARA/a.md"), {
    key: "30_PARA",
    cls: "vrn-para",
    label: "PARA",
  });
  assert.deepEqual(core.folderGroup("orphan.md"), {
    key: "__other__",
    cls: "vrn-other",
    label: "기타",
  });
  const custom1 = core.folderGroup("40_Journal/day.md");
  const custom2 = core.folderGroup("40_Journal/other.md");
  assert.deepEqual(custom1, custom2, "custom folder grouping is deterministic");
  assert.equal(custom1.key, "40_Journal");
  assert.equal(custom1.label, "40_Journal");
  assert.match(custom1.cls, /^vrn-cat-[1-4]$/u);
  assert.equal(
    core.rootClass("40_Journal/day.md"),
    "vrn-other",
    "rootClass stays backwards-compatible",
  );
});

test("filterAndSort and filterGraph filter by link state, folder group, and query, sort cleanly, and remap peer edges", () => {
  const items = [
    {
      path: "20_ZK/beta.md",
      title: "Beta",
      heading: "Intro",
      excerpt: "vector search",
      score: 0.92,
    },
    {
      path: "10_Inbox/alpha.md",
      title: "Alpha",
      heading: "Plan",
      excerpt: "graph notes",
      score: 0.85,
    },
    {
      path: "40_Journal/gamma.md",
      title: "Gamma",
      heading: "Retro",
      excerpt: "daily log",
      score: 0.78,
    },
  ];
  const linked = new Set(["20_ZK/beta.md"]);
  const isLinked = (p) => linked.has(p);

  assert.deepEqual(
    core.filterAndSort(items, isLinked, { unlinkedOnly: true }).map((i) => i.path),
    ["10_Inbox/alpha.md", "40_Journal/gamma.md"],
  );
  assert.deepEqual(
    core.filterAndSort(items, isLinked, { linkState: "linked" }).map((i) => i.path),
    ["20_ZK/beta.md"],
  );
  assert.deepEqual(
    core.filterAndSort(items, isLinked, { hiddenGroups: ["10_Inbox"] }).map((i) => i.path),
    ["20_ZK/beta.md", "40_Journal/gamma.md"],
  );
  assert.deepEqual(
    core.filterAndSort(items, isLinked, { query: "RETRO" }).map((i) => i.path),
    ["40_Journal/gamma.md"],
  );
  assert.deepEqual(
    core.filterAndSort(items, isLinked, { sort: "unlinked" }).map((i) => i.path),
    ["10_Inbox/alpha.md", "40_Journal/gamma.md", "20_ZK/beta.md"],
  );
  assert.deepEqual(
    core.filterAndSort(items, isLinked, { sort: "title" }).map((i) => i.title),
    ["Alpha", "Beta", "Gamma"],
  );
  assert.deepEqual(
    core.filterAndSort(items, isLinked, { sort: "path" }).map((i) => i.path),
    ["10_Inbox/alpha.md", "20_ZK/beta.md", "40_Journal/gamma.md"],
  );

  const result = {
    items,
    edges: [
      [0, 1, 0.9],
      [1, 2, 0.8],
      [0, 2, 0.75],
    ],
  };
  const filteredGraph = core.filterGraph(result, isLinked, { unlinkedOnly: true });
  assert.deepEqual(
    filteredGraph.items.map((i) => i.path),
    ["10_Inbox/alpha.md", "40_Journal/gamma.md"],
  );
  assert.deepEqual(filteredGraph.edges, [[0, 1, 0.8]], "kept peer edge remaps from [1,2] to [0,1]");
});

test("fitViewBox, labelOffsets, and edgeStyle produce deterministic bounded geometry and monotonic weights", () => {
  const emptyBox = core.fitViewBox([]);
  assert.ok(emptyBox.w >= 120 && emptyBox.h >= 120);
  const tightBox = core.fitViewBox([{ x: 105, y: 105 }]);
  const wideBox = core.fitViewBox([
    { x: 10, y: 15 },
    { x: 190, y: 185 },
  ]);
  assert.ok(wideBox.w > tightBox.w && wideBox.h > tightBox.h, "viewBox adapts to node spread");
  assert.ok(
    wideBox.x < 10 && wideBox.x + wideBox.w > 190 && wideBox.y < 15 && wideBox.y + wideBox.h > 185,
  );

  const crowded = [
    { x: 100, y: 60 },
    { x: 102, y: 61 },
    { x: 100, y: 100 },
  ];
  const offsets = core.labelOffsets(crowded, ["Alpha Note", "Beta Note", "Center Near"]);
  assert.equal(offsets.length, 3);
  assert.deepEqual(
    offsets,
    core.labelOffsets(crowded, ["Alpha Note", "Beta Note", "Center Near"]),
    "deterministic",
  );
  const sep = Math.hypot(offsets[0].x - offsets[1].x, offsets[0].y - offsets[1].y);
  assert.ok(sep >= 8, `colliding labels separate (got ${sep.toFixed(2)})`);
  for (let i = 0; i < crowded.length; i++) {
    assert.ok(Math.abs(offsets[i].x - crowded[i].x) <= 20, "x stays near node");
    assert.ok(
      offsets[i].y - crowded[i].y >= -18 && offsets[i].y - crowded[i].y <= 26,
      "y stays near node",
    );
  }

  const lo = core.edgeStyle(0.5, 0.5, 0.9);
  const mid = core.edgeStyle(0.7, 0.5, 0.9);
  const hi = core.edgeStyle(0.9, 0.5, 0.9);
  const equal = core.edgeStyle(0.8, 0.8, 0.8);
  assert.ok(lo.width < mid.width && mid.width < hi.width);
  assert.ok(lo.width >= 0.55 && hi.width <= 1.85);
  assert.deepEqual(equal, hi);
});

test("DESIGN.md and styles.css define SPEC-0064 category tokens and graph/panel components", () => {
  const design = readFileSync(path.join(repoRoot, "DESIGN.md"), "utf8");
  const css = readFileSync(path.join(repoRoot, "styles.css"), "utf8");
  for (const cls of [
    ".vrn-pin",
    ".vrn-controls",
    ".vrn-filter-chip",
    ".vrn-graph-toolbar",
    ".vrn-inspector",
    ".vrn-item-actions",
  ]) {
    assert.ok(design.includes(cls), `DESIGN.md documents ${cls}`);
    assert.ok(css.includes(cls), `styles.css defines ${cls}`);
  }
  for (const cat of ["--vrn-cat-1", "--vrn-cat-2", "--vrn-cat-3", "--vrn-cat-4"]) {
    assert.ok(css.includes(cat), `styles.css defines ${cat}`);
  }
  assert.doesNotMatch(
    css,
    /\.vrn-edge(?:-linked)?\s*\{[^}]*stroke-width\s*:/u,
    "CSS must not override SVG presentation stroke-width set by core.edgeStyle",
  );
});

test("the theme colour mixes in styles.css meet WCAG 2.2 AA in the default and Minimal themes", () => {
  const css = readFileSync(path.join(repoRoot, "styles.css"), "utf8");
  const themes = JSON.parse(
    readFileSync(new URL("./fixtures/theme-colors.json", import.meta.url), "utf8"),
  ).themes;
  const share = (pattern) => Number(css.match(pattern)[1]) / 100;
  const text = share(/--vrn-mix-text: (\d+)%/u);
  const graphic = {
    light: share(/--vrn-mix-graphic: (\d+)%/u),
    dark: share(/\.theme-dark[^{]*\{\s*--vrn-mix-graphic: (\d+)%/u),
  };
  const [light, dark] = [...css.matchAll(/--vrn-surface: (#[0-9A-Fa-f]{6});/gu)].map(
    (match) => match[1],
  );
  const surface = { light, dark };
  // A host background may be translucent (wallpaper snippets), so it cannot be a text colour.
  const supports = css.slice(css.indexOf("@supports (color: color-mix"));
  assert.match(supports, /--vrn-on-strong: var\(--vrn-surface\);/u);
  assert.doesNotMatch(css, /(?:^|\s)(?:color|fill|--vrn-on-strong): var\(--background-/mu);
  const strong = share(/--vrn-mix-strong: (\d+)%/u);
  const link = share(/--vrn-mix-link: (\d+)%/u);
  const rgb = (hex) => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));
  const mix = (a, b, part) => rgb(a).map((value, i) => value * part + rgb(b)[i] * (1 - part));
  const luminance = (color) =>
    color
      .map((value) =>
        value / 255 <= 0.04045 ? value / 255 / 12.92 : ((value / 255 + 0.055) / 1.055) ** 2.4,
      )
      .reduce((sum, value, i) => sum + value * [0.2126, 0.7152, 0.0722][i], 0);
  const contrast = (a, b) => {
    const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
    return (high + 0.05) / (low + 0.05);
  };
  for (const [name, c] of Object.entries(themes)) {
    const mode = name.endsWith("dark") ? "dark" : "light";
    const accent = mix(c.accent, c.text, strong);
    assert.ok(contrast(rgb(surface[mode]), accent) >= 4.5, `${name}: text on the strong accent`);
    for (const background of [c.primary, c.secondary, c.panel]) {
      const on = rgb(background);
      assert.ok(contrast(mix(c.muted, c.text, text), on) >= 4.5, `${name}: secondary text`);
      assert.ok(contrast(mix(c.link, c.text, link), on) >= 4.5, `${name}: link`);
      assert.ok(contrast(accent, on) >= 3, `${name}: accent graphic`);
      assert.ok(contrast(rgb(c.muted), on) >= 3, `${name}: line and input border`);
      for (const node of c.nodes) {
        assert.ok(contrast(mix(node, c.text, graphic[mode]), on) >= 3, `${name}: node ${node}`);
      }
    }
  }
  const more = css.slice(css.indexOf("@media (prefers-contrast: more)"));
  for (const [name, value] of Object.entries({ text, graphic: graphic.light, strong, link })) {
    const raised = Number(more.match(new RegExp(`--vrn-mix-${name}: (\\d+)%`, "u"))[1]) / 100;
    assert.ok(raised < value, `high contrast adds text colour to ${name}`);
  }
  assert.match(css, /\.vrn-link:hover \{\s*color: var\(--vrn-link-ink\)/u);
  assert.match(css, /\.vrn-edge \{\s*stroke: var\(--vrn-line\)/u);
  assert.doesNotMatch(readFileSync(path.join(repoRoot, "src/main.ts"), "utf8"), /stroke-opacity/u);
});
