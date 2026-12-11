#!/usr/bin/env node
import { statSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ADAPTER = dirname(HERE);
const TRANSLATOR = join(ADAPTER, "translator");
const RESTORE = join(ADAPTER, "restore");

export const BUNDLES = {
  translator: {
    entry: join(TRANSLATOR, "index.mjs"),
    out: join(TRANSLATOR, "translator.bundle.mjs"),
    platform: "node",
    format: "esm",
    target: "node22",
    minify: true,
  },
  nodeBuilder: {
    entry: join(RESTORE, "node-builder.src.mjs"),
    out: join(RESTORE, "node-builder.browser.js"),
    platform: "browser",
    format: "iife",
    target: "es2020",
    minify: true,
  },
  exportDoc: {
    entry: join(ADAPTER, "plugin", "src", "export-doc.browser.mjs"),
    out: join(RESTORE, "export-doc.browser.js"),
    platform: "browser",
    format: "iife",
    target: "es2020",
    minify: true,
  },
};

const require = createRequire(join(ADAPTER, "package.json"));

export const hasEsbuild = () => {
  try {
    require.resolve("esbuild");
    return true;
  } catch {
    return false;
  }
};

export async function buildBundle(name, outfile = BUNDLES[name]?.out) {
  const target = BUNDLES[name];
  if (!target) throw new Error(`unknown bundle: ${name} (${Object.keys(BUNDLES).join(", ")})`);
  if (!hasEsbuild()) throw new Error("esbuild not found in devDependencies; run 'npm install' first");
  await require("esbuild").build({
    absWorkingDir: ADAPTER,
    entryPoints: [target.entry],
    outfile,
    bundle: true,
    minify: target.minify,
    platform: target.platform,
    format: target.format,
    target: target.target,
    legalComments: "none",
    logLevel: "warning",
  });
  return outfile;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    for (const name of Object.keys(BUNDLES)) {
      const file = await buildBundle(name);
      console.log(`bundle ${name}: ${file} · ${statSync(file).size} B`);
    }
  } catch (e) {
    console.error(String(e?.message ?? e));
    process.exit(1);
  }
}
