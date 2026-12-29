/**
 * Integration tests of the index update in the settings: a preview first, then the user's choice.
 * The CLI is a fake process, so nothing here reaches an index.
 */
import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { setImmediate as tick } from "node:timers/promises";

import { loadBuiltPlugin, repoRoot } from "./plugin-harness.mjs";

const NAME = "노트 색인 갱신";
const summary = (files, skipped, deleted) =>
  JSON.stringify({ files, skipped, embedded_chunks: 0, deleted_paths: deleted });

// Any file of the repository stands in for the CLI and for the env file; neither is opened.
async function open(cli) {
  const h = loadBuiltPlugin();
  h.app.vault.adapter = new h.Adapter();
  const plugin = new h.PluginClass(h.app);
  await plugin.onload();
  Object.assign(plugin.settings, { cliPath: "package.json", envFile: "manifest.json" });
  let refreshed = 0;
  plugin.refresh = async () => void refreshed++;
  h.setCli(cli);
  h.getSettingTab().display();
  const button = (text) => h.getModal().contentEl.descendants().find((el) => el.tag === "button" && el.textContent === text);
  return { h, plugin, button, row: () => h.field(NAME), refreshed: () => refreshed, runs: () => h.spawns.map((s) => s.argv.slice(4)) };
}

test("the update previews, asks, and then runs what the user chose", async () => {
  for (const [choice, args] of [["갱신만", []], ["갱신하고 정리", ["--prune"]]]) {
    const t = await open((argv) => ({ stdout: argv.includes("--dry-run") ? summary(10, 8, 3) : summary(10, 8, 3) }));
    const done = t.row().click();
    await tick();
    assert.deepEqual(t.runs(), [["--prune", "--dry-run"]], "only the preview ran");
    assert.match(t.h.getModal().contentEl.descendants().map((el) => el.textContent).join(" "), /바뀐 노트 2개.*없어진 노트 3개/u);
    t.button(choice).fire("click");
    await done;
    assert.deepEqual(t.runs()[1], args);
    assert.equal(t.h.spawns.length, 2);
    assert.match(t.h.notices.at(-1), args.length ? /갱신 2개, 정리 3개/u : /갱신 2개$/u);
    assert.equal(t.refreshed(), 1);
    assert.equal(t.row().label, "갱신");
  }
});

test("the child gets the env file by path and no key from the plugin", async () => {
  const names = { VAULT_SEARCH_QDRANT_API_KEY: "fake-write", VAULT_RELATED_QDRANT_API_KEY: "fake-read" };
  Object.assign(process.env, names);
  try {
    const t = await open({ stdout: summary(4, 4, 0) });
    await t.row().click();
    const [{ argv, options }] = t.h.spawns;
    assert.deepEqual(argv.slice(0, 5), [
      `--env-file=${path.join(repoRoot, "manifest.json")}`,
      path.join(repoRoot, "package.json"),
      "index",
      `--vault=${repoRoot}`,
      "--prune",
    ]);
    assert.ok(!JSON.stringify([argv, options.env]).includes("fake-"));
    assert.ok(!t.h.readSecrets.some((id) => /write/u.test(id)));
    assert.match(t.h.notices.at(-1), /최신입니다/u);
    assert.equal(t.h.getModal(), undefined, "nothing to do, so nothing to ask");
  } finally {
    for (const name of Object.keys(names)) delete process.env[name];
  }
});

test("cancelling or closing the question changes nothing", async () => {
  for (const leave of [(t) => t.button("취소").fire("click"), (t) => t.h.getModal().close()]) {
    const t = await open({ stdout: summary(10, 8, 3) });
    const done = t.row().click();
    await tick();
    leave(t);
    await done;
    assert.equal(t.h.spawns.length, 1);
    assert.equal(t.refreshed(), 0);
    assert.equal(t.row().label, "갱신");
  }
});

test("the question offers only what there is to do", async () => {
  for (const [out, missing] of [[summary(10, 8, 0), "갱신하고 정리"], [summary(10, 10, 3), "갱신만"]]) {
    const t = await open({ stdout: out });
    const done = t.row().click();
    await tick();
    assert.equal(t.button(missing), undefined);
    t.button("취소").fire("click");
    await done;
  }
});

test("a vault without notes never offers to remove the index", async () => {
  const t = await open({ stdout: summary(0, 0, 1316) });
  await t.row().click();
  assert.equal(t.h.getModal(), undefined);
  assert.equal(t.h.spawns.length, 1);
  assert.match(t.h.notices.at(-1), /실패.*찾지 못했습니다/u);
});

test("a second click stops the run, also after the settings were opened again", async () => {
  const t = await open((argv) => (argv.includes("--dry-run") ? { stdout: summary(10, 8, 0) } : { hang: true }));
  const done = t.row().click();
  await tick();
  t.button("갱신만").fire("click");
  await tick();
  assert.equal(t.row().label, "중지");
  t.h.getSettingTab().display();
  assert.equal(t.row().label, "중지");
  await t.row().click();
  await done;
  assert.equal(t.h.spawns.length, 2, "the second click started nothing");
  assert.match(t.h.notices.at(-1), /중지했습니다.*이어집니다/u);
  assert.equal(t.row().label, "갱신");
  assert.equal(t.refreshed(), 1, "part of the index may have changed");
});

test("a failed update is told, and the panel drops its cache", async () => {
  const t = await open((argv) => (argv.includes("--dry-run") ? { stdout: summary(10, 8, 0) } : { stderr: "HTTP 500", code: 1 }));
  await t.plugin.cache.get("a.md", async () => "old");
  const done = t.row().click();
  await tick();
  t.button("갱신만").fire("click");
  await done;
  assert.equal(t.h.spawns.length, 2);
  assert.match(t.h.notices.at(-1), /실패: HTTP 500$/u);
  assert.equal(t.row().label, "갱신");
  assert.equal(t.refreshed(), 1);
  assert.equal(await t.plugin.cache.get("a.md", async () => "new"), "new");
});

test("a stop as the preview ends opens no question", async () => {
  const t = await open({ stdout: summary(10, 8, 3) });
  const done = t.row().click();
  queueMicrotask(() => t.plugin.indexRun.abort());
  await done;
  assert.equal(t.h.getModal(), undefined);
  assert.match(t.h.notices.at(-1), /중지했습니다\.$/u);
});

test("quitting the app stops the run", async () => {
  const t = await open({ hang: true });
  const done = t.row().click();
  t.h.workspaceHandlers.quit({ addPromise() {} });
  await done;
  assert.equal(t.plugin.indexRun, undefined);
});

test("a warning of a finished update does not speak of missing search results", async () => {
  const t = await open({ stdout: summary(4, 4, 0), stderr: "warning" });
  await t.row().click();
  assert.match(t.h.notices[0], /경고를 반환했습니다\.$/u);
});

test("the env file is the typed path, or .env of the vault when empty", async () => {
  const t = await open({ stdout: summary(4, 4, 0) });
  t.plugin.saveData = async () => {};
  const absolute = path.join(repoRoot, "tsconfig.json");
  await t.h.field("색인용 환경 파일").type(absolute);
  await t.row().click();
  assert.equal(t.h.spawns[0].argv[0], `--env-file=${absolute}`);

  const vault = mkdtempSync(path.join(tmpdir(), "vrn-"));
  try {
    t.h.app.vault.adapter.getBasePath = () => vault;
    Object.assign(t.plugin.settings, { envFile: "", cliPath: path.join(repoRoot, "package.json") });
    await t.row().click();
    assert.match(t.h.notices.at(-1), /실패: \.env가 없습니다/u);
    writeFileSync(path.join(vault, ".env"), "");
    await t.row().click();
    assert.equal(t.h.spawns[1].argv[0], `--env-file=${path.join(vault, ".env")}`);
  } finally {
    rmSync(vault, { recursive: true });
  }
});

test("unloading stops the run and closes the question", async () => {
  for (const cli of [{ hang: true }, { stdout: summary(10, 8, 3) }]) {
    const t = await open(cli);
    const done = t.row().click();
    await tick();
    t.h.unload();
    await done;
    assert.equal(t.h.spawns.length, 1);
  }
});

test("each failure is told and leaves the button ready", async () => {
  for (const [cli, settings, expected] of [
    [{ stderr: "HTTP 403\nmore", code: 1 }, {}, /실패: HTTP 403$/u],
    [{ stdout: "{}" }, {}, /실패: .*호환되지 않습니다/u],
    [{ error: Object.assign(new Error("x"), { code: "ENOENT" }) }, {}, /실패: Node를 실행하지 못했습니다: ENOENT/u],
    [{}, { envFile: "none.env" }, /실패: none\.env가 없습니다/u],
    [{}, { cliPath: "none.mjs" }, /실패: none\.mjs가 없습니다/u],
  ]) {
    const t = await open(cli);
    Object.assign(t.plugin.settings, settings);
    await t.row().click();
    assert.match(t.h.notices.at(-1), expected);
    assert.equal(t.row().label, "갱신");
    assert.equal(t.refreshed(), 0);
  }
});

test("the panel menu and command palette trigger the same confirmed index update and stop flow", async () => {
  const t = await open((argv) => (argv.includes("--dry-run") ? { stdout: summary(10, 8, 1) } : { hang: true }));
  const view = t.h.getViewFactory()({ app: t.h.app });
  view.openMenu({});
  const menuStart = t.h.menuItem("노트 색인 갱신…");
  assert.equal(typeof menuStart, "function");

  const done = menuStart();
  await tick();
  assert.deepEqual(t.runs(), [["--prune", "--dry-run"]], "menu entrypoint previews before changing anything");
  assert.equal(t.row().label, "중지", "settings button reflects a run started from the panel menu");
  t.button("갱신만").fire("click");
  await tick();

  view.openMenu({});
  assert.equal(typeof t.h.menuItem("노트 색인 갱신 중지"), "function");
  assert.equal(typeof t.h.commands["index-update"], "function");
  t.h.commands["index-update"]();
  await done;
  assert.equal(t.h.spawns.length, 2);
  assert.match(t.h.notices.at(-1), /중지했습니다/u);
  assert.equal(t.row().label, "갱신");
});

test("inline stale-index button in the panel runs the same confirmed preview and modal flow", async () => {
  const t = await open(() => ({ stdout: summary(10, 8, 1) }));
  const view = t.h.getViewFactory()({ app: t.h.app });
  t.h.app.workspace.getLeavesOfType = () => [{ view }];
  view.render("현재 노트와 일치하는 색인이 없습니다.", t.h.file, undefined, true);
  const [inlineBtn] = view.contentEl.querySelectorAll(".vrn-inline-action");
  assert.ok(inlineBtn, "stale panel message renders inline index button");

  inlineBtn.fire("click");
  await tick();
  assert.equal(inlineBtn.textContent, "중지", "inline button label reflects active run");
  assert.deepEqual(t.runs(), [["--prune", "--dry-run"]], "inline button previews before changing anything");
  t.button("취소").fire("click");
  await tick();
  assert.equal(inlineBtn.textContent, "노트 색인 갱신", "inline button label restores after run ends");
  assert.equal(t.h.spawns.length, 1, "cancelling after inline trigger changes nothing");

  view.render("관련 노트가 없습니다.", t.h.file, { items: [], edges: [] }, false);
  assert.equal(view.contentEl.querySelectorAll(".vrn-inline-action").length, 0, "non-stale notice renders no inline button");
});
