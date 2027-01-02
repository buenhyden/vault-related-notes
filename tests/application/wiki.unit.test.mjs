/**
 * The Wiki source of related notes, on made-up answers. No network.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { wiki } from "../../src/wiki.ts";

const TOKEN = "made-up-token-789";
const CONFIG = { url: "https://wiki.example/", token: TOKEN, project: "vault" };
const OPEN = "20_ZK/open.md";
const row = (path, similarity, extra = {}) => ({
  path,
  similarity,
  title: path.split("/").pop(),
  heading: "",
  text: "body",
  content_sha256: "a".repeat(64),
  ...extra,
});
const answer = (json, { status = 200, headers = { "Wiki-Contract": "1.0" } } = {}) => ({
  status,
  headers,
  json,
});
const found = (results, extra = {}) => ({
  status: "FOUND",
  document: { path: OPEN, content_sha256: "o".repeat(64) },
  results,
  links: [],
  complete: true,
  gaps: [],
  ...extra,
});

// Runs `wiki.related` against one canned answer and returns the request beside the result.
async function related(
  json,
  { limit = 10, exclude = [], minScore = 0, state = async () => "current" } = {},
) {
  const requests = [];
  const call = wiki.client(CONFIG, async (request) => {
    requests.push(request);
    return answer(json);
  });
  const result = await wiki.related(call, OPEN, {
    project: "vault",
    limit,
    exclude,
    minScore,
    state,
  });
  return { result, requests, body: requests[0] && JSON.parse(requests[0].body) };
}

test("a request goes to the HTTPS address with the token in its header only", async () => {
  const { requests, body } = await related(found([]));
  const [request] = requests;
  assert.equal(request.url, "https://wiki.example/v1/related");
  assert.equal(request.headers.authorization, `Bearer ${TOKEN}`);
  assert.ok(!request.body.includes(TOKEN));
  assert.deepEqual([body.path, body.project, body.limit], [OPEN, "vault", 50]);
  assert.deepEqual(body.links, { min_similarity: 0.6, limit: 50 });

  const unsent = async () => assert.fail("no request without an HTTPS address and a token");
  for (const config of [
    { ...CONFIG, url: "http://wiki.example" },
    { ...CONFIG, url: "" },
    { ...CONFIG, token: "" },
  ]) {
    await assert.rejects(wiki.client(config, unsent)("/v1/related", {}), /Wiki HTTPS 주소와 토큰/u);
  }
});

test("only patterns the Wiki understands are sent, and the personal bundle always is", async () => {
  const bundle = "**/R-Personal-Briefing";
  assert.deepEqual(
    wiki.exclude(["/30_PARA/39_Archives/", "AGENTS.md", "**/README.md", "Templates"]),
    [bundle, "30_PARA/39_Archives", "**/AGENTS.md", "**/README.md", "Templates"],
  );
  // The API would hide more than the plugin's own rule, or refuse the request.
  assert.deepEqual(
    wiki.exclude([
      "**/Templates",
      "**/a/b.md",
      "*-Dashboard.md",
      "10_Inbox/**",
      "a?.md",
      "x".repeat(201),
    ]),
    [bundle],
  );
  assert.equal(wiki.exclude(Array.from({ length: 300 }, (_, i) => `folder-${i}`)).length, 200);

  const { result, body } = await related(
    found([
      row("20_ZK/x-Dashboard.md", 0.95),
      row("90_Archive/r-personal-briefing/diary.md", 0.94),
      row("20_ZK/kept.md", 0.93),
      row("20_ZK/second.md", 0.92),
    ]),
    { limit: 1, exclude: ["*-Dashboard.md"] },
  );
  assert.equal(body.limit, 50, "spare notes replace those that the plugin leaves out");
  assert.deepEqual(
    result.items.map((item) => item.path),
    ["20_ZK/kept.md"],
  );
});

test("an excluded open note is never sent", async () => {
  for (const path of ["30_PARA/R-Personal-Briefing/today.md", "AGENTS.md"]) {
    const call = async () => assert.fail("no request");
    const result = await wiki.related(call, path, {
      project: "",
      limit: 10,
      exclude: ["AGENTS.md"],
      minScore: 0,
      state: async () => "current",
    });
    assert.deepEqual([result.items, result.edges], [[], []]);
    assert.match(result.message, /제외/u);
  }
});

test("notes keep their order and links follow the notes that are shown", async () => {
  const results = [
    row("20_ZK/gone.md", 0.95),
    row("20_ZK/b.md", 0.92, { heading: "Part", text: "## Part\nmatched text" }),
    row("20_ZK/c.md", 0.91, { title: "" }),
    row("20_ZK/d.md", 0.9),
    row("src/tool.mjs", 0.89),
    row("20_ZK/low.md", 0.5),
  ];
  const links = [
    { first: 0, second: 1, similarity: 0.99 },
    { first: 1, second: 3, similarity: 0.93 },
    { first: 1, second: 2, similarity: 0.97 },
    { first: 2, second: 3, similarity: 0.91 },
    { first: 9, second: 1, similarity: 0.99 },
  ];
  const { result } = await related(found(results, { links }), {
    minScore: 0.8,
    state: async (path) => (path === "20_ZK/gone.md" ? "missing" : "current"),
  });
  assert.deepEqual(result.items, [
    { path: "20_ZK/b.md", title: "b.md", heading: "Part", excerpt: "matched text", score: 0.92 },
    { path: "20_ZK/c.md", title: "20_ZK/c.md", heading: "", excerpt: "body", score: 0.91 },
    { path: "20_ZK/d.md", title: "d.md", heading: "", excerpt: "body", score: 0.9 },
  ]);
  assert.deepEqual(
    result.edges,
    [
      [0, 1, 0.97],
      [0, 2, 0.93],
    ],
    "closest first, and closer than the open note's best match",
  );
  assert.match(result.message, /볼트에 없는 노트 1개/u);
});

test("each state of the answer has its own message", async () => {
  const message = async (json, options) => (await related(json, options)).result.message;
  assert.equal(await message(found([row("20_ZK/b.md", 0.9)])), "");
  assert.match(
    await message(found([row("20_ZK/b.md", 0.9)]), {
      state: async (path) => (path === OPEN ? "changed" : "current"),
    }),
    /마지막으로 수집된 내용/u,
  );
  assert.match(
    await message(found([row("20_ZK/b.md", 0.9)], { complete: false, gaps: ["BEHIND"] })),
    /아직 반영되지 않은/u,
  );
  assert.equal(await message(found([], { status: "NO_NEIGHBOR" })), "관련 노트가 없습니다.");
  assert.match(
    await message({ status: "NO_NEIGHBOR", complete: false }),
    /관련 노트가 없습니다\. .*아직 반영되지 않은/u,
  );
  assert.match(await message({ status: "NOT_COLLECTED" }), /수집되지 않은 노트/u);
  assert.match(await message({ status: "NOT_EMBEDDED" }), /준비 중/u);
  await assert.rejects(message({ status: "UNAVAILABLE" }), /잠시 뒤/u);
  await assert.rejects(message({ status: "SOMETHING_NEW" }), /결과를 알 수 없습니다/u);
  await assert.rejects(message(found([{ path: "20_ZK/b.md" }])), /응답 형식/u);
  await assert.rejects(message(found("none")), /응답 형식/u);
});

test("HTTP failures say what to do and never show the token", async () => {
  const fail = async (response, pattern) => {
    const call = wiki.client(CONFIG, async () => response);
    await assert.rejects(
      call("/v1/related", {}),
      (error) => pattern.test(error.message) && !error.message.includes(TOKEN),
    );
  };
  await fail(answer({}, { status: 401 }), /토큰/u);
  await fail(answer({}, { status: 403 }), /권한/u);
  await fail(answer({}, { status: 429 }), /요청이 많/u);
  await fail(answer({}, { status: 422 }), /HTTP 422/u);
  await fail(answer({}, { status: 500, headers: {} }), /잠시 뒤/u);
  await fail(answer({}, { headers: {} }), /잠시 뒤/u);
  await fail(answer({}, { headers: { "wiki-contract": "2.0" } }), /업데이트/u);
  await fail(answer({}, { headers: { "content-type": "text/html" } }), /로그인 페이지/u);
  const broken = {
    status: 200,
    headers: { "wiki-contract": "1.4" },
    get json() {
      throw new SyntaxError(TOKEN);
    },
  };
  await fail(broken, /응답 형식/u);
});

test("a request that never ends is given up", async () => {
  const call = wiki.client(CONFIG, () => new Promise(() => {}), 5);
  await assert.rejects(call("/v1/related", {}), /제한 시간/u);
});

test("an answer without the contract header came from the gateway", async () => {
  for (const [status, pattern] of [
    [403, /이 컴퓨터/u],
    [404, /열리지 않았/u],
  ]) {
    for (const headers of [{}, { "content-type": "text/html" }]) {
      const call = wiki.client(CONFIG, async () => ({ status, headers }));
      await assert.rejects(call("/v1/related", {}), pattern);
    }
  }
});

test("a broken connection is reported without its address", async () => {
  const call = wiki.client(CONFIG, async () => {
    throw new Error(`connect ECONNREFUSED wiki.example ${TOKEN}`);
  });
  await assert.rejects(
    call("/v1/related", {}),
    (error) =>
      /연결하지 못했습니다/u.test(error.message) && !/example|made-up/u.test(error.message),
  );
});

test("the connection check excludes the personal bundle and reads both answers", async () => {
  const bodies = [];
  const check = (search, near) =>
    wiki.check(async (route, body) => {
      bodies.push(body);
      return { status: route === "/v1/search" ? search : near };
    }, "vault");
  await check("NO_EVIDENCE", "NOT_COLLECTED");
  assert.ok(bodies.every((body) => body.exclude.includes("**/R-Personal-Briefing")));
  await assert.rejects(check(undefined, "NOT_COLLECTED"), /알 수 없습니다/u);
  await assert.rejects(check("FOUND", "UNAVAILABLE"), /잠시 뒤/u);
  await assert.rejects(check("FOUND", "SOMETHING_NEW"), /알 수 없습니다/u);
});

test("wiki.search validates query length, deduplicates notes, and reports status/meaning messages", async () => {
  const calls = [];
  const runSearch = (query, answerJson, options = {}) => {
    const call = async (route, body) => {
      calls.push({ route, body });
      return answerJson;
    };
    return wiki.search(call, query, {
      project: options.project ?? "vault",
      exclude: options.exclude ?? ["AGENTS.md"],
      state: options.state ?? (async () => "current"),
    });
  };

  await assert.rejects(runSearch("a".repeat(201), { status: "FOUND", results: [] }), /200자/u);
  await assert.rejects(runSearch("test", { status: "UNEXPECTED", results: [] }), /알 수 없습니다/u);

  const foundRes = await runSearch(
    "semantic query",
    {
      status: "FOUND",
      complete: true,
      results: [
        row("20_ZK/a.md", 0.8842, { title: "Alpha", heading: "Intro", text: "first" }),
        row("20_ZK/a.md", 0.75, { title: "Dup" }),
        row("20_ZK/word.md", null, { title: "", heading: null, text: null }),
        row("20_ZK/missing.md", 0.91),
        row("AGENTS.md", 0.99),
        row("90_Archive/R-Personal-Briefing/secret.md", 0.99),
        row("scripts/tool.py", 0.99),
      ],
    },
    {
      state: async (p) =>
        p === "20_ZK/missing.md" ? "missing" : p === "20_ZK/word.md" ? "changed" : "current",
    },
  );
  assert.equal(calls.at(-1).route, "/v1/search");
  assert.equal(calls.at(-1).body.project, "vault");
  assert.deepEqual(foundRes.notes, [
    { path: "20_ZK/a.md", title: "Alpha", heading: "Intro", text: "first", score: "0.884" },
    { path: "20_ZK/word.md", title: "20_ZK/word.md", heading: "", text: "", score: "단어 일치" },
  ]);
  assert.match(foundRes.message, /마지막으로 수집된 내용/u);
  assert.match(foundRes.message, /볼트에 없는 노트 1개/u);

  const weakRes = await runSearch(
    "weak",
    {
      status: "WEAK_EVIDENCE",
      meaning: "OFF",
      complete: false,
      results: [row("20_ZK/w.md", null)],
    },
    { project: "" },
  );
  assert.equal("project" in calls.at(-1).body, false);
  assert.match(weakRes.message, /덜 맞는 결과/u);
  assert.match(weakRes.message, /단어로만 찾았습니다/u);
  assert.match(weakRes.message, /아직 반영되지 않은/u);

  const emptyRes = await runSearch("none", {
    status: "NO_EVIDENCE",
    meaning: "UNAVAILABLE",
    results: [],
  });
  assert.deepEqual(emptyRes.notes, []);
  assert.match(emptyRes.message, /결과가 없습니다/u);
  assert.match(emptyRes.message, /단어로만 찾았습니다/u);
});
