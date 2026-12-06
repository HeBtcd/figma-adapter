#!/usr/bin/env node
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { figmaDeepLink, resolveContainedPath, writeJson } from "./restore-bundle.mjs";
import { LIVE_EXPORT_RUNNER_METHODS, resolveRunnerPort } from "./runtime.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
function usage() {
  return [
    "Usage: node restore/export-bundle.mjs --index <component-index.json> --select <fileKey:nodeId,...> --out <bundle-dir>",
    "",
    "Options:",
    "  --index <path>     validated component-index/1 JSON",
    "  --select <csv>     comma-separated fileKey:nodeId (or unambiguous nodeId) targets",
    "  --out <dir>        output bundle directory"
  ].join("\n");
}
function parseArgs(argv) {
  const args = { indexPath: null, selects: [], outDir: null, help: false, errors: [] };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--help" || arg === "-h") args.help = true;
    else if (arg === "--index" || arg === "--select" || arg === "--out") {
      const val = argv[i + 1];
      if (!val || val.startsWith("--")) args.errors.push(`${arg}: missing value`);
      else {
        i += 1;
        if (arg === "--index") args.indexPath = val;
        if (arg === "--select") args.selects.push(...val.split(",").map((s) => s.trim()).filter(Boolean));
        if (arg === "--out") args.outDir = val;
      }
    } else {
      args.errors.push(`unknown option: ${arg}`);
    }
  }
  if (!args.help && !args.indexPath) args.errors.push("--index is required");
  if (!args.help && args.selects.length === 0) args.errors.push("--select is required");
  if (!args.help && !args.outDir) args.errors.push("--out is required");
  return args;
}
function buildReadOnlyExportJobSource(rawJobSource) {
  if (typeof rawJobSource !== "string" || !rawJobSource.includes("__rtJob")) {
    throw new Error("upstream export-doc.mjs missing expected globalThis.__rtJob definition");
  }
  return `(async () => {
${rawJobSource}
await window.__figmaPluginApi.loadAllPagesAsync();
return await globalThis.__rtJob(window.__figmaPluginApi, { disableRaster: true });
})()`;
}
function resolveSelections(index, tokens) {
  const byFile = new Map();
  for (const token of tokens) {
    let fileKey = null;
    let nodeId = null;
    const colonParts = token.split(":");
    if (colonParts.length >= 3 && !/^\d+$/.test(colonParts[0])) {
      fileKey = colonParts[0];
      nodeId = colonParts.slice(1).join(":");
    } else if (/^\d+[:-]\d+$/.test(token)) {
      nodeId = token.replace("-", ":");
    } else {
      throw new Error(`invalid --select token ${JSON.stringify(token)}: expected <fileKey>:<nodeId>`);
    }
    let matched = null;
    if (fileKey) {
      matched = index.components.find((c) => c.fileKey === fileKey && c.nodeId === nodeId);
      if (!matched) {
        throw new Error(`component (${fileKey}, ${nodeId}) not found in component-index`);
      }
    } else {
      const candidates = index.components.filter((c) => c.nodeId === nodeId);
      if (candidates.length === 0) throw new Error(`nodeId ${nodeId} not found in component-index`);
      if (candidates.length > 1) throw new Error(`nodeId ${nodeId} is ambiguous across files; use <fileKey>:<nodeId>`);
      matched = candidates[0];
    }
    if (!byFile.has(matched.fileKey)) byFile.set(matched.fileKey, []);
    const list = byFile.get(matched.fileKey);
    if (!list.some((c) => c.nodeId === matched.nodeId)) list.push(matched);
  }
  return byFile;
}
function writeFilesFromExport(doc, outFileDir) {
  mkdirSync(outFileDir, { recursive: true });
  const imageFiles = Array.isArray(doc._imageFiles) ? doc._imageFiles : [];
  const writtenAssets = [];
  for (const asset of imageFiles) {
    if (!asset?.path || typeof asset.b64 !== "string") continue;
    const abs = resolveContainedPath(outFileDir, asset.path, "asset.path");
    mkdirSync(dirname(abs), { recursive: true });
    const bytes = Buffer.from(asset.b64, "base64");
    writeFileSync(abs, bytes);
    writtenAssets.push({ path: asset.path, bytes: bytes.length });
  }
  const cleanDoc = { ...doc };
  delete cleanDoc._imageFiles;
  const designPath = join(outFileDir, "design.json");
  writeJson(designPath, cleanDoc);
  return { designPath, cleanDoc, writtenAssets };
}
function mergeTwoDesignDocs(baseDocInput, nextDoc) {
  if (!baseDocInput) return structuredClone(nextDoc);
  const baseDoc = structuredClone(baseDocInput);
  const basePages = new Map();
  for (const page of baseDoc.document?.children ?? []) {
    basePages.set(page.id, { ...page, children: [...page.children ?? []] });
  }
  for (const page of nextDoc.document?.children ?? []) {
    if (!basePages.has(page.id)) {
      basePages.set(page.id, structuredClone(page));
      continue;
    }
    const existing = basePages.get(page.id);
    const seenIds = new Set(existing.children.map((c) => c.id));
    for (const child of page.children ?? []) {
      if (!seenIds.has(child.id)) {
        seenIds.add(child.id);
        existing.children.push(structuredClone(child));
      } else if ((page.id === "0:dependencies" || page.internalOnly === true) && child.type === "COMPONENT_SET") {
        const targetSet = existing.children.find((c) => c.id === child.id && c.type === "COMPONENT_SET");
        if (targetSet) {
          const seenVariants = new Set((targetSet.children ?? []).map((v) => v.id));
          for (const variant of child.children ?? []) {
            if (!seenVariants.has(variant.id)) {
              seenVariants.add(variant.id);
              targetSet.children.push(structuredClone(variant));
            }
          }
        }
      }
    }
  }
  const mergedUnsupported = [...baseDoc.unsupported ?? [], ...nextDoc.unsupported ?? []];
  const mergedRasters = { ...baseDoc.rasters ?? {}, ...nextDoc.rasters ?? {} };
  const imageByPath = new Map();
  for (const item of [...baseDoc._imageFiles ?? [], ...nextDoc._imageFiles ?? []]) {
    if (item?.path) imageByPath.set(item.path, item);
  }
  const mergedImageFiles = Array.from(imageByPath.values());
  const out = {
    ...baseDoc,
    document: { ...baseDoc.document, children: Array.from(basePages.values()) },
    images: { ...baseDoc.images ?? {}, ...nextDoc.images ?? {} },
    ...(mergedImageFiles.length ? { _imageFiles: mergedImageFiles } : {}),
    ...(Object.keys(mergedRasters).length ? { rasters: mergedRasters } : {}),
    ...(mergedUnsupported.length ? { unsupported: mergedUnsupported } : {}),
    _origin: {
      ...baseDoc._origin ?? {},
      selection: Array.from(new Set([...baseDoc._origin?.selection ?? [], ...nextDoc._origin?.selection ?? []])),
      masters: Array.from(new Set([...baseDoc._origin?.masters ?? [], ...nextDoc._origin?.masters ?? []])),
      previews: { ...baseDoc._origin?.previews ?? {}, ...nextDoc._origin?.previews ?? {} }
    }
  };
  return out;
}
async function runExportForFile(fileKey, components, wrappedJobSource, runner) {
  const { bootApi, evalOrThrow, openDoc, withFigmaLock } = resolveRunnerPort(
    runner,
    LIVE_EXPORT_RUNNER_METHODS,
    `export-bundle(${fileKey})`
  );
  const nodeIds = components.map((c) => c.nodeId);
  const skipped = [];
  let exportedDoc = null;
  await withFigmaLock(async () => {
    let pipe = null;
    try {
      const opened = await openDoc({ key: fileKey, kind: "design" });
      if (opened.error) throw new Error(`openDoc(${fileKey}) failed: ${JSON.stringify(opened.error)}`);
      pipe = opened.pipe;
      if (pipe.fileKey() !== fileKey) throw new Error(`target key mismatch: ${pipe.fileKey()} vs ${fileKey}`);
      const boot = await bootApi(pipe, { tries: 45, gapMs: 2e3 });
      const bootReady = boot.ready?.result?.value ?? boot.ready?.value;
      if (boot.ready.error || bootReady !== true) {
        throw new Error(`plugin API not ready for ${fileKey}: ${JSON.stringify(boot.ready.error ?? bootReady)}`);
      }
      const runNodes = async (ids) => {
        const evalCode = `window.__rtPayload = ${JSON.stringify({ fileKey, nodeIds: ids })};
${wrappedJobSource}`;
        return await evalOrThrow(pipe, evalCode, 24e4);
      };
      try {
        exportedDoc = await runNodes(nodeIds);
      } catch (batchErr) {
        if (nodeIds.length <= 1) {
          skipped.push({ fileKey, nodeId: nodeIds[0], error: String(batchErr && batchErr.message || batchErr) });
        } else {
          for (const comp of components) {
            try {
              const single = await runNodes([comp.nodeId]);
              exportedDoc = mergeTwoDesignDocs(exportedDoc, single);
            } catch (singleErr) {
              skipped.push({
                fileKey,
                nodeId: comp.nodeId,
                name: comp.name,
                error: String(singleErr && singleErr.message || singleErr)
              });
            }
          }
        }
      }
    } finally {
      if (pipe) await pipe.close();
    }
  }, { label: `export-bundle-${fileKey}`, timeoutMs: 12 * 60 * 1e3 });
  return { exportedDoc, skipped };
}
async function pull(options) {
  if (!options || typeof options !== "object") {
    throw new Error("pull: options object is required");
  }
  const selects = Array.isArray(options.select) ? options.select.map((s) => String(s).trim()).filter(Boolean) : String(options.select ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  if (selects.length === 0) throw new Error("pull: select is required");
  if (!options.outDir) throw new Error("pull: outDir is required");
  const runner = resolveRunnerPort(options.runner, LIVE_EXPORT_RUNNER_METHODS, "pull");
  const index = options.index ?? JSON.parse(readFileSync(resolve(options.indexPath), "utf8"));
  if (!index || typeof index !== "object" || !Array.isArray(index.components) || !Array.isArray(index.sources)) {
    throw new Error("invalid component-index: expected { sources: [], components: [] }");
  }
  const byFile = resolveSelections(index, selects);
  const exportJobPath = resolve(HERE, "..", "plugin", "src", "export-doc.mjs");
  const rawJobSource = readFileSync(exportJobPath, "utf8");
  const wrappedJobSource = buildReadOnlyExportJobSource(rawJobSource);
  const outDir = resolve(options.outDir);
  mkdirSync(outDir, { recursive: true });
  const manifestSources = [];
  const allSkipped = [];
  for (const [fileKey, components] of byFile.entries()) {
    const sourceMeta = index.sources.find((s) => s.fileKey === fileKey) ?? { fileKey };
    const { exportedDoc, skipped } = await runExportForFile(fileKey, components, wrappedJobSource, runner);
    allSkipped.push(...skipped);
    if (!exportedDoc) continue;
    const fileDir = join(outDir, fileKey);
    const { cleanDoc, writtenAssets } = writeFilesFromExport(exportedDoc, fileDir);
    const exportedSet = new Set(cleanDoc._origin?.selection ?? []);
    const exportedComponents = components.filter((c) => exportedSet.has(c.nodeId));
    manifestSources.push({
      fileKey,
      ...(sourceMeta.scope !== undefined ? { scope: sourceMeta.scope } : {}),
      name: sourceMeta.name || cleanDoc._origin?.rootName || fileKey,
      url: sourceMeta.url || figmaDeepLink(fileKey),
      designPath: `${fileKey}/design.json`,
      assetsCount: writtenAssets.length,
      components: exportedComponents,
      unsupported: cleanDoc.unsupported ?? []
    });
  }
  const manifest = {
    schema: "component-restore-bundle/1",
    generatedAt: (new Date()).toISOString(),
    exporter: "figma-adapter/plugin/src/export-doc.mjs (read-only disableRaster=true)",
    sources: manifestSources,
    skipped: allSkipped
  };
  const manifestPath = join(outDir, "manifest.json");
  writeJson(manifestPath, manifest);
  return {
    ok: manifestSources.length > 0,
    manifestPath,
    manifest,
    sources: manifestSources.length,
    skipped: allSkipped
  };
}
async function runExportBundleCli(argv = process.argv.slice(2), io = {}) {
  const stdout = io.stdout ?? process.stdout;
  const stderr = io.stderr ?? process.stderr;
  const args = parseArgs(argv);
  if (args.help) {
    stdout.write(`${usage()}\n`);
    return 0;
  }
  if (args.errors.length > 0) {
    stderr.write(`${args.errors.join("\n")}\n${usage()}\n`);
    return 2;
  }
  const res = await pull({
    indexPath: args.indexPath,
    select: args.selects,
    outDir: args.outDir,
    runner: io.runner
  });
  stdout.write(`${JSON.stringify({ ok: res.ok, manifestPath: res.manifestPath, sources: res.sources, skipped: res.skipped }, null, 2)}\n`);
  return res.ok ? 0 : 1;
}
const invokedPath = process.argv[1] ? resolve(process.argv[1]) : null;
if (invokedPath && fileURLToPath(import.meta.url) === invokedPath) {
  runExportBundleCli().then((code) => {
    process.exitCode = code;
  }, (error) => {
    process.stderr.write(`${JSON.stringify({ ok: false, error: error instanceof Error ? error.message : String(error) }, null, 2)}\n`);
    process.exitCode = 1;
  });
}
export {
  buildReadOnlyExportJobSource,
  mergeTwoDesignDocs,
  pull,
  resolveSelections,
  runExportBundleCli
};
