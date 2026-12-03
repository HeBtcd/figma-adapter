#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { orderBundleBuildGraph } from "./bundle-deps.mjs";
import { liftDesignToCui, lowerCuiToDesign, parseCuiDoc } from "./cui.mjs";
import { createRestorePlan } from "./design-import-plan.mjs";
import { loadRawRestoreBundle, loadRestoreBundle } from "./restore-bundle.mjs";
function usage() {
  return [
    "Usage: node restore/cli.mjs <command> [arguments]",
    "",
    "Commands:",
    "  lift <design.json> <out.cui.json>",
    "  lower <cui.json> <out.design.json>",
    "  validate-cui <cui.json>",
    "  deps-order <graph.json> [out.json]",
    "  load-bundle <bundle-dir> [out.json]",
    "  create-plan <bundle-dir> <target-file-key> <out-plan.json> [--page name] [--columns n] [--refuse-keys csv]"
  ].join("\n");
}
function readJson(path) {
  return JSON.parse(readFileSync(resolve(path), "utf8"));
}
function writeJson(path, value) {
  writeFileSync(resolve(path), `${JSON.stringify(value, null, 2)}
`, "utf8");
}
function emit(value, outPath) {
  const text = `${JSON.stringify(value, null, 2)}
`;
  if (outPath) writeJson(outPath, value);
  else process.stdout.write(text);
}
function fail(message) {
  const error = message instanceof Error ? message.message : String(message);
  process.stderr.write(`${JSON.stringify({ ok: false, error }, null, 2)}
`);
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
    process.stdout.write(`${usage()}
`);
    return command ? 0 : 2;
  }
  if (command === "lift") {
    if (args.length !== 2) throw new Error("lift expects <design.json> <out.cui.json>");
    writeJson(args[1], liftDesignToCui(readJson(args[0])));
    return 0;
  }
  if (command === "lower") {
    if (args.length !== 2) throw new Error("lower expects <cui.json> <out.design.json>");
    const cui = readJson(args[0]);
    const parsed = parseCuiDoc(cui);
    if (!parsed.ok) throw new Error(`invalid cui/1: ${parsed.errors.join("; ")}`);
    writeJson(args[1], lowerCuiToDesign(cui));
    return 0;
  }
  if (command === "validate-cui") {
    if (args.length !== 1) throw new Error("validate-cui expects <cui.json>");
    const parsed = parseCuiDoc(readJson(args[0]));
    process.stdout.write(`${JSON.stringify(parsed, null, 2)}
`);
    return parsed.ok ? 0 : 1;
  }
  if (command === "deps-order") {
    if (args.length < 1 || args.length > 2) throw new Error("deps-order expects <graph.json> [out.json]");
    const graph = readJson(args[0]);
    const result = orderBundleBuildGraph(graph.selectedRoots ?? [], graph.allRoots ?? [], graph.dependencies ?? []);
    emit({
      orderedNodes: result.orderedNodes.map((entry) => ({ id: entry.spec.id, isRoot: entry.isRoot }))
    }, args[1]);
    return 0;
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
    process.stdout.write(`${JSON.stringify({ ok: true, summary: result.plan.summary }, null, 2)}
`);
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
