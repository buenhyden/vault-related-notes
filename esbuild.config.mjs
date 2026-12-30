// Bundles src/main.ts into the main.js that Obsidian loads. `node esbuild.config.mjs production`
// builds once; without the argument it rebuilds on change.
import { builtinModules } from "node:module";
import esbuild from "esbuild";

const production = process.argv[2] === "production";
const context = await esbuild.context({
  entryPoints: ["src/main.ts"],
  bundle: true,
  external: [
    "obsidian",
    "electron",
    "@codemirror/*",
    "@lezer/*",
    ...builtinModules,
    ...builtinModules.map((m) => `node:${m}`),
  ],
  format: "cjs",
  platform: "node",
  target: "es2025",
  logLevel: "info",
  sourcemap: production ? false : "inline",
  treeShaking: true,
  outfile: "main.js",
});
if (production) {
  await context.rebuild();
  await context.dispose();
} else {
  await context.watch();
}
