import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildIndexMetaByNodeId,
  extractDesignCanvasParts,
  RESTORE_BUNDLE_SCHEMA,
} from './design-import-plan.mjs';

export function figmaDeepLink(fileKey, nodeId) {
  const base = `https://www.figma.com/design/${encodeURIComponent(String(fileKey ?? ''))}`;
  if (typeof nodeId === 'string' && nodeId.length > 0) {
    return `${base}/?node-id=${encodeURIComponent(nodeId.replace(/:/g, '-'))}`;
  }
  return base;
}

const here = dirname(fileURLToPath(import.meta.url));

/** Absolute path to the browser-side Figma node reconstruction runtime (Contract A). */
export const NODE_BUILDER_BROWSER_PATH = join(here, 'node-builder.browser.js');

export function loadRawRestoreBundle(bundleDir, options = {}) {
  const allowMissingImages = options.allowMissingImages === true;
  if (typeof bundleDir !== 'string' || !bundleDir.trim()) {
    return { ok: false, errors: ['bundleDir must be a non-empty string'] };
  }
  const resolvedDir = resolve(bundleDir);
  const manifestPath = join(resolvedDir, 'manifest.json');
  if (!existsSync(manifestPath)) {
    return { ok: false, errors: [`missing manifest.json at ${manifestPath}`] };
  }

  let manifest;
  try {
    manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  } catch (err) {
    return { ok: false, errors: [`invalid manifest.json: ${err instanceof Error ? err.message : String(err)}`] };
  }

  if (!manifest || typeof manifest !== 'object' || manifest.schema !== RESTORE_BUNDLE_SCHEMA) {
    return { ok: false, errors: [`unexpected bundle manifest schema: ${JSON.stringify(manifest?.schema)}`] };
  }
  if (!Array.isArray(manifest.sources) || manifest.sources.length === 0) {
    return { ok: false, errors: ['bundle manifest.sources must be non-empty'] };
  }

  const errors = [];
  const loadedSources = [];
  for (let i = 0; i < manifest.sources.length; i += 1) {
    const src = manifest.sources[i];
    if (!src || typeof src !== 'object' || typeof src.fileKey !== 'string' || !src.fileKey.trim()) {
      errors.push(`sources[${i}]: missing fileKey`);
      continue;
    }
    if (typeof src.designPath !== 'string' || !src.designPath.trim()) {
      errors.push(`source ${src.fileKey}: missing designPath`);
      continue;
    }
    const designAbsPath = join(resolvedDir, src.designPath);
    if (!existsSync(designAbsPath)) {
      errors.push(`source ${src.fileKey}: missing design.json at ${src.designPath}`);
      continue;
    }

    let designDoc;
    try {
      designDoc = JSON.parse(readFileSync(designAbsPath, 'utf8'));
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
      const byFileKey = join(resolvedDir, src.fileKey, relPath);
      const byDesignDir = join(dirname(designAbsPath), relPath);
      const absImg = existsSync(byFileKey) ? byFileKey : byDesignDir;
      if (!existsSync(absImg)) {
        if (!allowMissingImages) {
          errors.push(`source ${src.fileKey}: missing referenced image ${relPath}`);
        }
        continue;
      }
      imagesB64[hash] = readFileSync(absImg).toString('base64');
    }

    loadedSources.push({ ...src, designDoc, imagesB64 });
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }
  return { ok: true, manifest, loadedSources };
}

/**
 * Contract B: Load an exported component-restore-bundle/1 directory from disk,
 * reading manifest.json, each source's design.json, and referenced images/* as base64,
 * and running toposortDependencies on 0:dependencies. Total: never throws.
 */
export function loadRestoreBundle(bundleDir) {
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
        scope: src.scope || 'common',
        name: src.name || src.fileKey,
        url: src.url || figmaDeepLink(src.fileKey),
        dependencies,
        dependencyCycles,
        roots,
        rootByNodeId,
        imagesB64: src.imagesB64,
        indexMetaByNodeId: buildIndexMetaByNodeId(src.fileKey, src.components),
      };
    });

    return {
      ok: true,
      bundle: {
        schema: raw.manifest.schema,
        sources,
      },
    };
  } catch (err) {
    return {
      ok: false,
      errors: [err instanceof Error ? err.message : String(err)],
    };
  }
}
