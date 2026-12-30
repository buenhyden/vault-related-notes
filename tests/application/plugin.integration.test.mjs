/**
 * Bundle smoke and Obsidian-stubbed integration tests against the built main.js.
 * Run via `npm run test:integration` (which builds main.js first) or `npm test`.
 */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import test from "node:test";
import { DEFAULTS } from "../../src/core.ts";
import { bundlePath, loadBuiltPlugin, runBundle, serveWiki, wikiRow } from "./plugin-harness.mjs";

const KEY = "made-up-token-123";
const TOKEN_ID = "vault-related-notes-wiki-token";

// The bundle Obsidian loads: CommonJS that needs only `obsidian` and Node built-ins.
test("the built main.js loads with a stub obsidian module", () => {
  assert.ok(existsSync(bundlePath), "main.js is missing — run `npm run build:bundle` first");
  const bundle = readFileSync(bundlePath, "utf8");
  const mod = { exports: {} };
  const stub = new Proxy({}, { get: (_, name) => (name === "requestUrl" ? () => {} : class {}) });
  const required = [];
  runBundle(
    bundle,
    (id) => {
      required.push(id);
      return id === "obsidian" ? stub : createRequire(import.meta.url)(id);
    },
    mod,
    mod.exports,
  );
  assert.equal(typeof mod.exports.default, "function");
  assert.ok(
    required.every((id) => id === "obsidian" || id.startsWith("node:")),
    required.join(", "),
  );
});

test("onload deletes retired secrets without reading them and drops retired settings", async () => {
  const h = loadBuiltPlugin();
  const plugin = new h.PluginClass(h.app);
  let saved;
  plugin.loadData = async () => ({
    url: "https://old.example",
    source: "qdrant",
    minScore: 0.7,
    cliPath: "x.mjs",
    exclude: "a.md",
    limit: 99,
  });
  plugin.saveData = async (value) => (saved = value);
  await plugin.onload();
  for (const id of ["write-key", "qdrant-url", "basic", "read-key"])
    assert.ok(h.deleted.includes(`vault-related-notes-${id}`), id);
  assert.deepEqual(h.readSecrets, [], "retired secrets are deleted without fetching their values");
  await plugin.saveSettings();
  assert.deepEqual(saved, { ...DEFAULTS, exclude: "a.md", limit: 50 });
});

test("a note is compared with the Wiki by its bytes", async () => {
  const h = loadBuiltPlugin();
  const plugin = new h.PluginClass(h.app);
  await plugin.onload();
  const hash = createHash("sha256").update(h.getBytes()).digest("hex");
  assert.equal(await plugin.fileState(h.file.path, hash), "current");
  h.setBytes(Buffer.from("changed"));
  assert.equal(await plugin.fileState(h.file.path, hash), "changed");
  assert.equal(await plugin.fileState("20_ZK/gone.md", hash), "missing");
  assert.equal(await plugin.fileState("../a.md", hash), "missing");
});

test("a menu opened before a settings change cannot copy old results", async () => {
  const h = loadBuiltPlugin();
  const plugin = new h.PluginClass(h.app);
  await plugin.onload();
  h.app.metadataCache = { resolvedLinks: {} };
  const view = h.getViewFactory()({ app: h.app });
  Object.assign(h.app.workspace, {
    getLeavesOfType: () => [{ view }],
    getActiveFile: () => h.file,
  });
  h.app.vault.getAbstractFileByPath = (name) => new h.File(name);
  serveWiki(h, () => [wikiRow("20_ZK/b.md", 0.9)]);
  await plugin.refresh();
  assert.equal(view.last.result.items.length, 1);
  let copied;
  plugin.copyLinks = (items) => (copied = items);
  view.openMenu({});
  plugin.settings.exclude = "b.md";
  plugin.configChanged();
  h.menuItem("관련 노트 링크 복사")();
  assert.deepEqual(copied, []);
  await plugin.refresh();
  assert.deepEqual(view.last.result.items, [], "the new exclusion applies");

  h.app.workspace.getActiveFile = () => null;
  await plugin.refresh();
  assert.equal(view.last.result, undefined, "without an open note the panel is empty");
});

test("secrets are neither read nor written without encryption, and a throwing store reads as empty", async () => {
  const h = loadBuiltPlugin();
  const plugin = new h.PluginClass(h.app);
  await plugin.onload();
  const store = h.app.secretStorage;
  const written = [];
  store.setSecret = (id, value) => written.push([id, value]);
  store.getSecret = () => KEY;
  assert.equal(plugin.getSecret("id"), KEY);

  store.isEncryptionAvailable = () => false;
  h.deleted.length = 0;
  assert.equal(plugin.getSecret("id"), "");
  plugin.setSecret("id", "value");
  plugin.setSecret("id", "");
  assert.deepEqual([written, h.deleted], [[], []]);

  store.isEncryptionAvailable = () => {
    throw new Error("keyring locked");
  };
  assert.equal(plugin.getSecret("id"), "");
  store.isEncryptionAvailable = () => true;
  store.getSecret = () => {
    throw new Error("keyring locked");
  };
  assert.equal(plugin.getSecret("id"), "");
});

test("the settings tab stores secrets only in SecretStorage and never shows them", async () => {
  const h = loadBuiltPlugin();
  const secrets = new Map();
  Object.assign(h.app.secretStorage, {
    getSecret: (id) => secrets.get(id) ?? null,
    setSecret: (id, value) => secrets.set(id, value),
    deleteSecret: (id) => secrets.delete(id),
  });
  const plugin = new h.PluginClass(h.app);
  let persisted = "";
  plugin.saveData = async (settings) => {
    persisted = JSON.stringify(settings);
  };
  await plugin.onload();
  const tab = h.getSettingTab();
  tab.display();

  const url = h.field("Wiki HTTPS 주소");
  await url.type("http://wiki.example");
  assert.equal(secrets.size, 0, "an address without HTTPS is refused");
  assert.match(h.notices.at(-1), /HTTPS/u);
  await url.type("https://wiki.example");
  const key = h.field("Wiki 토큰");
  assert.equal(key.inputEl.type, "password");
  await key.type(` ${KEY} `);
  assert.equal(key.inputEl.value, "", "the field does not keep the typed secret");
  await key.type("   ");
  assert.equal(secrets.get(TOKEN_ID), KEY, "blank input keeps the saved key");
  await plugin.saveSettings();
  assert.ok(!persisted.includes(KEY) && !persisted.includes("wiki.example"));

  tab.display();
  const shown = h.field("Wiki 토큰");
  assert.match(shown.placeholder, /저장됨/u);
  assert.equal(shown.value, undefined);
  shown.click();
  assert.equal(secrets.get(TOKEN_ID), undefined, "the trash button deletes the secret");

  h.app.secretStorage.isEncryptionAvailable = () => false;
  tab.display();
  assert.equal(h.field("Wiki 토큰").disabled, true);
  assert.match(h.field("Wiki 토큰").desc, /저장할 수 없습니다/u);
});

test("closing the settings keeps a typed secret, and a failed save is told and tried again", async () => {
  const h = loadBuiltPlugin();
  const secrets = new Map();
  Object.assign(h.app.secretStorage, {
    getSecret: (id) => secrets.get(id) ?? null,
    setSecret: (id, value) => secrets.set(id, value),
  });
  const plugin = new h.PluginClass(h.app);
  await plugin.onload();
  const tab = h.getSettingTab();
  tab.display();
  const key = h.field("Wiki 토큰");
  key.inputEl.value = KEY;
  await key.change(KEY);
  assert.equal(secrets.size, 0);
  tab.hide();
  await new Promise(setImmediate);
  assert.equal(secrets.get(TOKEN_ID), KEY);

  plugin.saveData = async () => {
    throw new Error("EBUSY");
  };
  await h.field("Wiki 프로젝트").type("notes");
  assert.match(h.notices.at(-1), /저장하지 못했습니다: EBUSY/u);
  let saved;
  plugin.saveData = async (settings) => {
    saved = settings.wikiProject;
  };
  tab.hide();
  await new Promise(setImmediate);
  assert.equal(saved, "notes");

  plugin.saveData = async () => {
    throw new Error("EBUSY again");
  };
  await h.field("일치한 부분 보이기").change(false);
  assert.match(h.notices.at(-1), /저장하지 못했습니다: EBUSY again/u);
  plugin.saveData = async (settings) => {
    saved = settings.showExcerpt;
  };
  const tasks = [];
  h.workspaceHandlers.quit({ addPromise: (promise) => tasks.push(promise) });
  await Promise.all(tasks);
  assert.equal(saved, false, "quitting waits for what is not saved yet");
});
