#!/usr/bin/env node
// Verify Vault Related Notes release metadata parity, zero runtime deps, and BRAT assets.
import { existsSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "../../../../..");
const readJson = (rel) => JSON.parse(readFileSync(resolve(root, rel), "utf8"));

const manifest = readJson("manifest.json");
const pkg = readJson("package.json");
const lock = readJson("package-lock.json");
const errors = [];

const semver = /^\d+\.\d+\.\d+$/;
if (!semver.test(manifest.version ?? "")) {
  errors.push(`manifest.json version must be bare SemVer without 'v': ${manifest.version}`);
}
if (manifest.version !== pkg.version) {
  errors.push(`version mismatch: manifest.json=${manifest.version} vs package.json=${pkg.version}`);
}
if (manifest.version !== lock.version || manifest.version !== lock.packages?.[""]?.version) {
  errors.push(
    `version mismatch: manifest.json=${manifest.version} vs package-lock.json=${lock.version} / root=${lock.packages?.[""]?.version}`,
  );
}
if (manifest.isDesktopOnly !== true) {
  errors.push(`manifest.json must keep isDesktopOnly=true (got ${manifest.isDesktopOnly})`);
}
const runtimeDeps = Object.keys(pkg.dependencies ?? {});
if (runtimeDeps.length > 0) {
  errors.push(`WS-AD-0003 forbids runtime dependencies: ${runtimeDeps.join(", ")}`);
}
for (const asset of ["main.js", "manifest.json", "styles.css"]) {
  const full = resolve(root, asset);
  if (!existsSync(full) || statSync(full).size === 0) {
    errors.push(`missing or empty BRAT release asset: ${asset} (run npm run build first)`);
  }
}

if (errors.length > 0) {
  for (const err of errors) console.error(`ERROR: ${err}`);
  process.exit(1);
}
console.log(
  `OK: version=${manifest.version}, isDesktopOnly=true, runtimeDeps=0, assets=[main.js, manifest.json, styles.css]`,
);
