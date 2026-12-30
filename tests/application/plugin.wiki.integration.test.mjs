/**
 * What the built plugin asks the Wiki and shows, on a fake DOM and made-up answers. No network.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { loadBuiltPlugin } from "./plugin-harness.mjs";

const NEAR = "20_ZK/b.md";
const SECRETS = {
  "vault-related-notes-wiki-url": "https://wiki.example",
  "vault-related-notes-wiki-token": "made-up-token",
};
const row = (path, similarity, title = path) => ({
  path,
  similarity,
  title,
  heading: "Part",
  text: "matched text",
  content_sha256: "0".repeat(64),
});
const found = (results, extra = {}) => ({
  status: "FOUND",
  meaning: "USED",
  results,
  links: [],
  complete: true,
  gaps: [],
  ...extra,
});
const settle = async () => {
  for (let turn = 0; turn < 20; turn++) await new Promise(setImmediate);
};

// A loaded plugin with its panel open; `answer` makes the JSON for each request.
async function open(settings = {}, secrets = SECRETS) {
  const h = loadBuiltPlugin();
  const requests = [];
  const saved = [];
  const state = { answer: () => found([]), active: h.file };
  const files = new Map(
    [h.file.path, NEAR, "20_ZK/c.md"].map((path) => [
      path,
      path === h.file.path ? h.file : new h.File(path),
    ]),
  );
  h.app.vault.getAbstractFileByPath = (path) => files.get(path) ?? null;
  h.app.secretStorage.getSecret = (id) => secrets[id] ?? null;
  h.app.metadataCache = { resolvedLinks: {} };
  h.setSendPanel(async (request) => {
    const body = JSON.parse(request.body);
    requests.push({ url: request.url, body, headers: request.headers });
    return {
      status: 200,
      headers: { "Wiki-Contract": "1.0" },
      json: await state.answer(body, request),
    };
  });
  const plugin = new h.PluginClass(h.app);
  plugin.loadData = async () => settings;
  plugin.saveData = async (value) => saved.push(structuredClone(value));
  await plugin.onload();
  const view = h.getViewFactory()({ app: h.app });
  Object.assign(h.app.workspace, {
    getLeavesOfType: () => [{ view }],
    getActiveFile: () => state.active,
  });
  const texts = (cls) => view.contentEl.querySelectorAll(`.${cls}`).map((el) => el.textContent);
  return { h, plugin, view, state, requests, saved, texts };
}

test("the panel shows the Wiki's notes", async () => {
  const { h, plugin, state, requests, texts } = await open();
  state.answer = () => found([row(NEAR, 0.91, "b"), row("20_ZK/gone.md", 0.9)]);
  await plugin.refresh();
  assert.deepEqual(
    [requests.length, requests[0].url, requests[0].body.path],
    [1, "https://wiki.example/v1/related", h.file.path],
  );
  assert.deepEqual([texts("vrn-link"), texts("vrn-score")], [["b"], ["0.910"]]);
  assert.match(texts("vrn-status")[0], /없는 노트 1개/u);
});

test("only opening, the command and time ask again; a removed note leaves the panel at once", async (t) => {
  const { h, plugin, state, requests, texts } = await open();
  state.answer = () =>
    found([row(NEAR, 0.91, "b"), row("20_ZK/c.md", 0.9, "c")], {
      links: [{ first: 0, second: 1, similarity: 0.95 }],
    });
  await plugin.refresh();
  assert.deepEqual(
    [h.handlers.modify, h.handlers.create],
    [undefined, undefined],
    "a saved note asks for nothing",
  );
  h.workspaceHandlers["file-open"]();
  await settle();
  assert.equal(requests.length, 1);

  h.handlers.delete(new h.File("20_ZK/unrelated.md"));
  assert.deepEqual(texts("vrn-link"), ["b", "c"]);
  h.handlers.rename(new h.File("20_ZK/new.md"), NEAR);
  await settle();
  assert.deepEqual([requests.length, texts("vrn-link")], [1, ["c"]]);
  h.workspaceHandlers["file-open"]();
  await settle();
  assert.equal(requests.length, 2, "the kept answer is dropped");
  h.commands.refresh();
  await settle();
  assert.equal(requests.length, 3);

  const now = Date.now();
  t.mock.method(Date, "now", () => now + 6 * 60_000);
  await plugin.refresh();
  assert.equal(requests.length, 4);
});

test("the panel follows a renamed or deleted note without a request", async () => {
  const { h, plugin, view, state, requests, texts } = await open();
  h.app.vault.getAbstractFileByPath = (path) => (path === h.file.path ? h.file : new h.File(path));
  const links = [
    { first: 0, second: 1, similarity: 0.95 },
    { first: 1, second: 2, similarity: 0.94 },
  ];
  state.answer = () =>
    found([row(NEAR, 0.91, "b"), row("20_ZK/c.md", 0.9, "c"), row("20_ZK/d.md", 0.89, "d")], {
      links,
    });
  await plugin.refresh();
  h.handlers.delete(new h.File(NEAR));
  assert.deepEqual([texts("vrn-link"), view.last.result.edges], [["c", "d"], [[0, 1, 0.94]]]);
  h.handlers.delete(new h.File("20_ZK/c.md"));
  h.handlers.delete(new h.File("20_ZK/d.md"));
  assert.equal(texts("vrn-status")[0], "관련 노트가 없습니다.");

  const old = h.file.path;
  plugin.togglePin(old);
  Object.assign(h.file, { path: "10_Inbox/renamed.md", basename: "renamed" });
  h.handlers.rename(h.file, old);
  assert.deepEqual([texts("vrn-title"), plugin.pinnedPath], [["renamed"], h.file.path]);

  let reply;
  state.answer = () => new Promise((resolve) => (reply = resolve));
  h.commands.refresh();
  await settle();
  h.handlers.delete(h.file);
  reply(found([row(NEAR, 0.9, "late")]));
  await settle();
  assert.deepEqual(
    [texts("vrn-title"), texts("vrn-link"), texts("vrn-pin")],
    [["관련 노트"], [], []],
  );
  assert.equal(requests.length, 2);
});

test("an answer that comes after an unload is dropped", async () => {
  const { plugin, state, texts } = await open();
  let reply;
  state.answer = () => new Promise((resolve) => (reply = resolve));
  const run = plugin.refresh();
  await settle();
  plugin.onunload();
  reply(found([row(NEAR, 0.9, "late")]));
  await run;
  assert.deepEqual(texts("vrn-link"), []);
});

test("only one request runs, and only the last note opened meanwhile is asked for", async () => {
  const { h, plugin, state, requests, texts } = await open();
  const waiting = [];
  state.answer = () => new Promise((resolve) => waiting.push(resolve));
  const runs = [plugin.refresh()];
  for (const path of ["20_ZK/c.md", NEAR]) {
    state.active = h.app.vault.getAbstractFileByPath(path);
    runs.push(plugin.refresh());
  }
  await settle();
  assert.equal(requests.length, 1);
  waiting[0](found([row(NEAR, 0.9, "late")]));
  await settle();
  assert.deepEqual(
    requests.map((r) => r.body.path),
    [h.file.path, NEAR],
  );
  waiting[1](found([row("20_ZK/c.md", 0.9, "c")]));
  await Promise.all(runs);
  assert.deepEqual(texts("vrn-link"), ["c"]);
});

test("a failure is shown without the token and the next try asks again", async () => {
  const { plugin, state, requests, texts } = await open();
  state.answer = () => ({ status: "UNAVAILABLE" });
  await plugin.refresh();
  assert.match(texts("vrn-status")[0], /Wiki에서 불러오지 못했습니다: .*잠시 뒤/u);
  state.answer = () => found([row(NEAR, 0.9, "b")]);
  await plugin.refresh();
  assert.deepEqual([requests.length, texts("vrn-link")], [2, ["b"]]);

  const unset = await open({}, {});
  await unset.plugin.refresh();
  assert.deepEqual(unset.requests, []);
  assert.match(unset.texts("vrn-status")[0], /주소와 토큰/u);
});

test("the search window uses the Wiki and says how a note was found", async () => {
  const { h, state, requests } = await open({ exclude: "AGENTS.md", wikiProject: "vault" });
  state.answer = () =>
    found(
      [
        row("AGENTS.md", 0.9),
        row(NEAR, 0.61, "b"),
        row(NEAR, 0.6, "b again"),
        row("20_ZK/c.md", null, "c"),
      ],
      {
        status: "WEAK_EVIDENCE",
        meaning: "UNAVAILABLE",
      },
    );
  h.commands.search();
  const modal = h.getModal();
  await modal.search("찾을 문장");
  const { exclude, ...body } = requests[0].body;
  assert.deepEqual(
    [requests[0].url, body],
    ["https://wiki.example/v1/search", { query: "찾을 문장", project: "vault", limit: 50 }],
  );
  assert.ok(exclude.includes("**/AGENTS.md"));
  const texts = (cls) => modal.contentEl.querySelectorAll(`.${cls}`).map((el) => el.textContent);
  assert.deepEqual(
    [texts("vrn-link"), texts("vrn-score")],
    [
      ["b", "c"],
      ["0.610", "단어 일치"],
    ],
  );
  assert.match(modal.status.textContent, /덜 맞는 결과.*단어로만/u);

  state.answer = () => ({ status: "NO_EVIDENCE", results: [] });
  await modal.search("없는 말");
  assert.deepEqual([modal.status.textContent, texts("vrn-link")], ["결과가 없습니다.", []]);
  await modal.search("가".repeat(201));
  assert.match(modal.status.textContent, /200자/u);
  assert.equal(requests.length, 2);
});

test("the settings keep the token out of the file and check both requests", async () => {
  const kept = {};
  const { h, plugin, state, requests, saved } = await open({}, kept);
  h.app.secretStorage.setSecret = (id, value) => (kept[id] = value);
  h.getSettingTab().display();
  await h.field("Wiki HTTPS 주소").type("http://wiki.example");
  assert.match(h.notices.at(-1), /Wiki HTTPS 주소/u);
  await h.field("Wiki HTTPS 주소").type("https://wiki.example");
  await h.field("Wiki 토큰").type("made-up-token");
  await h.field("Wiki 최소 유사도").type("0.85");
  assert.equal(plugin.settings.wikiMinScore, 0.85);
  assert.deepEqual(kept, SECRETS);
  assert.ok(
    !JSON.stringify(saved).includes("made-up-token") &&
      !JSON.stringify(saved).includes("wiki.example"),
  );

  await settle();
  requests.length = 0;
  state.answer = (body) => ({ status: body.query ? "NO_EVIDENCE" : "NOT_COLLECTED" });
  await h.field("Wiki 연결 확인").click();
  assert.deepEqual(
    requests.map((r) => r.url.split("/v1/")[1]),
    ["search", "related"],
  );
  assert.equal(requests[0].body.meaning, false, "the check does not wake the embedding model");
  assert.match(h.notices.at(-1), /연결됨/u);
  state.answer = () => ({ status: "UNAVAILABLE" });
  await h.field("Wiki 연결 확인").click();
  assert.match(h.notices.at(-1), /Wiki 연결 실패/u);
});

test("only the Wiki's commands and settings exist", async () => {
  const { h } = await open();
  assert.deepEqual(Object.keys(h.commands).sort(), [
    "copy-links",
    "open",
    "refresh",
    "ribbon",
    "search",
  ]);
  h.getSettingTab().display();
  assert.deepEqual(h.fieldNames(), [
    "Wiki 연결",
    "Wiki HTTPS 주소",
    "Wiki 토큰",
    "Wiki 프로젝트",
    "Wiki 연결 확인",
    "관련 노트와 검색",
    "제외할 폴더·파일",
    "표시할 관련 노트 수",
    "Wiki 최소 유사도",
    "일치한 부분 보이기",
  ]);
});

test("an old address leaves the settings file on load", async () => {
  const { saved } = await open({ url: "https://old.example", limit: 7 });
  assert.equal(saved.length, 1);
  assert.deepEqual([saved[0].limit, "url" in saved[0]], [7, false]);
  assert.equal((await open({ limit: 7 })).saved.length, 0, "a current file is not written");
});

test("the number of notes and the lowest similarity are clamped and reach the panel", async () => {
  const { h, plugin, state, texts } = await open();
  state.answer = () => found([row(NEAR, 0.91, "b"), row("20_ZK/c.md", 0.8, "c")]);
  h.getSettingTab().display();
  await h.field("표시할 관련 노트 수").type("99");
  await h.field("Wiki 최소 유사도").type("5");
  await settle();
  assert.deepEqual(
    [plugin.settings.limit, plugin.settings.wikiMinScore, texts("vrn-link")],
    [50, 1, []],
  );
  await h.field("Wiki 최소 유사도").type("0.85");
  await settle();
  assert.deepEqual(texts("vrn-link"), ["b"]);
  await h.field("Wiki 최소 유사도").type("0");
  await h.field("표시할 관련 노트 수").type("1");
  await settle();
  assert.deepEqual(texts("vrn-link"), ["b"]);
});

test("the search window drops an answer that is no longer wanted", async () => {
  const { h, plugin, state } = await open();
  const waiting = [];
  state.answer = (body) =>
    body.query ? new Promise((resolve) => waiting.push(resolve)) : found([]);
  h.commands.search();
  const modal = h.getModal();
  const shown = () => modal.contentEl.querySelectorAll(".vrn-link").map((el) => el.textContent);
  const old = modal.search("old");
  const next = modal.search("new");
  await settle();
  waiting[1](found([row(NEAR, 0.9, "new")]));
  await next;
  waiting[0](found([row(NEAR, 0.9, "old")]));
  await old;
  assert.deepEqual(shown(), ["new"], "a slow older answer");

  h.handlers.rename(new h.File("20_ZK/new.md"), NEAR);
  assert.deepEqual(shown(), [], "a renamed note");

  const during = modal.search("settings");
  await settle();
  plugin.configChanged();
  waiting[2](found([row(NEAR, 0.9, "late")]));
  await during;
  assert.deepEqual(shown(), [], "a changed setting");

  const closing = modal.search("closing");
  await settle();
  modal.close();
  waiting[3](found([row(NEAR, 0.9, "late")]));
  await closing;
  assert.deepEqual(shown(), [], "a closed window");
});

test("a late failure and a late connection check stay silent", async () => {
  const { h, plugin, view, state } = await open();
  let fail;
  state.answer = () => new Promise((_, reject) => (fail = reject));
  const run = plugin.refresh();
  await settle();
  plugin.onunload();
  const before = view.last.message;
  fail(new Error("late"));
  await run;
  assert.equal(view.last.message, before);

  const tab = h.getSettingTab();
  tab.display();
  const button = h.field("Wiki 연결 확인");
  const check = button.click();
  await settle();
  assert.equal(button.disabled, true);
  tab.hide();
  fail(new Error("late"));
  await check;
  assert.deepEqual([h.notices, button.disabled], [[], false]);
});
