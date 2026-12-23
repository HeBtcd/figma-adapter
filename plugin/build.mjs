#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { hasEsbuild } from "../build/bundles.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ADAPTER = dirname(HERE);
const require = createRequire(join(ADAPTER, "package.json"));

if (!hasEsbuild()) {
  console.error("esbuild not found in devDependencies; run 'npm install' first");
  process.exit(1);
}
const esbuild = require("esbuild");

function parseOutArg(argv) {
  const idx = argv.indexOf("--out");
  if (idx !== -1 && argv[idx + 1]) return resolve(argv[idx + 1]);
  return join(HERE, "code.js");
}

const outPath = parseOutArg(process.argv.slice(2));
const shell = readFileSync(join(HERE, "ui.html"), "utf8").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");

const uiBundle = await esbuild.build({
  entryPoints: [join(HERE, "src", "app.js")],
  bundle: true,
  minify: true,
  format: "iife",
  platform: "browser",
  target: "es2020",
  legalComments: "none",
  write: false,
  logLevel: "warning",
});
const uiScript = uiBundle.outputFiles[0].text;
const ui = shell.replace("__UI_SCRIPT__", () => uiScript);
if (ui.includes("__UI_SCRIPT__")) throw new Error("ui.html still has __UI_SCRIPT__");
if (!/^<!doctype html>/i.test(ui)) throw new Error("ui.html must start with <!doctype html> or Figma renders it in quirks mode");

const mainBundle = await esbuild.build({
  entryPoints: [join(HERE, "src", "controller.js")],
  bundle: true,
  minify: true,
  format: "iife",
  platform: "browser",
  target: "es2018",
  define: { __UI_HTML__: JSON.stringify(ui) },
  legalComments: "none",
  write: false,
  logLevel: "warning",
});
const code = mainBundle.outputFiles[0].text;
writeFileSync(outPath, code);
console.log(`plugin: ${outPath} ${Buffer.byteLength(code)} B (shell ${Buffer.byteLength(shell)} · uiScript ${Buffer.byteLength(uiScript)})`);
