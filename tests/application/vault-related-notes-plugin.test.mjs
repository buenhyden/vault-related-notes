/**
 * The plugin's core logic against a fake Qdrant. src/core.ts has no Obsidian import, so Node
 * loads it directly (type stripping); src/main.ts is read as text for the checks on what the
 * panel never does.
 */
import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import test from "node:test";
import { core, DEFAULT_CLI, DEFAULTS, RevisionCache } from "../../src/core.ts";

const repoRoot = path.resolve(import.meta.dirname, "../..");
const source = ["src/main.ts", "src/core.ts"]
  .map((file) => readFileSync(path.join(repoRoot, file), "utf8"))
  .join("\n");

const KEY = "read-only-key-123";
const BASIC = "vault-search:pass-456";
const env = {
  VAULT_SEARCH_QDRANT_URL: "https://qdrant.example/",
  VAULT_SEARCH_QDRANT_BASIC_AUTH: BASIC,
  VAULT_RELATED_QDRANT_API_KEY: KEY,
  VAULT_SEARCH_QDRANT_API_KEY: "fake-write-key",
};

function fakeSend(points, calls) {
  return async (request) => {
    calls.push(request);
    const body = JSON.parse(request.body);
    if (request.url.endsWith("/points/scroll")) {
      const own = points.filter((p) => p.payload.path === body.filter.must[0].match.value);
      return {
        status: 200,
        headers: { "content-type": "application/json" },
        json: { result: { points: own } },
      };
    }
    // Only routes on the gateway's qdrant-api path list are used.
    assert.ok(request.url.endsWith("/points/query"));
    const skip = body.filter.must_not[0].match.value;
    const scored = points.filter((p) => p.payload.path !== skip).slice(0, body.limit);
    return {
      status: 200,
      headers: { "content-type": "application/json" },
      json: { result: { points: scored } },
    };
  };
}

const point = (id, notePath, score, heading = "", vector = [1, 0]) => ({
  id,
  score,
  vector,
  payload: { path: notePath, title: notePath.split("/").pop(), heading, embed_contract: "c1" },
});

test("uses only the read-only key and the Basic credential", () => {
  const config = core.readConfig(env);
  assert.equal(config.url, "https://qdrant.example");
  assert.equal(config.collection, "vault-notes");
  assert.deepEqual(config.headers, {
    authorization: `Basic ${Buffer.from(BASIC).toString("base64")}`,
    "api-key": KEY,
  });
});

test("values saved in settings win over environment variables, empty ones fall back", () => {
  const saved = {
    url: "https://saved.example/",
    collection: "notes-b",
    basic: "saved:pw",
    key: "saved-key",
  };
  const config = core.readConfig(env, saved);
  assert.equal(config.url, "https://saved.example");
  assert.equal(config.collection, "notes-b");
  assert.deepEqual(config.headers, {
    authorization: `Basic ${Buffer.from("saved:pw").toString("base64")}`,
    "api-key": "saved-key",
  });
  const fallback = core.readConfig(env, { url: "", collection: "", basic: "", key: "" });
  assert.deepEqual(fallback, core.readConfig(env));
  assert.deepEqual(core.readConfig({}, {}).headers, {});
});

test("invalid or non-HTTPS Qdrant addresses do not reach the transport", async () => {
  for (const url of ["http://qdrant.example", "https://u:p@qdrant.example", "https://qdrant.example/?x=1", "https://qdrant.example/?", "https://qdrant.example/#", "invalid"]) {
    const config = core.readConfig(env, { url });
    assert.equal(config.url, "");
    assert.equal(core.cliEnv(env, { url }).VAULT_SEARCH_QDRANT_URL, undefined);
    await assert.rejects(core.client({ ...config, url }, () => assert.fail("request was sent"))("/points/scroll", {}), /HTTPS/u);
  }
});

test("neighbours are limited to the open note's embedding contract", async () => {
  const calls = [];
  const own = point("p1", "20_ZK/a.md", 1);
  own.payload.embed_contract = "c2";
  const call = core.client(
    core.readConfig(env),
    fakeSend([own, point("p2", "20_ZK/b.md", 0.9)], calls),
  );
  await core.related(call, "20_ZK/a.md", 10);
  const query = JSON.parse(calls.find((c) => c.url.endsWith("/points/query")).body);
  assert.deepEqual(query.filter.must, [{ key: "embed_contract", match: { value: "c2" } }]);
});

test("a note without a contract is not indexed; a mixed note averages one contract only", async () => {
  const legacy = point("p1", "20_ZK/a.md", 1);
  delete legacy.payload.embed_contract;
  const call = core.client(core.readConfig(env), fakeSend([legacy], []));
  assert.equal(await core.related(call, "20_ZK/a.md", 10), null);
  const calls = [];
  const older = point("p2", "20_ZK/a.md", 1);
  older.payload.embed_contract = "c0";
  const mixed = core.client(
    core.readConfig(env),
    // The stale chunk comes back first; the contract most chunks carry still wins.
    fakeSend([older, point("p1", "20_ZK/a.md", 1), point("p3", "20_ZK/a.md", 1)], calls),
  );
  await core.related(mixed, "20_ZK/a.md", 10);
  const query = JSON.parse(calls.find((c) => c.url.endsWith("/points/query")).body);
  assert.deepEqual(query.query.recommend.positive, ["p1", "p3"]);
  assert.deepEqual(query.filter.must, [{ key: "embed_contract", match: { value: "c1" } }]);
});

test("related notes come from the note's own chunks, one row per other note", async () => {
  const points = [
    point("a0", "20_ZK/a.md", 1),
    point("a1", "20_ZK/a.md", 1),
    point("b0", "20_ZK/b.md", 0.71, "Intro", [0, 1]),
    point("b1", "20_ZK/b.md", 0.93, "Detail", [1, 0.1]),
    point("c0", "30_PARA/c.md", 0.8, "", [1, 0]),
    point("d0", "10_Inbox/d.md", 0.6, "", [0, 1]),
  ];
  const calls = [];
  const call = core.client(core.readConfig(env), fakeSend(points, calls));
  const { items, edges } = await core.related(call, "20_ZK/a.md", 10);
  assert.deepEqual(
    items.map((i) => [i.path, i.score, i.heading]),
    [
      ["20_ZK/b.md", 0.93, "Detail"],
      ["30_PARA/c.md", 0.8, ""],
      ["10_Inbox/d.md", 0.6, ""],
    ],
  );
  assert.ok(
    items.every((i) => !("vector" in i)),
    "vectors are not kept after the edges",
  );
  // b's best chunk [1, 0.1] is close to c [1, 0]; d [0, 1] is close to neither.
  assert.deepEqual(
    edges.map(([i, j]) => [i, j]),
    [[0, 1]],
  );
  const query = JSON.parse(calls[1].body);
  assert.equal(query.with_vector, true);
  assert.deepEqual(query.query.recommend.positive, ["a0", "a1"]);
  assert.ok(
    calls.every((c) => c.url.startsWith("https://qdrant.example/collections/vault-notes/")),
  );
  assert.ok(calls.every((c) => !JSON.stringify(c).includes("fake-write-key")));
});

test("an unindexed note returns null without a query", async () => {
  const calls = [];
  const call = core.client(core.readConfig(env), fakeSend([], calls));
  assert.equal(await core.related(call, "10_Inbox/new.md"), null);
  assert.equal(calls.length, 1);
});

test("only current source chunks and current existing neighbours are displayed", async () => {
  const own = point("a", "20_ZK/a.md", 1);
  own.payload.file_sha256 = "current-a";
  const current = point("b", "20_ZK/b.md", 0.9);
  current.payload.file_sha256 = "current-b";
  const stale = point("c", "20_ZK/c.md", 0.8);
  stale.payload.file_sha256 = "old";
  const missing = point("d", "20_ZK/deleted.md", 0.7);
  missing.payload.file_sha256 = "gone";
  const read = async (p, sha) => ({ "20_ZK/a.md": "current-a", "20_ZK/b.md": "current-b", "20_ZK/c.md": "new" }[p] === sha);
  const calls = [];
  const call = core.client(core.readConfig(env), fakeSend([own, current, stale, missing], calls));
  const result = await core.related(call, "20_ZK/a.md", 10, [], read);
  assert.deepEqual(result.items.map((item) => item.path), ["20_ZK/b.md"]);
  assert.equal(result.withheld, 2);
  assert.equal(await core.related(call, "20_ZK/a.md", 10, [], async () => false), null);
  const before = calls.length;
  assert.equal(await core.related(call, "20_ZK/a.md", 10, ["20_ZK"], read), null);
  assert.equal(calls.length, before, "an excluded source does not query Qdrant");
});

test("an invalidated pending lookup cannot repopulate the path cache", async () => {
  const cache = new RevisionCache();
  let finish;
  const old = cache.get("a", () => new Promise((resolve) => { finish = resolve; }));
  cache.clear();
  const fresh = await cache.get("a", async () => "fresh");
  finish("old");
  await old;
  assert.equal(fresh, "fresh");
  assert.equal(await cache.get("a", async () => "wrong"), "fresh");
  cache.clear();
  assert.equal(await cache.get("a", async () => "changed"), "changed");
});

test("login pages and HTTP errors fail without echoing credentials", async () => {
  for (const response of [
    { status: 200, headers: { "content-type": "text/html" } },
    { status: 401, headers: {} },
  ]) {
    const call = core.client(core.readConfig(env), async () => response);
    await assert.rejects(call("/points/scroll", {}), (error) => {
      assert.ok(!error.message.includes(KEY) && !error.message.includes(BASIC));
      return true;
    });
  }
});

test("edges keep only close pairs, strongest first, up to the cap", () => {
  const v = [[1, 0], [0.9, 0.1], [0, 1], [0.95, 0.05], null];
  const edges = core.edges(v, 0.6, 2);
  assert.equal(edges.length, 2);
  assert.ok(edges[0][2] >= edges[1][2]);
  assert.ok(edges.every(([i, j]) => ![i, j].includes(2) && ![i, j].includes(4)));
  assert.equal(core.cosine([0, 0], [1, 0]), 0);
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

test("excluded folders and files drop out; a heading-only best chunk borrows the next excerpt", async () => {
  const points = [
    point("a0", "20_ZK/a.md", 1),
    {
      ...point("b0", "30_PARA/39_Archives/b.md", 0.95),
      payload: { path: "30_PARA/39_Archives/b.md", title: "b" },
    },
    { ...point("g0", "20_ZK/AGENTS.md", 0.94), payload: { path: "20_ZK/AGENTS.md", title: "g" } },
    {
      ...point("c0", "20_ZK/c.md", 0.9),
      payload: { path: "20_ZK/c.md", title: "c", text: "## 상세 설명" },
    },
    {
      ...point("c1", "20_ZK/c.md", 0.85),
      payload: { path: "20_ZK/c.md", title: "c", text: "### H\nfirst   line\nsecond" },
    },
  ];
  const call = core.client(core.readConfig(env), fakeSend(points, []));
  const exclude = core.patterns("30_PARA/39_Archives, ,\nAGENTS.md");
  assert.deepEqual(exclude, ["30_PARA/39_Archives", "AGENTS.md"]);
  const { items } = await core.related(call, "20_ZK/a.md", 10, exclude);
  assert.deepEqual(
    items.map((i) => [i.path, i.score, i.excerpt]),
    [["20_ZK/c.md", 0.9, "first line second"]],
  );
  assert.equal(core.excerpt("x".repeat(300)).length, 160);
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
  const fixture = JSON.parse(readFileSync(path.join(repoRoot, "tests/application/fixtures/exclusion-contract.json"), "utf8"));
  for (const [i, file] of fixture.files.entries()) {
    assert.deepEqual(fixture.patterns.map((pattern) => core.excluded(file, [pattern])), fixture.expected[i], file);
  }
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

test("link list, CLI environment and CLI output parsing", () => {
  assert.equal(
    core.linkList([
      { path: "20_ZK/a.md", title: "A" },
      { path: "30_PARA/b c.md", title: "B" },
    ]),
    "- [[20_ZK/a|A]]\n- [[30_PARA/b c|B]]",
  );
  const childEnv = core.cliEnv(
    { Path: "p", VAULT_SEARCH_QDRANT_URL: "https://env.example", VAULT_SEARCH_EXCLUDE: "" },
    {
      url: "",
      basic: "u:p",
      ollamaUrl: "https://o",
      ollamaBasic: "leftover:basic",
      collection: "",
    },
  );
  assert.equal(childEnv.PATH, "p");
  assert.equal(childEnv.NODE_USE_SYSTEM_CA, "1");
  assert.equal(
    childEnv.VAULT_SEARCH_QDRANT_URL,
    "https://env.example",
    "empty saved value keeps the inherited one",
  );
  assert.equal(childEnv.VAULT_SEARCH_QDRANT_BASIC_AUTH, "u:p");
  assert.equal(childEnv.VAULT_SEARCH_OLLAMA_URL, "https://o");
  assert.equal(childEnv.VAULT_SEARCH_EXCLUDE, "", "explicitly disabling default exclusions is preserved");
  assert.ok(!("VAULT_SEARCH_OLLAMA_BASIC_AUTH" in childEnv));
  assert.deepEqual(core.parseCliJson('{"files":3,"skipped":3}\n'), { files: 3, skipped: 3 });
  assert.deepEqual(core.parseCliJson("noise\n[1,2]\n"), [1, 2]);
});

test("the CLI child never carries a write key; the panel has no index path", () => {
  const parent = { PATH: "p", VAULT_SEARCH_QDRANT_API_KEY: "fake-env-write", Vault_Search_Qdrant_Api_Key: "fake-case-write", CUSTOM_QDRANT_ADMIN_TOKEN: "fake-admin", NODE_OPTIONS: "fake-runtime-override" };
  const storage = { key: "fake-read", writeKey: "fake-store-write" };
  const cases = [
    ["storage only", {}, storage],
    ["environment only", parent, { key: "fake-read" }],
    ["both", parent, storage],
  ];
  for (const [name, env, saved] of cases) {
    const child = core.cliEnv(env, saved);
    assert.ok(!Object.keys(child).some((key) => key.toUpperCase() === "VAULT_SEARCH_QDRANT_API_KEY"), `${name}: no write key`);
    assert.equal(child.CUSTOM_QDRANT_ADMIN_TOKEN, undefined, `${name}: no unrelated admin key`);
    assert.equal(child.NODE_OPTIONS, undefined, `${name}: no inherited Node startup flags`);
    assert.equal(child.VAULT_SEARCH_QDRANT_READ_KEY, "fake-read", `${name}: read key kept`);
    assert.equal(child.NODE_USE_SYSTEM_CA, "1", `${name}: system CA kept`);
  }
  // The retired write key is only deleted, never read for use, and nothing spawns `index`.
  assert.doesNotMatch(source, /runCli\(\["index"/u);
  assert.doesNotMatch(source, /runIndex|maybeAutoIndex|addToggle[^;]*autoIndex/u);
  assert.match(source, /LEGACY_SECRETS = \[[^\]]*"vault-related-notes-write-key"/u);
  assert.equal(
    core.cliEnv({ VAULT_RELATED_QDRANT_API_KEY: "fake-env-read" }, {}).VAULT_SEARCH_QDRANT_READ_KEY,
    "fake-env-read",
    "the panel's environment read key reaches the query",
  );
});

test("the search CLI path defaults to the vault's script and accepts relative or absolute", () => {
  assert.equal(DEFAULTS.cliPath, "scripts/ops/vault-semantic-search.mjs");
  const vault = path.resolve("vault-root");
  assert.equal(core.cliScript(vault, ""), path.join(vault, DEFAULT_CLI));
  assert.equal(core.cliScript(vault, undefined), path.join(vault, DEFAULT_CLI));
  assert.equal(core.cliScript(vault, "  tools/search.mjs "), path.join(vault, "tools/search.mjs"));
  const absolute = path.resolve("elsewhere", "search.mjs");
  assert.equal(core.cliScript(vault, absolute), absolute);
});

// The bundle Obsidian loads: CommonJS that needs only `obsidian` and Node built-ins.
test("the built main.js loads with a stub obsidian module", { skip: !existsSync(path.join(repoRoot, "main.js")) && "run npm run build first" }, () => {
  const bundle = readFileSync(path.join(repoRoot, "main.js"), "utf8");
  const module = { exports: {} };
  const stub = new Proxy({}, { get: (_, name) => (name === "requestUrl" ? () => {} : class {}) });
  const required = [];
  new Function("require", "module", "exports", bundle)(
    (id) => {
      required.push(id);
      return id === "obsidian" ? stub : createRequire(import.meta.url)(id);
    },
    module,
    module.exports,
  );
  assert.equal(typeof module.exports.default, "function");
  assert.ok(required.every((id) => id === "obsidian" || id.startsWith("node:")), required.join(", "));
});

test("built plugin invalidates cached results on file and settings changes", async () => {
  const bundle = readFileSync(path.join(repoRoot, "main.js"), "utf8");
  const module = { exports: {} };
  const handlers = {};
  let viewFactory;
  let layoutReady;
  class File { constructor(path) { this.path = path; this.extension = "md"; } }
  class Plugin {
    constructor(app) { this.app = app; }
    async loadData() { return {}; }
    addSettingTab() {} registerView(_type, factory) { viewFactory = factory; } registerHoverLinkSource() {} addRibbonIcon() {}
    addCommand() {} registerEvent() {} register() {}
  }
  let modal;
  let copy;
  class Adapter { getBasePath() { return repoRoot; } }
  class Modal { constructor(app) { this.app = app; } open() { modal = this; } }
  class ItemView { constructor(leaf) { this.app = leaf.app; } }
  class Menu {
    addItem(define) {
      define({
        setTitle(title) { this.title = title; return this; },
        setIcon() { return this; },
        setDisabled() { return this; },
        onClick(fn) { if (this.title === "관련 노트 링크 복사") copy = fn; return this; },
      });
    }
    addSeparator() {} showAtMouseEvent() {}
  }
  let sendPanel;
  const spawns = [];
  const stub = new Proxy({ Plugin, Modal, Menu, ItemView, FileSystemAdapter: Adapter, TFile: File, requestUrl: (request) => sendPanel(request) }, { get: (target, name) => target[name] || class {} });
  new Function("require", "module", "exports", bundle)(
    (id) => {
      if (id === "obsidian") return stub;
      if (id === "node:child_process") return { spawn(command, argv, options) {
        spawns.push({ command, argv, options });
        const child = Object.assign(new EventEmitter(), { stdout: new EventEmitter(), stderr: new EventEmitter() });
        queueMicrotask(() => { child.stdout.emit("data", "[]"); child.emit("close", 0); });
        return child;
      } };
      return createRequire(import.meta.url)(id);
    }, module, module.exports,
  );
  const file = new File("20_ZK/a.md");
  const deleted = [];
  const readSecrets = [];
  let bytes = Buffer.from("current");
  const app = {
    vault: { on: (name, fn) => { handlers[name] = fn; }, getAbstractFileByPath: (name) => name === file.path ? file : null, readBinary: async () => bytes },
    workspace: { on: () => ({}), getLeavesOfType: () => [], onLayoutReady: (fn) => { layoutReady = fn; } },
    secretStorage: {
      isEncryptionAvailable: () => true,
      getSecret: (id) => { readSecrets.push(id); return null; },
      deleteSecret: (id) => deleted.push(id),
    },
  };
  const plugin = new module.exports.default(app);
  await plugin.onload();
  const makeView = viewFactory;
  assert.equal(handlers.create, undefined, "do not process startup create events before the layout is ready");
  layoutReady();
  assert.ok(deleted.includes("vault-related-notes-write-key"));
  assert.deepEqual(readSecrets, [], "retired secrets are deleted without fetching their values");
  await assert.rejects(plugin.runCli("index", ""), /query만/);
  app.vault.adapter = new Adapter();
  plugin.settings.cliPath = path.join(repoRoot, "package.json");
  plugin.saved = () => ({ url: "http://qdrant.example", key: KEY });
  await assert.rejects(plugin.runCli("query", "-term"), /HTTPS/);
  assert.equal(spawns.length, 0);
  plugin.saved = () => ({ url: "https://qdrant.example", key: KEY });
  assert.deepEqual(await plugin.runCli("query", "-term"), []);
  assert.deepEqual(spawns[0].argv, [plugin.settings.cliPath, "query", "--json", "--limit", "30", "--vault", repoRoot, "--", "-term"]);
  assert.equal(spawns[0].options.env.VAULT_SEARCH_QDRANT_READ_KEY, KEY);
  const secrets = new Map();
  const migrationApp = {
    vault: { on: () => ({}) },
    workspace: { on: () => ({}), onLayoutReady() {}, getLeavesOfType: () => [] },
    secretStorage: {
      isEncryptionAvailable: () => true,
      getSecret: (id) => secrets.get(id),
      setSecret: (id, value) => secrets.set(id, value),
    },
  };
  const migrating = new module.exports.default(migrationApp);
  migrating.loadData = async () => ({ url: "https://legacy.example/", exclude: "private" });
  let persisted;
  migrating.saveData = async (settings) => { persisted = { ...settings }; };
  await migrating.onload();
  assert.equal(migrating.saved().url, "https://legacy.example");
  assert.equal(persisted.url, undefined);
  assert.equal(persisted.exclude, "private");
  const unavailable = new module.exports.default(migrationApp);
  unavailable.loadData = migrating.loadData;
  let writes = 0;
  unavailable.saveData = async () => { writes++; };
  migrationApp.secretStorage.isEncryptionAvailable = () => false;
  await unavailable.onload();
  assert.equal(unavailable.saved().url, "");
  assert.equal(writes, 0, "do not overwrite the settings when the address could not be moved");
  unavailable.settings.exclude = "changed after a failed migration";
  await unavailable.saveSettings();
  assert.equal(writes, 0, "later settings edits must not erase the only persisted address");
  migrationApp.secretStorage.isEncryptionAvailable = () => true;
  await unavailable.saveSettings();
  assert.equal(writes, 1, "once the address is secure, persist the pending settings once");
  const priorUrl = process.env.VAULT_SEARCH_QDRANT_URL;
  try {
    process.env.VAULT_SEARCH_QDRANT_URL = "https://legacy.example";
    let writesWithEnv = 0;
    migrationApp.secretStorage.getSecret = () => null;
    migrationApp.secretStorage.setSecret = () => { throw new Error("SecretStorage unavailable"); };
    const withEnv = new module.exports.default(migrationApp);
    withEnv.loadData = migrating.loadData;
    withEnv.saveData = async (settings) => { assert.equal(settings.url, undefined); writesWithEnv++; };
    await withEnv.onload();
    assert.equal(writesWithEnv, 1, "a matching environment address permits cleanup even if SecretStorage cannot write");
  } finally {
    if (priorUrl === undefined) delete process.env.VAULT_SEARCH_QDRANT_URL;
    else process.env.VAULT_SEARCH_QDRANT_URL = priorUrl;
  }
  const hash = createRequire(import.meta.url)("node:crypto").createHash("sha256").update(bytes).digest("hex");
  assert.equal(await plugin.isCurrent(file.path, hash), true);
  bytes = Buffer.from("changed");
  assert.equal(await plugin.isCurrent(file.path, hash), false);
  for (const event of ["create", "modify", "rename", "delete"]) {
    await plugin.cache.get("a", async () => "old");
    handlers[event](file);
    assert.equal(await plugin.cache.get("a", async () => "new"), "new", event);
    plugin.cache.clear();
  }
  await plugin.cache.get("a", async () => "old");
  plugin.configChanged();
  assert.equal(await plugin.cache.get("a", async () => "new"), "new");
  plugin.openSearch();
  let message = "";
  const rendered = [];
  modal.status = { setText: (value) => { message = value; } };
  modal.results = {
    empty() { rendered.length = 0; },
    createEl() {
      return { createEl(kind, { text }) {
        if (kind === "a") rendered.push(text);
        return { addEventListener() {} };
      } };
    },
  };
  plugin.settings.exclude = "hidden";
  const current = { path: file.path, score: 0.7, source: "current", file_sha256: hash };
  plugin.runCli = async () => [
    { ...current, path: "hidden/a.md", score: 0.9 },
    { path: "20_ZK/edited.md", score: 0.8, source: "changed" },
    current,
    { ...current, path: "20_ZK/deleted.md" },
  ];
  await modal.search("test");
  assert.match(message, /색인/);
  assert.deepEqual(rendered, [], "excluded, modified and deleted rows are not rendered");
  bytes = Buffer.from("current");
  await modal.search("test");
  assert.deepEqual(rendered, [file.path], "a genuinely current result is rendered");
  handlers.rename(file);
  assert.deepEqual(rendered, [], "a file event invalidates displayed search rows");
  let oldRequest;
  plugin.runCli = (command, text) => {
    assert.equal(command, "query");
    return text === "old" ? new Promise((resolve) => { oldRequest = resolve; }) : Promise.resolve([current]);
  };
  const old = modal.search("old");
  await modal.search("new");
  oldRequest([{ ...current, title: "old result" }]);
  await old;
  assert.deepEqual(rendered, [file.path], "a slow response cannot supersede a newer query");
  const stale = modal.search("old");
  plugin.configChanged();
  oldRequest([current]);
  await stale;
  assert.deepEqual(rendered, [], "an in-flight response cannot restore results after a settings change");
  plugin.runCli = async () => [{ path: "20_ZK/a.md", score: 0.9 }];
  await modal.search("test");
  assert.match(message, /호환되지/);
  const view = makeView({ app });
  view.render = (message, active, result) => { view.last = { message, file: active, result }; };
  app.workspace.getLeavesOfType = () => [{ view }];
  app.workspace.getActiveFile = () => file;
  plugin.config = () => core.readConfig(env);
  const neighbour = new File("20_ZK/b.md");
  const originalPath = neighbour.path;
  const own = point("own", file.path, 1);
  const candidate = point("candidate", originalPath, 0.9);
  own.payload.file_sha256 = candidate.payload.file_sha256 = hash;
  let neighbourBytes = Buffer.from("current");
  let present = true;
  app.vault.getAbstractFileByPath = (name) => name === file.path ? file : (present && name === neighbour.path ? neighbour : null);
  app.vault.readBinary = async (note) => note === file ? bytes : neighbourBytes;
  const calls = [];
  sendPanel = fakeSend([own, candidate], calls);
  const shown = () => view.last.result?.items.map((item) => item.path);
  await plugin.refresh();
  assert.deepEqual(shown(), [originalPath]);
  await plugin.refresh();
  assert.equal(calls.length, 2, "a repeated refresh uses the same-path cache");
  let copied;
  plugin.copyLinks = (items) => { copied = items; };
  view.openMenu({});
  neighbourBytes = Buffer.from("modified");
  handlers.modify(neighbour);
  assert.equal(view.last.result, undefined, "the rendered result clears before the lookup resolves");
  copy();
  assert.deepEqual(copied, [], "a menu opened before invalidation cannot copy stale results");
  await plugin.refresh();
  assert.deepEqual(shown(), [], "an edited neighbour is not current");
  neighbourBytes = bytes;
  neighbour.path = "20_ZK/moved.md";
  handlers.rename(neighbour, originalPath);
  await plugin.refresh();
  assert.deepEqual(shown(), [], "the old path of a moved neighbour is not displayed");
  neighbour.path = originalPath;
  present = false;
  handlers.delete(neighbour);
  await plugin.refresh();
  assert.deepEqual(shown(), [], "a deleted neighbour is not displayed");
  present = true;
  handlers.create(neighbour);
  await plugin.refresh();
  assert.deepEqual(shown(), [originalPath], "restoring current bytes at the path invalidates a cached miss");
  plugin.settings.exclude = "b.md";
  plugin.configChanged();
  await plugin.refresh();
  assert.deepEqual(shown(), [], "a settings change invalidates the existing recommendation");
  assert.ok(calls.every(({ url, method, headers }) => /\/points\/(scroll|query)$/u.test(url) && method === "POST" && headers["api-key"] === KEY));
  app.workspace.getActiveFile = () => null;
  await plugin.refresh();
  assert.equal(view.last.result, undefined, "a deleted or closed active file clears old results");
});
