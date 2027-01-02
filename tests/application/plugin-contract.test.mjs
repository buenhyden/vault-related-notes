// Obsidian plugin contract, security, non-destructive vault fixture, sanitization property,
// performance guardrail, and Golden Eval integrity suite (`npm run test:contract`).
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import os from "node:os";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { describe, it } from "node:test";
import { core, RevisionCache } from "../../src/core.ts";
import { wiki } from "../../src/wiki.ts";
import { checkAgentLayout } from "../../.github/scripts/verify-fast.mjs";
import { bundlePath, loadBuiltPlugin, repoRoot, serveWiki, wikiRow } from "./plugin-harness.mjs";

const MAX_BUNDLE_BYTES = 150 * 1024;
const SEMVER_RE = /^(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)$/u;

function sha256Hex(buffer) {
  return createHash("sha256").update(buffer).digest("hex");
}

function snapshotTree(dir, base = dir) {
  const map = new Map();
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      for (const [k, v] of snapshotTree(full, base)) map.set(k, v);
    } else if (entry.isFile()) {
      map.set(path.relative(base, full).replaceAll("\\", "/"), sha256Hex(readFileSync(full)));
    }
  }
  return map;
}

describe("Contract 1: Manifest, version sync, zero runtime deps, bundle budget, and static guards", () => {
  it("aligns manifest.json, package.json, package-lock.json, and CHANGELOG.md with zero runtime deps", () => {
    const manifest = JSON.parse(readFileSync(path.join(repoRoot, "manifest.json"), "utf8"));
    const pkg = JSON.parse(readFileSync(path.join(repoRoot, "package.json"), "utf8"));
    const lock = JSON.parse(readFileSync(path.join(repoRoot, "package-lock.json"), "utf8"));
    const changelog = readFileSync(path.join(repoRoot, "CHANGELOG.md"), "utf8");

    assert.equal(manifest.id, "vault-related-notes");
    assert.equal(manifest.isDesktopOnly, true);
    assert.match(manifest.version, SEMVER_RE);
    assert.match(manifest.minAppVersion, SEMVER_RE);
    assert.equal(manifest.version, pkg.version);
    assert.equal(manifest.version, lock.version);
    assert.equal(manifest.version, lock.packages?.[""]?.version);
    assert.ok(
      changelog.includes(`## [${manifest.version}]`) ||
        changelog.includes(`## ${manifest.version}`),
      `CHANGELOG.md must document current version ${manifest.version}`,
    );

    assert.equal(Object.keys(pkg.dependencies ?? {}).length, 0, "runtime dependencies must be 0");
    assert.equal(
      Object.keys(pkg.optionalDependencies ?? {}).length,
      0,
      "optionalDependencies must be 0",
    );
    assert.equal(Object.keys(pkg.peerDependencies ?? {}).length, 0, "peerDependencies must be 0");
  });

  it("keeps main.js bundle within size budget and free of process.env or child_process", () => {
    assert.ok(existsSync(bundlePath), "main.js must exist after build:bundle");
    const size = statSync(bundlePath).size;
    assert.ok(size > 0 && size <= MAX_BUNDLE_BYTES, `main.js size ${size} exceeds budget`);
    const bundle = readFileSync(bundlePath, "utf8");
    assert.equal(/\bprocess\.env\b/u.test(bundle), false, "main.js must never read process.env");
    assert.equal(
      /child_process/u.test(bundle),
      false,
      "main.js must never reference child_process",
    );
  });

  it("enforces one-way layering, child_process prohibition, and node/no-process-env via Oxlint", () => {
    for (const rel of ["src/core.ts", "src/wiki.ts"]) {
      const source = readFileSync(path.join(repoRoot, rel), "utf8");
      assert.equal(
        /from\s+["']obsidian["']/u.test(source),
        false,
        `${rel} must not import obsidian`,
      );
    }

    // Seeded negative-control probes: prove .oxlintrc.json rejects every prohibited pattern in src/.
    const oxlintPkgDir = path.join(repoRoot, "node_modules", "oxlint");
    const oxlintPkg = JSON.parse(readFileSync(path.join(oxlintPkgDir, "package.json"), "utf8"));
    const oxlintBinRel = typeof oxlintPkg.bin === "string" ? oxlintPkg.bin : oxlintPkg.bin?.oxlint;
    const oxlintEntry = path.join(oxlintPkgDir, oxlintBinRel);

    const probes = [
      {
        rel: "src/probe-env.ts",
        code: "export const leaked = process.env.WIKI_TOKEN;\n",
        pattern: /no-process-env/u,
      },
      {
        rel: "src/probe-cp.ts",
        code: 'import { spawnSync } from "node:child_process";\nexport const run = spawnSync;\n',
        pattern: /no-restricted-imports/u,
      },
      {
        rel: "src/core.ts",
        code: 'import { Plugin } from "obsidian";\nexport const bad = Plugin;\n',
        pattern: /no-restricted-imports/u,
      },
      {
        rel: "src/wiki.ts",
        code: 'import { requestUrl } from "obsidian";\nexport const bad = requestUrl;\n',
        pattern: /no-restricted-imports/u,
      },
    ];

    const tmpDir = mkdtempSync(path.join(os.tmpdir(), "vrn-oxlint-probe-"));
    try {
      mkdirSync(path.join(tmpDir, "src"), { recursive: true });
      copyFileSync(path.join(repoRoot, ".oxlintrc.json"), path.join(tmpDir, ".oxlintrc.json"));
      for (const probe of probes) {
        writeFileSync(path.join(tmpDir, probe.rel), probe.code, "utf8");
        const res = spawnSync(process.execPath, [oxlintEntry, "--deny-warnings", probe.rel], {
          cwd: tmpDir,
          encoding: "utf8",
        });
        assert.notEqual(res.status, 0, `Oxlint must fail on seeded violation ${probe.rel}`);
        assert.match(`${res.stdout}\n${res.stderr}`, probe.pattern);
      }
    } finally {
      rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it("rejects forbidden legacy AI directories (.agent/), case-folded files (Gemini.md), and invalid --root with exit code 2", () => {
    const clean = checkAgentLayout(repoRoot);
    assert.equal(clean.ok, true, `Repo layout must be clean: ${clean.violations.join("; ")}`);

    const verifyFastScript = path.join(repoRoot, ".github", "scripts", "verify-fast.mjs");
    const tmpDir = mkdtempSync(path.join(os.tmpdir(), "vrn-layout-probe-"));
    try {
      mkdirSync(path.join(tmpDir, ".Agent"), { recursive: true });
      mkdirSync(path.join(tmpDir, ".workspace-tmp"), { recursive: true });
      mkdirSync(path.join(tmpDir, "docs", "GEMINI.md"), { recursive: true });
      writeFileSync(path.join(tmpDir, "Gemini.md"), "# forbidden\n", "utf8");
      const bad = checkAgentLayout(tmpDir, { strictClean: true });
      assert.equal(bad.ok, false);
      assert.ok(bad.violations.some((v) => v.toLowerCase().includes(".agent/")));
      assert.ok(bad.violations.some((v) => v.toLowerCase().includes("gemini.md")));
      assert.ok(bad.violations.some((v) => v.includes("docs/GEMINI.md")));
      assert.ok(bad.violations.some((v) => v.includes(".workspace-tmp/")));

      // End-to-end CLI exit code 2 probes (violations, nonexistent --root, missing --layout-only, malformed flag).
      for (const args of [
        ["--root", tmpDir, "--strict-clean", "--layout-only"],
        ["--root", path.join(tmpDir, "does-not-exist"), "--layout-only"],
        ["--root", tmpDir],
        ["--root", "--layout-only"],
      ]) {
        const cli = spawnSync(process.execPath, [verifyFastScript, ...args], {
          cwd: repoRoot,
          encoding: "utf8",
        });
        assert.equal(cli.status, 2, `Expected CLI exit code 2 for ${JSON.stringify(args)}`);
      }
    } finally {
      rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});

describe("Contract 2: Non-destructive sample-vault fixture, mandatory exclusion, and SecretStorage isolation", () => {
  it("never mutates sample-vault files, never transmits note bodies, and keeps data.json secret-free", async () => {
    const vaultDir = mkdtempSync(path.join(os.tmpdir(), "vrn-sample-vault-"));
    try {
      const SENTINEL_BODY = "SENTINEL_PRIVATE_NOTE_BODY_DO_NOT_TRANSMIT_94817";
      const files = {
        "10_Inbox/inbox.md": `# Inbox\n${SENTINEL_BODY}\n`,
        "20_ZK/a.md": `# Alpha\n${SENTINEL_BODY}\n`,
        "20_ZK/b.md": "# Beta\nLinked concept.\n",
        "30_PARA/R-Personal-Briefing/private.md": "# Personal\nTop secret diary.\n",
      };
      for (const [rel, content] of Object.entries(files)) {
        const full = path.join(vaultDir, rel);
        mkdirSync(path.dirname(full), { recursive: true });
        writeFileSync(full, content, "utf8");
      }
      const before = snapshotTree(vaultDir);

      const h = loadBuiltPlugin();
      const savedPayloads = [];
      const activeFile = new h.File("20_ZK/a.md");
      h.app.vault.readBinary = async (file) => readFileSync(path.join(vaultDir, file.path));
      h.app.vault.getAbstractFileByPath = (notePath) =>
        Object.hasOwn(files, notePath) ? new h.File(notePath) : null;
      h.app.metadataCache = { resolvedLinks: {} };
      h.app.workspace.getActiveFile = () => activeFile;
      h.app.workspace.getActiveViewOfType = () => new h.MarkdownView(activeFile);

      const plugin = new h.PluginClass(h.app);
      plugin.loadData = async () => ({ exclude: "" });
      plugin.saveData = async (data) => {
        savedPayloads.push(JSON.parse(JSON.stringify(data)));
      };
      await plugin.onload();

      // Legacy secrets must be purged on load.
      assert.ok(h.deleted.includes("vault-related-notes-write-key"));
      assert.ok(h.deleted.includes("vault-related-notes-read-key"));

      const requests = serveWiki(h, () => [
        wikiRow("20_ZK/b.md", 0.91),
        wikiRow("30_PARA/R-Personal-Briefing/private.md", 0.99),
      ]);

      const view = h.getViewFactory()({ app: h.app });
      h.app.workspace.getLeavesOfType = () => [{ view }];
      await view.onOpen();
      await plugin.refresh(true);

      // Search flow also exercises /v1/search with mandatory exclusion.
      h.commands.search();
      const modal = h.getModal();
      assert.ok(modal, "Search modal should open");
      await modal.search("Alpha");

      assert.ok(requests.length >= 2, "Expected both /v1/related and /v1/search requests");
      for (const req of requests) {
        const serialized = JSON.stringify(req);
        assert.equal(
          serialized.includes(SENTINEL_BODY),
          false,
          "Note body sentinel must NEVER be transmitted to Wiki API",
        );
        assert.ok(
          Array.isArray(req.body.exclude) && req.body.exclude.includes("**/R-Personal-Briefing"),
          "Every Wiki request must carry mandatory **/R-Personal-Briefing exclusion",
        );
      }

      // Personal briefing row must never surface in rendered view items even with empty exclude setting.
      const renderedPaths = (view.last?.result?.items ?? []).map((item) => item.path);
      assert.equal(
        renderedPaths.some((p) => p.includes("R-Personal-Briefing")),
        false,
      );

      // Save settings and verify data.json holds zero credentials.
      await plugin.saveSettings();
      assert.ok(savedPayloads.length >= 1);
      const persistedText = JSON.stringify(savedPayloads);
      for (const forbidden of [
        "https://wiki.example",
        "made-up-token",
        "authorization",
        "wikiUrl",
        "wikiToken",
      ]) {
        assert.equal(
          persistedText.includes(forbidden),
          false,
          `data.json must never contain ${forbidden}`,
        );
      }

      // Sample vault files must be byte-for-byte untouched.
      const after = snapshotTree(vaultDir);
      assert.deepEqual([...after.entries()], [...before.entries()]);
    } finally {
      rmSync(vaultDir, { recursive: true, force: true });
    }
  });
});

describe("Contract 3: src/wiki.ts URL/token sanitization boundary and seeded property tests", () => {
  it("rejects all non-HTTPS, credentialed, query, fragment, and malformed URLs", () => {
    const hostileUrls = [
      "",
      "   ",
      "http://wiki.example",
      "http://127.0.0.1:8080",
      "javascript:alert(1)",
      "file:///etc/passwd",
      "data:text/html,<h1>hi</h1>",
      "ftp://wiki.example",
      "https://user:secret@wiki.example",
      "https://user@wiki.example",
      "https://wiki.example?token=secret",
      "https://wiki.example/api#fragment",
      "https://wiki.example\r\nX-Injected: 1",
      "not a url at all",
    ];
    for (const candidate of hostileUrls) {
      assert.equal(core.httpsUrl(candidate), "", `Must reject hostile URL: ${candidate}`);
    }
    assert.equal(core.httpsUrl("https://wiki.example/sub///"), "https://wiki.example/sub");
  });

  it("never leaks URL, Bearer token, or raw server body across 50+ hostile error scenarios", async () => {
    const TEST_WIKI_URL = "https://private-wiki-host-99182.internal";
    const TEST_AUTH_MARKER = "made-up-bearer-marker";
    const RAW_SERVER_LEAK = "INTERNAL_STACK_TRACE_SERVER_BODY_88311";

    const scenarios = [
      { status: 401, headers: { "Wiki-Contract": "1.0" } },
      { status: 403, headers: { "Wiki-Contract": "1.0" } },
      { status: 403, headers: {} },
      { status: 404, headers: {} },
      { status: 429, headers: { "Wiki-Contract": "1.0" } },
      { status: 500, headers: { "Wiki-Contract": "1.0" } },
      { status: 502, headers: {} },
      { status: 503, headers: { "Wiki-Contract": "1.0" } },
      { status: 418, headers: { "Wiki-Contract": "1.0" } },
      { status: 200, headers: { "content-type": "text/html", "Wiki-Contract": "1.0" } },
      { status: 200, headers: { "Wiki-Contract": "2.0" } },
      { status: 200, headers: {} },
      { throwNetwork: true },
      { badJson: true },
      { timeout: true },
    ];

    // Deterministic seeded fuzzing over extra status codes & header casings.
    let seed = 0x51a7c3;
    const nextRand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed;
    };
    for (let i = 0; i < 40; i += 1) {
      const code = [400, 401, 403, 404, 422, 429, 500, 502, 503, 504][nextRand() % 10];
      const withContract = (nextRand() & 1) === 1;
      scenarios.push({
        status: code,
        headers: withContract ? { "WIKI-CONTRACT": "1.2" } : {},
      });
    }

    for (const scenario of scenarios) {
      const call = wiki.client(
        { url: TEST_WIKI_URL, token: TEST_AUTH_MARKER },
        async () => {
          if (scenario.throwNetwork) {
            throw new Error(
              `ECONNREFUSED ${TEST_WIKI_URL} Bearer ${TEST_AUTH_MARKER} ${RAW_SERVER_LEAK}`,
            );
          }
          if (scenario.timeout) {
            return await new Promise(() => {});
          }
          return {
            status: scenario.status,
            headers: scenario.headers,
            get json() {
              if (scenario.badJson) {
                throw new SyntaxError(`Unexpected token in ${RAW_SERVER_LEAK}`);
              }
              return { error: RAW_SERVER_LEAK, url: TEST_WIKI_URL, token: TEST_AUTH_MARKER };
            },
          };
        },
        scenario.timeout ? 15 : 500,
      );

      await assert.rejects(
        () => call("/v1/related", { path: "20_ZK/a.md" }),
        (err) => {
          const msg = String(err?.message ?? "");
          assert.ok(msg.length > 0);
          assert.equal(msg.includes(TEST_WIKI_URL), false, `URL leaked: ${msg}`);
          assert.equal(msg.includes("private-wiki-host-99182"), false, `Host leaked: ${msg}`);
          assert.equal(msg.includes(TEST_AUTH_MARKER), false, `Token leaked: ${msg}`);
          assert.equal(msg.includes(RAW_SERVER_LEAK), false, `Server body leaked: ${msg}`);
          return true;
        },
      );
    }
  });

  it("enforces wiki.exclude bounds and rejects oversized search queries", async () => {
    const oversized = Array.from({ length: 260 }, (_, i) => `folder-${i}`);
    const sent = wiki.exclude([
      "*.tmp",
      "a".repeat(201),
      "README.md",
      "**/R-Personal-Briefing",
      ...oversized,
    ]);
    assert.equal(sent[0], "**/R-Personal-Briefing");
    assert.equal(sent.length, 200);
    assert.ok(sent.includes("**/README.md"));
    assert.equal(
      sent.some((entry) => entry.length > 200),
      false,
    );

    await assert.rejects(
      () =>
        wiki.search(async () => ({ status: "FOUND", results: [] }), "x".repeat(201), {
          project: "",
          exclude: [],
          state: async () => "current",
        }),
      /200자/u,
    );
  });
});

describe("Contract 4: Indexing, cache/debounce invalidation, and graph-render performance guardrails", () => {
  it("computes deterministic forceLayout + labelOffsets + fitViewBox for 50 nodes within budget", () => {
    const items = Array.from({ length: 50 }, (_, i) => ({
      path: `20_ZK/note-${i}.md`,
      title: `Note Title ${i}`,
      heading: `Section ${i}`,
      excerpt: `Excerpt text for note ${i}`,
      score: Number((0.99 - i * 0.01).toFixed(3)),
    }));
    const edges = Array.from({ length: 100 }, (_, i) => [i % 50, (i * 7 + 3) % 50, 0.85]);

    const t0 = performance.now();
    const pts1 = core.forceLayout(items, edges);
    const offsets1 = core.labelOffsets(
      pts1,
      items.map((it) => it.title),
    );
    const box1 = core.fitViewBox(pts1);
    const elapsedMs = performance.now() - t0;

    const pts2 = core.forceLayout(items, edges);
    assert.deepEqual(pts1, pts2, "forceLayout must be deterministic");
    assert.equal(offsets1.length, 50);
    assert.ok(box1.w >= 120 && box1.h >= 120);
    assert.ok(
      elapsedMs < 1000,
      `Graph layout exceeded 1000ms guardrail (${elapsedMs.toFixed(1)}ms)`,
    );
  });

  it("filters and sorts 500 synthetic items within 250ms", () => {
    const items = Array.from({ length: 500 }, (_, i) => ({
      path: `${["10_Inbox", "20_ZK", "30_PARA", "40_Misc"][i % 4]}/n-${i}.md`,
      title: `Concept ${i}`,
      heading: `Heading ${i % 10}`,
      excerpt: `Body summary snippet ${i}`,
      score: (i % 100) / 100,
    }));
    const t0 = performance.now();
    const out = core.filterGraph(
      {
        items,
        edges: [
          [0, 1, 0.9],
          [2, 3, 0.8],
        ],
      },
      (p) => p.endsWith("0.md"),
      { query: "Concept", linkState: "unlinked", sort: "unlinked" },
    );
    const elapsedMs = performance.now() - t0;
    assert.ok(out.items.length > 0);
    assert.ok(elapsedMs < 250, `filterGraph exceeded 250ms guardrail (${elapsedMs.toFixed(1)}ms)`);
  });

  it("drops stale inflight loads on RevisionCache.clear() burst within 250ms", async () => {
    const cache = new RevisionCache();
    const t0 = performance.now();
    let releaseFirst;
    const inflight = cache.get(
      "20_ZK/a.md",
      () =>
        new Promise((resolve) => {
          releaseFirst = resolve;
        }),
    );
    cache.clear();
    releaseFirst("stale-value");
    assert.equal(await inflight, "stale-value");
    assert.equal(cache.has("20_ZK/a.md"), false, "Cleared revision must not persist stale writes");
    const fresh = await cache.get("20_ZK/a.md", async () => "fresh-value");
    assert.equal(fresh, "fresh-value");
    assert.equal(cache.has("20_ZK/a.md"), true);
    assert.ok(performance.now() - t0 < 250);
  });
});

describe("Contract 5: Obsidian Golden Eval rubric and dataset integrity", () => {
  it("verifies frozen Golden Eval rubric + dataset SHA-256 link and >= 15 cases", () => {
    const evalDir = path.join(repoRoot, ".agents", "local", "evaluations");
    const rubricPath = path.join(evalDir, "vrn-obsidian-golden-rubric-1.0.0.json");
    const datasetPath = path.join(evalDir, "vrn-obsidian-golden-dataset-1.0.0.json");
    assert.ok(existsSync(rubricPath), "Golden rubric JSON must exist");
    assert.ok(existsSync(datasetPath), "Golden dataset JSON must exist");

    const rubricBytes = readFileSync(rubricPath);
    const rubric = JSON.parse(rubricBytes.toString("utf8"));
    const dataset = JSON.parse(readFileSync(datasetPath, "utf8"));

    assert.equal(rubric.record_type, "vrn_obsidian_golden_rubric");
    assert.equal(dataset.record_type, "vrn_obsidian_golden_dataset");
    assert.equal(dataset.rubric_sha256, `sha256:${sha256Hex(rubricBytes)}`);
    assert.ok(
      Array.isArray(dataset.cases) && dataset.cases.length >= 15 && dataset.cases.length <= 30,
      `Expected 15-30 Golden Eval cases, found ${dataset.cases?.length}`,
    );
    const ids = new Set(dataset.cases.map((c) => c.case_id));
    assert.equal(ids.size, dataset.cases.length, "Golden Eval case_id values must be unique");
  });
});
