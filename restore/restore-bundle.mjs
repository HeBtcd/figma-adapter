import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildIndexMetaByNodeId,
  extractDesignCanvasParts,
  RESTORE_BUNDLE_SCHEMA
} from "./design-import-plan.mjs";

export function resolveContainedPath(baseDir, relPath, label = "path") {
  const base = resolve(baseDir);
  const abs = resolve(base, String(relPath ?? ""));
  if (abs !== base && !abs.startsWith(base + sep)) {
    throw new Error(`${label} escapes base directory: ${relPath}`);
  }
  return abs;
}

export function writeJson(filePath, value) {
  writeFileSync(resolve(filePath), `${JSON.stringify(value, null, 2)}\n`, "utf8");
}

function figmaDeepLink(fileKey, nodeId) {
  const base = `https://www.figma.com/design/${encodeURIComponent(String(fileKey ?? ""))}`;
  if (typeof nodeId === "string" && nodeId.length > 0) {
    return `${base}/?node-id=${encodeURIComponent(nodeId.replace(/:/g, "-"))}`;
  }
  return base;
}
const here = dirname(fileURLToPath(import.meta.url));
const NODE_BUILDER_BROWSER_PATH = join(here, "node-builder.browser.js");
function loadRawRestoreBundle(bundleDir, options = {}) {
  const allowMissingImages = options.allowMissingImages === true;
  if (typeof bundleDir !== "string" || !bundleDir.trim()) {
    return { ok: false, errors: ["bundleDir must be a non-empty string"] };
  }
  const resolvedDir = resolve(bundleDir);
  const manifestPath = join(resolvedDir, "manifest.json");
  if (!existsSync(manifestPath)) {
    return { ok: false, errors: [`missing manifest.json at ${manifestPath}`] };
  }
  let manifest;
  try {
    manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  } catch (err) {
    return { ok: false, errors: [`invalid manifest.json: ${err instanceof Error ? err.message : String(err)}`] };
  }
  if (!manifest || typeof manifest !== "object" || manifest.schema !== RESTORE_BUNDLE_SCHEMA) {
    return { ok: false, errors: [`unexpected bundle manifest schema: ${JSON.stringify(manifest?.schema)}`] };
  }
  if (!Array.isArray(manifest.sources) || manifest.sources.length === 0) {
    return { ok: false, errors: ["bundle manifest.sources must be non-empty"] };
  }
  const errors = [];
  const loadedSources = [];
  for (let i = 0; i < manifest.sources.length; i += 1) {
    const src = manifest.sources[i];
    if (!src || typeof src !== "object" || typeof src.fileKey !== "string" || !src.fileKey.trim()) {
      errors.push(`sources[${i}]: missing fileKey`);
      continue;
    }
    if (typeof src.designPath !== "string" || !src.designPath.trim()) {
      errors.push(`source ${src.fileKey}: missing designPath`);
      continue;
    }
    let designAbsPath;
    try {
      designAbsPath = resolveContainedPath(resolvedDir, src.designPath, "designPath");
    } catch (err) {
      errors.push(`source ${src.fileKey}: ${err instanceof Error ? err.message : String(err)}`);
      continue;
    }
    if (!existsSync(designAbsPath)) {
      errors.push(`source ${src.fileKey}: missing design.json at ${src.designPath}`);
      continue;
    }
    let designDoc;
    try {
      designDoc = JSON.parse(readFileSync(designAbsPath, "utf8"));
    } catch (err) {
      errors.push(`source ${src.fileKey}: invalid design.json (${err instanceof Error ? err.message : String(err)})`);
      continue;
    }
    if (!designDoc?.document || !Array.isArray(designDoc.document.children)) {
      errors.push(`source ${src.fileKey}: missing designDoc.document.children`);
      continue;
    }
    const imagesB64 = {};
    for (const [hash, relPath] of Object.entries(designDoc.images ?? {})) {
      let absImg;
      try {
        const fileKeyBase = resolveContainedPath(resolvedDir, src.fileKey, "fileKey");
        const byFileKey = resolveContainedPath(fileKeyBase, relPath, "imagePath");
        const byDesignDir = resolveContainedPath(dirname(designAbsPath), relPath, "imagePath");
        absImg = existsSync(byFileKey) ? byFileKey : byDesignDir;
      } catch (err) {
        errors.push(`source ${src.fileKey}: ${err instanceof Error ? err.message : String(err)}`);
        continue;
      }
      if (!existsSync(absImg)) {
        if (!allowMissingImages) {
          errors.push(`source ${src.fileKey}: missing referenced image ${relPath}`);
        }
        continue;
      }
      imagesB64[hash] = readFileSync(absImg).toString("base64");
    }
    loadedSources.push({ ...src, designDoc, imagesB64 });
  }
  if (errors.length > 0) {
    return { ok: false, errors };
  }
  return { ok: true, manifest, loadedSources };
}
function loadRestoreBundle(bundleDir) {
  try {
    const raw = loadRawRestoreBundle(bundleDir, { allowMissingImages: false });
    if (!raw.ok) return raw;
    const sources = raw.loadedSources.map((src) => {
      const { dependencies, dependencyCycles, roots } = extractDesignCanvasParts(src.designDoc);
      const rootByNodeId = {};
      for (const root of roots) {
        if (root?.id) rootByNodeId[root.id] = root;
      }
      return {
        fileKey: src.fileKey,
        ...(src.scope !== undefined ? { scope: src.scope } : {}),
        name: src.name || src.fileKey,
        url: src.url || figmaDeepLink(src.fileKey),
        dependencies,
        dependencyCycles,
        roots,
        rootByNodeId,
        imagesB64: src.imagesB64,
        indexMetaByNodeId: buildIndexMetaByNodeId(src.fileKey, src.components)
      };
    });
    return {
      ok: true,
      bundle: {
        schema: raw.manifest.schema,
        sources
      }
    };
  } catch (err) {
    return {
      ok: false,
      errors: [err instanceof Error ? err.message : String(err)]
    };
  }
}
export {
  NODE_BUILDER_BROWSER_PATH,
  figmaDeepLink,
  loadRawRestoreBundle,
  loadRestoreBundle
};
