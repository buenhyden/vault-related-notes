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
  DEFAULT_CLI,
  DEFAULT_QUERY_TIMEOUT_MS,
  DEFAULTS,
  LIMIT,
  MAX_LIMIT,
  MAX_SCORE,
  MIN_LIMIT,
  MIN_SCORE,
  RevisionCache,
} from "../../src/core.ts";
import { BASIC, DEFAULT_ENV as env, fakeSend, KEY, point } from "./helpers.mjs";

const repoRoot = path.resolve(import.meta.dirname, "../..");
const source = ["src/main.ts", "src/core.ts"]
  .map((file) => readFileSync(path.join(repoRoot, file), "utf8"))
  .join("\n");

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
  for (const url of [
    "http://qdrant.example",
    "https://u:p@qdrant.example",
    "https://qdrant.example/?x=1",
    "https://qdrant.example/?",
    "https://qdrant.example/#",
    "invalid",
  ]) {
    const config = core.readConfig(env, { url });
    assert.equal(config.url, "");
    assert.equal(core.cliEnv(env, { url }).VAULT_SEARCH_QDRANT_URL, undefined);
    await assert.rejects(
      core.client({ ...config, url }, () => assert.fail("request was sent"))("/points/scroll", {}),
      /HTTPS/u,
    );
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
    items.every((i) => !("vector" in i) && !("id" in i)),
    "vectors and point ids are not kept after the edges",
  );
  // b's best chunk [1, 0.1] is close to c [1, 0]; d [0, 1] is close to neither.
  assert.deepEqual(
    edges.map(([i, j]) => [i, j]),
    [[0, 1]],
  );
  const query = JSON.parse(calls[1].body);
  assert.equal(query.with_vector, false, "80 chunks come without their vectors");
  assert.equal(calls.length, 3);
  assert.ok(calls[2].url.endsWith("/collections/vault-notes/points"));
  assert.deepEqual(JSON.parse(calls[2].body), {
    ids: ["b1", "c0", "d0"],
    with_payload: false,
    with_vector: true,
  });
  assert.deepEqual(query.query.recommend.positive, ["a0", "a1"]);
  assert.ok(
    calls.every((c) => c.url.startsWith("https://qdrant.example/collections/vault-notes/")),
  );
  assert.ok(calls.every((c) => !JSON.stringify(c).includes("fake-write-key")));
});

test("a graph line needs two notes, and a point that is gone only loses its line", async () => {
  const own = point("a0", "20_ZK/a.md", 1);
  const one = [];
  const single = core.client(core.readConfig(env), fakeSend([own, point("b0", "20_ZK/b.md", 0.9)], one));
  assert.equal((await core.related(single, "20_ZK/a.md", 10)).items.length, 1);
  assert.equal(one.length, 2, "one note has no lines, so no vector is read");
  const points = [own, point("b0", "20_ZK/b.md", 0.9), point("c0", "20_ZK/c.md", 0.8), point("d0", "20_ZK/d.md", 0.7)];
  for (const [gone, lines] of [[(r) => r.slice(1), 1], [() => null, 0]]) {
    const call = core.client(core.readConfig(env), fakeSend(points, []));
    const result = await core.related(async (route, body) => {
      const answer = await call(route, body);
      return route === "/points" ? gone(answer) : answer;
    }, "20_ZK/a.md", 10);
    assert.equal(result.items.length, 3);
    assert.equal(result.edges.length, lines);
  }
});

test("a refused vector request fails the lookup", async () => {
  const points = ["a", "b", "c"].map((name) => point(name, `20_ZK/${name}.md`, 0.9));
  const send = fakeSend(points, []);
  const call = core.client(core.readConfig(env), async (request) =>
    request.url.endsWith("/points") ? { status: 403, headers: {}, json: {} } : send(request));
  await assert.rejects(core.related(call, "20_ZK/a.md", 10), /HTTP 403/u);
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
  const read = async (p, sha) =>
    ({ "20_ZK/a.md": "current-a", "20_ZK/b.md": "current-b", "20_ZK/c.md": "new" }[p] === sha);
  const calls = [];
  const call = core.client(core.readConfig(env), fakeSend([own, current, stale, missing], calls));
  const result = await core.related(call, "20_ZK/a.md", 10, [], read);
  assert.deepEqual(
    result.items.map((item) => item.path),
    ["20_ZK/b.md"],
  );
  assert.equal(result.withheld, 2);
  assert.equal(
    await core.related(call, "20_ZK/a.md", 10, [], async () => false),
    null,
  );
  const before = calls.length;
  assert.equal(await core.related(call, "20_ZK/a.md", 10, ["20_ZK"], read), null);
  assert.equal(calls.length, before, "an excluded source does not query Qdrant");
});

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

test("the personal bundle is excluded whatever the patterns say, as in the CLI", async () => {
  const fixture = JSON.parse(
    readFileSync(path.join(repoRoot, "tests/application/fixtures/exclusion-contract.json"), "utf8"),
  );
  for (const [file, expected] of fixture.without_patterns) assert.equal(core.excluded(file, []), expected, file);

  const personal = "30_PARA/R-Personal-Briefing/a.md";
  assert.equal(await core.related(async () => assert.fail("no Qdrant request"), personal, 10, []), null);
  const point = (id, file) => ({ id, score: 1, payload: { path: file, embed_contract: "c1", file_sha256: "s" } });
  const call = async (route, body) =>
    route === "/points/query"
      ? { points: [point(2, personal), point(3, "20_ZK/b.md")] }
      : { points: body.filter ? [point(1, "20_ZK/a.md")] : [point(2, personal), point(1, "20_ZK/a.md")] };
  const { items } = await core.related(call, "20_ZK/a.md", 10, []);
  assert.deepEqual(items.map((i) => i.path), ["20_ZK/b.md"]);

  // Chunks indexed before the rule stay stored until a prune; they must not fail the check.
  assert.equal(await core.checkSearch(call), "ok");
  for (const file of [personal, personal.replaceAll("/", "\\")]) {
    assert.equal(await core.checkSearch(async () => ({ points: [point(2, file)] })), "empty", file);
  }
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
    ["\u2764\uFE0F\u200D\u{1F525} 1\uFE0F\u20E3 \u{1F469}\u{1F3FD}\u200D\u{1F4BB}", "\u2764\uFE0F\u200D\u{1F525} 1\uFE0F\u20E3 \u{1F469}\u{1F3FD}\u200D\u{1F4BB}"],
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
  assert.equal(
    childEnv.VAULT_SEARCH_EXCLUDE,
    "",
    "explicitly disabling default exclusions is preserved",
  );
  assert.ok(!("VAULT_SEARCH_OLLAMA_BASIC_AUTH" in childEnv));
  assert.deepEqual(core.parseCliJson('{"files":3,"skipped":3}\n'), { files: 3, skipped: 3 });
  assert.deepEqual(core.parseCliJson("noise\n[1,2]\n"), [1, 2]);
});

test("no CLI child gets a write key from the plugin", () => {
  const parent = {
    PATH: "p",
    VAULT_SEARCH_QDRANT_API_KEY: "fake-env-write",
    Vault_Search_Qdrant_Api_Key: "fake-case-write",
    CUSTOM_QDRANT_ADMIN_TOKEN: "fake-admin",
    NODE_OPTIONS: "fake-runtime-override",
  };
  const storage = { key: "fake-read", writeKey: "fake-store-write" };
  const cases = [
    ["storage only", {}, storage],
    ["environment only", parent, { key: "fake-read" }],
    ["both", parent, storage],
  ];
  for (const [name, parentEnv, saved] of cases) {
    const child = core.cliEnv(parentEnv, saved);
    assert.ok(
      !Object.keys(child).some((key) => key.toUpperCase() === "VAULT_SEARCH_QDRANT_API_KEY"),
      `${name}: no write key`,
    );
    assert.equal(child.CUSTOM_QDRANT_ADMIN_TOKEN, undefined, `${name}: no unrelated admin key`);
    assert.equal(child.NODE_OPTIONS, undefined, `${name}: no inherited Node startup flags`);
    assert.equal(child.VAULT_SEARCH_QDRANT_READ_KEY, "fake-read", `${name}: read key kept`);
    assert.equal(child.NODE_USE_SYSTEM_CA, "1", `${name}: system CA kept`);
  }
  // The index child finds every value in the env file that Node loads for it.
  assert.deepEqual(
    core.indexEnv({ ...parent, VAULT_RELATED_QDRANT_API_KEY: "fake-read", VAULT_SEARCH_QDRANT_URL: "https://q.example" }),
    { NODE_USE_SYSTEM_CA: "1", PATH: "p" },
  );
  // The retired write key is only deleted, never read for use, and nothing indexes on its own.
  assert.doesNotMatch(source, /VAULT_SEARCH_QDRANT_API_KEY|maybeAutoIndex|addToggle[^;]*autoIndex/u);
  assert.match(source, /LEGACY_SECRETS = \[[^\]]*"vault-related-notes-write-key"/u);
  assert.equal(
    core.cliEnv({ VAULT_RELATED_QDRANT_API_KEY: "fake-env-read" }, {}).VAULT_SEARCH_QDRANT_READ_KEY,
    "fake-env-read",
    "the panel's environment read key reaches the query",
  );
});

test("the search CLI path defaults to the vault's script and accepts relative or absolute", () => {
  assert.equal(DEFAULTS.cliPath, "scripts/ops/vault-semantic-search.mjs");
  assert.equal(DEFAULTS.envFile, ".env");
  const vault = path.resolve("vault-root");
  assert.equal(core.cliScript(vault, ""), path.join(vault, DEFAULT_CLI));
  assert.equal(core.cliScript(vault, undefined), path.join(vault, DEFAULT_CLI));
  assert.equal(core.cliScript(vault, "  tools/search.mjs "), path.join(vault, "tools/search.mjs"));
  const absolute = path.resolve("elsewhere", "search.mjs");
  assert.equal(core.cliScript(vault, absolute), absolute);
});

test("the index summary must hold whole counts that fit together", () => {
  const good = { files: 5, skipped: 3, embedded_chunks: 9, deleted_paths: 1 };
  assert.deepEqual(core.indexSummary(good), { files: 5, changed: 2, deleted: 1 });
  for (const bad of [null, [], {}, { ...good, files: "5" }, { ...good, deleted_paths: -1 }, { ...good, skipped: 6 }]) {
    assert.throws(() => core.indexSummary(bad), /호환되지 않습니다/u);
  }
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

test("isSearchRow validates current and changed CLI rows and rejects incompatible payloads", () => {
  const sha = "a".repeat(64);
  assert.equal(
    core.isSearchRow({
      path: "20_ZK/a.md",
      score: 0.85,
      title: "A",
      heading: "Intro",
      source: "current",
      file_sha256: sha,
    }),
    true,
  );
  assert.equal(
    core.isSearchRow({ path: "20_ZK/b.md", score: 0.5, source: "changed" }),
    true,
  );
  for (const bad of [
    null,
    "row",
    { path: "../escape.md", score: 0.8, source: "changed" },
    { path: "20_ZK/a.md", score: Number.NaN, source: "changed" },
    { path: "20_ZK/a.md", score: Number.POSITIVE_INFINITY, source: "changed" },
    { path: "20_ZK/a.md", score: 0.8, title: 42, source: "changed" },
    { path: "20_ZK/a.md", score: 0.8, heading: 42, source: "changed" },
    { path: "20_ZK/a.md", score: 0.8, source: "current" },
    { path: "20_ZK/a.md", score: 0.8, source: "current", file_sha256: "not-a-sha" },
    { path: "20_ZK/a.md", score: 0.8, source: "current", file_sha256: "A".repeat(64) },
    { path: "20_ZK/a.md", score: 0.8, source: "legacy", file_sha256: sha },
  ]) {
    assert.equal(core.isSearchRow(bad), false, JSON.stringify(bad));
  }
});

test("client returns null on HTTP 404 and related withholds candidates missing file_sha256", async () => {
  const missingCollection = core.client(core.readConfig(env), async () => ({
    status: 404,
    headers: { "content-type": "application/json" },
  }));
  assert.equal(await missingCollection("/points/scroll", {}), null);

  const own = point("a", "20_ZK/a.md", 1);
  own.payload.file_sha256 = "sha-a";
  const withoutSha = point("b", "20_ZK/b.md", 0.9);
  const call = core.client(core.readConfig(env), fakeSend([own, withoutSha], []));
  const result = await core.related(
    call,
    "20_ZK/a.md",
    10,
    [],
    async (p, sha) => p === "20_ZK/a.md" && sha === "sha-a",
  );
  assert.deepEqual(result.items, []);
  assert.equal(result.withheld, 1);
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

test("a failed request names the server's reason, shortened and without credentials", async () => {
  const config = core.readConfig(env);
  const message = async (response) => {
    try {
      await core.client(config, async () => response)("/points/query", {});
    } catch (error) {
      return error.message;
    }
    return assert.fail("no error");
  };
  const failed = (error, status = 500) => ({ status, json: { status: { error } } });
  assert.match(await message(failed("1 of 1 read operations failed:\n  Timeout error: Operation 'Search' timed out after 59.9s")), /HTTP 500: .*제한 시간/u);
  assert.equal(await message(failed("Not found:\n  Vector", 400)), "Qdrant HTTP 400: Not found: Vector");
  assert.ok((await message(failed("x".repeat(5000)))).length < 250);
  const basic = Buffer.from(BASIC).toString("base64");
  const echoed = await message(failed(`${KEY} Basic ${basic} ${basic} ${BASIC} ${BASIC.split(":")[1]}`));
  for (const value of [KEY, basic, BASIC, BASIC.split(":")[1]]) assert.ok(!echoed.includes(value), echoed);
  const gateway = { status: 504, headers: { "content-type": "text/html" }, get json() { throw new SyntaxError("not JSON"); } };
  assert.equal(await message(gateway), "Qdrant HTTP 504", "a proxy's error page is not a login page");
  const notJson = { status: 502, get json() { throw new SyntaxError("not JSON"); } };
  assert.equal(await message(notJson), "Qdrant HTTP 502");
});

test("the search check sends the panel's own requests for a stored note", async () => {
  const run = async (check, first, own, found) => {
    const sent = [];
    const answers = [first, own, found];
    const result = check(async (route, body) => {
      sent.push([route, body]);
      return answers[sent.length - 1];
    });
    return { sent, result: await result };
  };
  const chunk = { id: 7, payload: { path: "a.md", embed_contract: "c1", file_sha256: "s" } };
  const page = { points: [chunk] };
  assert.equal((await run(core.checkSearch, null)).result, "missing");
  assert.equal((await run(core.checkSearch, { points: [] })).result, "empty");
  const checked = await run(core.checkSearch, page, page, { points: [] });
  assert.equal(checked.result, "ok");
  const panel = await run((call) => core.related(call, "a.md"), page, { points: [] });
  assert.deepEqual(checked.sent.slice(1), panel.sent);
  const old = { points: [{ id: 7, payload: { path: "a.md" } }] };
  assert.equal((await run(core.checkSearch, old, old)).result, "unusable");
  const noHash = { points: [{ id: 7, payload: { path: "a.md", embed_contract: "c1" } }] };
  assert.equal((await run(core.checkSearch, noHash, noHash)).result, "unusable", "the panel hides notes without a hash");
  await assert.rejects(run(core.checkSearch, page, page, null), /404/u);
  const found = { points: ["b.md", "c.md"].map((path, id) => ({ id, score: 1, payload: { path, file_sha256: "s" } })) };
  await assert.rejects(run(core.checkSearch, page, page, found), /404/u, "the vectors of the shown notes are read too");
});

test("no user-visible text names a private server", () => {
  assert.doesNotMatch(source, /서버 [AB]|home\.arpa/u);
});

test("limit normalization clamps valid integers to [1, 50] and falls back to default", () => {
  assert.equal(DEFAULTS.limit, LIMIT);
  assert.equal(MIN_LIMIT, 1);
  assert.equal(MAX_LIMIT, 50);
  assert.equal(DEFAULT_QUERY_TIMEOUT_MS, 30_000);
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
  assert.match(css, /\.vrn-inline-action\b/u);
});

test("minScore normalization clamps to [0, 1] and related filters below threshold before vector fetch", async () => {
  assert.equal(DEFAULTS.minScore, 0);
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

  const calls = [];
  const points = [
    point("a0", "20_ZK/a.md", 1),
    point("b0", "20_ZK/b.md", 0.9, "", [1, 0]),
    point("c0", "30_PARA/c.md", 0.7, "", [1, 0]),
  ];
  const call = core.client(core.readConfig(env), fakeSend(points, calls));
  const filtered = await core.related(call, "20_ZK/a.md", 10, [], undefined, 0.8);
  assert.deepEqual(
    filtered.items.map((item) => item.path),
    ["20_ZK/b.md"],
  );
  assert.equal(calls.length, 2, "below-threshold neighbours drop before requesting vectors");
});

test("isSearchRow accepts optional text string or null and rejects non-string text", () => {
  const sha = "a".repeat(64);
  assert.equal(core.isSearchRow({ path: "20_ZK/a.md", score: 0.8, source: "current", file_sha256: sha, text: "hello" }), true);
  assert.equal(core.isSearchRow({ path: "20_ZK/a.md", score: 0.8, source: "changed", text: null }), true);
  assert.equal(core.isSearchRow({ path: "20_ZK/a.md", score: 0.8, source: "current", file_sha256: sha, text: 42 }), false);
});

test("wikilink formats path without .md and folderGroup assigns known, custom deterministic, and root groups", () => {
  assert.equal(core.wikilink({ path: "20_ZK/note.md", title: "Note" }), "[[20_ZK/note|Note]]");
  assert.equal(core.wikilink({ path: "plain", title: "Plain" }), "[[plain|Plain]]");
  assert.deepEqual(core.folderGroup("10_Inbox/a.md"), { key: "10_Inbox", cls: "vrn-inbox", label: "Inbox" });
  assert.deepEqual(core.folderGroup("20_ZK/a.md"), { key: "20_ZK", cls: "vrn-zk", label: "ZK" });
  assert.deepEqual(core.folderGroup("30_PARA/a.md"), { key: "30_PARA", cls: "vrn-para", label: "PARA" });
  assert.deepEqual(core.folderGroup("orphan.md"), { key: "__other__", cls: "vrn-other", label: "기타" });
  const custom1 = core.folderGroup("40_Journal/day.md");
  const custom2 = core.folderGroup("40_Journal/other.md");
  assert.deepEqual(custom1, custom2, "custom folder grouping is deterministic");
  assert.equal(custom1.key, "40_Journal");
  assert.equal(custom1.label, "40_Journal");
  assert.match(custom1.cls, /^vrn-cat-[1-4]$/u);
  assert.equal(core.rootClass("40_Journal/day.md"), "vrn-other", "rootClass stays backwards-compatible");
});

test("filterAndSort and filterGraph filter by link state, folder group, and query, sort cleanly, and remap peer edges", () => {
  const items = [
    { path: "20_ZK/beta.md", title: "Beta", heading: "Intro", excerpt: "vector search", score: 0.92 },
    { path: "10_Inbox/alpha.md", title: "Alpha", heading: "Plan", excerpt: "graph notes", score: 0.85 },
    { path: "40_Journal/gamma.md", title: "Gamma", heading: "Retro", excerpt: "daily log", score: 0.78 },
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

  const result = { items, edges: [[0, 1, 0.9], [1, 2, 0.8], [0, 2, 0.75]] };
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
  const wideBox = core.fitViewBox([{ x: 10, y: 15 }, { x: 190, y: 185 }]);
  assert.ok(wideBox.w > tightBox.w && wideBox.h > tightBox.h, "viewBox adapts to node spread");
  assert.ok(wideBox.x < 10 && wideBox.x + wideBox.w > 190 && wideBox.y < 15 && wideBox.y + wideBox.h > 185);

  const crowded = [{ x: 100, y: 60 }, { x: 102, y: 61 }, { x: 100, y: 100 }];
  const offsets = core.labelOffsets(crowded, ["Alpha Note", "Beta Note", "Center Near"]);
  assert.equal(offsets.length, 3);
  assert.deepEqual(offsets, core.labelOffsets(crowded, ["Alpha Note", "Beta Note", "Center Near"]), "deterministic");
  const sep = Math.hypot(offsets[0].x - offsets[1].x, offsets[0].y - offsets[1].y);
  assert.ok(sep >= 8, `colliding labels separate (got ${sep.toFixed(2)})`);
  for (let i = 0; i < crowded.length; i++) {
    assert.ok(Math.abs(offsets[i].x - crowded[i].x) <= 20, "x stays near node");
    assert.ok(offsets[i].y - crowded[i].y >= -18 && offsets[i].y - crowded[i].y <= 26, "y stays near node");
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
  for (const cls of [".vrn-pin", ".vrn-controls", ".vrn-filter-chip", ".vrn-graph-toolbar", ".vrn-inspector", ".vrn-item-actions"]) {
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
  const themes = JSON.parse(readFileSync(new URL("./fixtures/theme-colors.json", import.meta.url), "utf8")).themes;
  const share = (pattern) => Number(css.match(pattern)[1]) / 100;
  const text = share(/--vrn-mix-text: (\d+)%/u);
  const graphic = {
    light: share(/--vrn-mix-graphic: (\d+)%/u),
    dark: share(/\.theme-dark[^{]*\{\s*--vrn-mix-graphic: (\d+)%/u),
  };
  const [light, dark] = [...css.matchAll(/--vrn-surface: (#[0-9A-F]{6});/gu)].map((match) => match[1]);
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
      .map((value) => (value / 255 <= 0.04045 ? value / 255 / 12.92 : ((value / 255 + 0.055) / 1.055) ** 2.4))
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
