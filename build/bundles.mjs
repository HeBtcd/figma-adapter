#!/usr/bin/env node
import { statSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ADAPTER = dirname(HERE);
const TRANSLATOR = join(ADAPTER, "translator");

export const BUNDLES = {
  translator: {
    entry: join(TRANSLATOR, "index.mjs"),
    out: join(TRANSLATOR, "translator.bundle.mjs"),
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
  if (!hasEsbuild()) throw new Error("esbuild not found in figma-adapter/node_modules: run 'cd figma-adapter && npm install --no-save esbuild' first");
  await require("esbuild").build({
    absWorkingDir: join(HERE, ".."),
    entryPoints: [target.entry],
    outfile,
    bundle: true,
    minify: true,
    platform: "node",
    format: "esm",
    target: "node22",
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
