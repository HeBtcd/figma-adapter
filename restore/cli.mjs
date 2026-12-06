#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createRestorePlan } from "./design-import-plan.mjs";
import { loadRawRestoreBundle, loadRestoreBundle } from "./restore-bundle.mjs";
function usage() {
  return [
    "Usage: node restore/cli.mjs <command> [arguments]",
    "",
    "Commands:",
    "  load-bundle <bundle-dir> [out.json]",
    "  create-plan <bundle-dir> <target-file-key> <out-plan.json> [--page name] [--columns n] [--refuse-keys csv]"
  ].join("\n");
}
function readJson(path) {
  return JSON.parse(readFileSync(resolve(path), "utf8"));
}
function writeJson(path, value) {
  writeFileSync(resolve(path), `${JSON.stringify(value, null, 2)}\n`, "utf8");
}
function emit(value, outPath) {
  const text = `${JSON.stringify(value, null, 2)}\n`;
  if (outPath) writeJson(outPath, value);
  else process.stdout.write(text);
}
function fail(message) {
  const error = message instanceof Error ? message.message : String(message);
  process.stderr.write(`${JSON.stringify({ ok: false, error }, null, 2)}\n`);
  return 1;
}
function parseCreatePlanOptions(args) {
  const options = {};
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    const value = args[i + 1];
    if (!value || value.startsWith("--")) throw new Error(`${arg}: missing value`);
    i += 1;
    if (arg === "--page") options.pageName = value;
    else if (arg === "--columns") {
      const columns = Number(value);
      if (!Number.isInteger(columns) || columns < 1) throw new Error("--columns: expected positive integer");
      options.columns = columns;
    } else if (arg === "--refuse-keys") {
      options.refuseFileKeys = value.split(",").map((s) => s.trim()).filter(Boolean);
    } else {
      throw new Error(`unknown option: ${arg}`);
    }
  }
  return options;
}
async function runRestoreCli(argv = process.argv.slice(2)) {
  const [command, ...args] = argv;
  if (!command || command === "--help" || command === "-h") {
    process.stdout.write(`${usage()}\n`);
    return command ? 0 : 2;
  }
  if (command === "load-bundle") {
    if (args.length < 1 || args.length > 2) throw new Error("load-bundle expects <bundle-dir> [out.json]");
    const result = loadRestoreBundle(args[0]);
    if (!result.ok) throw new Error(result.errors.join("; "));
    emit(result.bundle, args[1]);
    return 0;
  }
  if (command === "create-plan") {
    if (args.length < 3) throw new Error("create-plan expects <bundle-dir> <target-file-key> <out-plan.json>");
    const [bundleDir, targetFileKey, outPlan, ...rest] = args;
    const loaded = loadRawRestoreBundle(bundleDir, { allowMissingImages: false });
    if (!loaded.ok) throw new Error(loaded.errors.join("; "));
    const options = parseCreatePlanOptions(rest);
    const result = createRestorePlan({ ...loaded.manifest, sources: loaded.loadedSources }, {
      ...options,
      targetFileKey
    });
    if (!result.ok) throw new Error(result.errors.join("; "));
    writeJson(outPlan, result.plan);
    process.stdout.write(`${JSON.stringify({ ok: true, summary: result.plan.summary }, null, 2)}\n`);
    return 0;
  }
  throw new Error(`unknown command: ${command}`);
}
const invokedPath = process.argv[1] ? resolve(process.argv[1]) : null;
if (invokedPath && fileURLToPath(import.meta.url) === invokedPath) {
  runRestoreCli().then((code) => {
    process.exitCode = code;
  }, (error) => {
    process.exitCode = fail(error);
  });
}
export {
  runRestoreCli
};
