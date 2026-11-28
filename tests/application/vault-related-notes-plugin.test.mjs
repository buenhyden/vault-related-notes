/**
 * The tracked related-notes plugin: its core logic runs here against a fake Qdrant.
 * main.js is a plain CommonJS Obsidian plugin, so it is evaluated with a stub
 * `obsidian` module instead of being imported.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";

const repoRoot = path.resolve(import.meta.dirname, "../..");
const source = readFileSync(
  path.join(repoRoot, ".obsidian/plugins/vault-related-notes/main.js"),
  "utf8",
);

function load() {
  const module = { exports: {} };
  const obsidian = {
    Plugin: class {},
    ItemView: class {},
    PluginSettingTab: class {},
    Setting: class {},
    Notice: class {},
    requestUrl() {},
  };
  new Function("require", "module", "exports", "Buffer", "process", source)(
    (id) => {
      assert.equal(id, "obsidian", `unexpected require(${id})`);
      return obsidian;
    },
    module,
    module.exports,
    Buffer,
    process,
  );
  return module.exports.core;
}

const core = load();
const KEY = "read-only-key-123";
const BASIC = "vault-search:pass-456";
const env = {
  VAULT_SEARCH_QDRANT_URL: "https://qdrant.example/",
  VAULT_SEARCH_QDRANT_BASIC_AUTH: BASIC,
  VAULT_RELATED_QDRANT_API_KEY: KEY,
  VAULT_SEARCH_QDRANT_API_KEY: "write-key-must-not-be-used",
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
  payload: { path: notePath, title: notePath.split("/").pop(), heading },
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
  assert.ok(calls.every((c) => !JSON.stringify(c).includes("write-key-must-not-be-used")));
});

test("an unindexed note returns null without a query", async () => {
  const calls = [];
  const call = core.client(core.readConfig(env), fakeSend([], calls));
  assert.equal(await core.related(call, "10_Inbox/new.md"), null);
  assert.equal(calls.length, 1);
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
