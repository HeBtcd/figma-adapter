import { figmaDeepLink } from './restore-bundle.mjs';

export const RESTORE_BUNDLE_SCHEMA = 'component-restore-bundle/1';
export const RESTORE_PLAN_SCHEMA = 'component-design-restore-plan/1';

function compareText(left, right) {
  if (left === right) return 0;
  return left < right ? -1 : 1;
}

function collectReferencedComponentIds(node, out = new Set()) {
  if (!node || typeof node !== 'object') return out;
  if (node.type === 'INSTANCE' && typeof node.componentId === 'string' && node.componentId) {
    out.add(node.componentId);
  }
  if (Array.isArray(node.symbolData?.symbolOverrides)) {
    for (const ov of node.symbolData.symbolOverrides) {
      if (ov?.overriddenSymbolID && typeof ov.overriddenSymbolID === 'object') {
        const sid = `${ov.overriddenSymbolID.sessionID}:${ov.overriddenSymbolID.localID}`;
        out.add(sid);
      }
    }
  }
  for (const child of node.children ?? []) {
    collectReferencedComponentIds(child, out);
  }
  return out;
}

/**
 * Topologically order 0:dependencies canvas entries (which may be standalone SYMBOLs
 * or COMPONENT_SET containers holding SYMBOL variants) so referenced dependencies
 * are created before their callers. Cycles are broken deterministically.
 */
export function toposortDependencies(depNodes = []) {
  const entries = (depNodes ?? []).filter((n) => n && typeof n === 'object');
  const providedIdsByNodeIdx = new Map();
  const ownerOfComponentId = new Map();

  for (let i = 0; i < entries.length; i += 1) {
    const entry = entries[i];
    const provided = new Set();
    if (entry.type === 'SYMBOL' || entry.type === 'COMPONENT') {
      if (entry.id) provided.add(entry.id);
    } else if (entry.type === 'COMPONENT_SET') {
      for (const child of entry.children ?? []) {
        if (child?.id) provided.add(child.id);
      }
    } else if (entry.id) {
      provided.add(entry.id);
    }
    providedIdsByNodeIdx.set(i, provided);
    for (const id of provided) ownerOfComponentId.set(id, i);
  }

  const depsByIdx = new Map();
  for (let i = 0; i < entries.length; i += 1) {
    const refs = collectReferencedComponentIds(entries[i]);
    const upstream = new Set();
    for (const refId of refs) {
      const ownerIdx = ownerOfComponentId.get(refId);
      if (ownerIdx !== undefined && ownerIdx !== i) upstream.add(ownerIdx);
    }
    depsByIdx.set(i, upstream);
  }

  const state = new Array(entries.length).fill(0); // 0=unvisited, 1=visiting, 2=visited
  const ordered = [];
  const cycles = [];

  const sortedIndices = entries.map((_, i) => i).sort((a, b) => compareText(String(entries[a].id ?? ''), String(entries[b].id ?? '')));

  function visit(idx, stack) {
    if (state[idx] === 2) return;
    if (state[idx] === 1) {
      cycles.push([...stack, entries[idx]?.id ?? String(idx)]);
      return;
    }
    state[idx] = 1;
    const upstream = Array.from(depsByIdx.get(idx) ?? []).sort((a, b) => compareText(String(entries[a].id ?? ''), String(entries[b].id ?? '')));
    for (const depIdx of upstream) {
      visit(depIdx, [...stack, entries[idx]?.id ?? String(idx)]);
    }
    state[idx] = 2;
    ordered.push(entries[idx]);
  }

  for (const idx of sortedIndices) {
    if (state[idx] === 0) visit(idx, []);
  }
  return { ordered, cycles };
}

export function wireUnitToFigma(u) {
  if (!u || typeof u !== 'object') return undefined;
  const rawUnit = u.units ?? u.unit;
  if (rawUnit === 'PIXELS' || rawUnit === 'PERCENT') {
    return { value: Number(u.value ?? 0), unit: rawUnit };
  }
  if (rawUnit === 'AUTO') return { unit: 'AUTO' };
  return undefined;
}

export function wireTransformToArray(t) {
  if (!t || typeof t !== 'object') return undefined;
  if (Array.isArray(t)) return t;
  return [
    [Number(t.m00 ?? 1), Number(t.m01 ?? 0), Number(t.m02 ?? 0)],
    [Number(t.m10 ?? 0), Number(t.m11 ?? 1), Number(t.m12 ?? 0)],
  ];
}

export function wirePaintToFigma(paint, imageHashMap = null) {
  if (!paint || typeof paint !== 'object' || !paint.type) return null;
  const baseOpacity = paint.opacity === undefined ? 1 : Number(paint.opacity);
  const out = {
    type: String(paint.type),
    visible: paint.visible !== false,
    blendMode: String(paint.blendMode ?? 'NORMAL'),
  };

  if (out.type === 'SOLID') {
    const c = paint.color ?? { r: 0, g: 0, b: 0 };
    const colorAlpha = c.a === undefined ? 1 : Number(c.a);
    out.color = {
      r: Number(c.r ?? 0),
      g: Number(c.g ?? 0),
      b: Number(c.b ?? 0),
    };
    out.opacity = Math.max(0, Math.min(1, baseOpacity * colorAlpha));
    return out;
  }

  if (out.type.startsWith('GRADIENT_')) {
    out.opacity = Math.max(0, Math.min(1, baseOpacity));
    out.gradientStops = (paint.gradientStops ?? []).map((stop) => ({
      position: Number(stop.position ?? 0),
      color: {
        r: Number(stop.color?.r ?? 0),
        g: Number(stop.color?.g ?? 0),
        b: Number(stop.color?.b ?? 0),
        a: stop.color?.a === undefined ? 1 : Number(stop.color.a),
      },
    }));
    const gt = wireTransformToArray(paint.gradientTransform);
    if (gt) out.gradientTransform = gt;
    return out;
  }

  if (out.type === 'IMAGE') {
    const oldHash = paint.image?.hash ?? paint.imageHash ?? null;
    const mapped = imageHashMap && oldHash
      ? (imageHashMap instanceof Map ? imageHashMap.get(oldHash) : imageHashMap[oldHash])
      : oldHash;
    if (!mapped) return null;
    out.imageHash = mapped;
    out.opacity = Math.max(0, Math.min(1, baseOpacity));
    out.scaleMode = String(paint.imageScaleMode ?? paint.scaleMode ?? 'FILL');
    const it = wireTransformToArray(paint.transform ?? paint.imageTransform);
    if (it) out.imageTransform = it;
    return out;
  }

  return null;
}

export function extractDesignCanvasParts(designDoc) {
  const canvases = designDoc.document.children;
  const depCanvas = canvases.find((c) => c.id === '0:dependencies');
  const mainCanvases = canvases.filter((c) => c.id !== '0:dependencies');
  const roots = [];
  for (const canvas of mainCanvases) {
    for (const child of canvas.children ?? []) roots.push(child);
  }
  const sortedDeps = toposortDependencies(depCanvas?.children ?? []);
  return {
    dependencies: sortedDeps.ordered,
    dependencyCycles: sortedDeps.cycles,
    roots,
  };
}

export function buildIndexMetaByNodeId(fileKey, components = []) {
  const indexMetaByNodeId = {};
  for (const c of components ?? []) {
    indexMetaByNodeId[c.nodeId] = {
      key: c.key,
      name: c.name,
      scope: c.scope,
      variants: Array.isArray(c.variants) ? c.variants.length : 0,
      propDefsCount: c.propDefs ? Object.keys(c.propDefs).length : 0,
      propDefs: c.propDefs && typeof c.propDefs === 'object' ? c.propDefs : undefined,
      deepLink: figmaDeepLink(fileKey, c.nodeId),
    };
  }
  return indexMetaByNodeId;
}

/**
 * Pure planner compiling an exported component-restore-bundle/1 + loaded design.json
 * sources into an inspectable component-design-restore-plan/1. Zero I/O.
 */
export function createRestorePlan(bundle, options = {}) {
  if (!bundle || typeof bundle !== 'object' || bundle.schema !== RESTORE_BUNDLE_SCHEMA) {
    return { ok: false, errors: [`bundle: expected schema ${JSON.stringify(RESTORE_BUNDLE_SCHEMA)}`] };
  }
  const targetFileKey = typeof options.targetFileKey === 'string' && options.targetFileKey.trim()
    ? options.targetFileKey.trim()
    : '';
  if (!targetFileKey) {
    return { ok: false, errors: ['targetFileKey is required ("new" or explicit copy fileKey)'] };
  }

  const sources = Array.isArray(bundle.sources) ? bundle.sources : [];
  if (sources.length === 0) {
    return { ok: false, errors: ['bundle.sources must be non-empty'] };
  }

  const refuseSet = new Set(sources.map((s) => s.fileKey).filter(Boolean));
  if (Array.isArray(options.refuseFileKeys)) {
    for (const k of options.refuseFileKeys) {
      if (typeof k === 'string' && k.trim()) refuseSet.add(k.trim());
    }
  }
  if (targetFileKey !== 'new' && refuseSet.has(targetFileKey)) {
    return {
      ok: false,
      errors: [`refusing to restore components into source/protected fileKey ${JSON.stringify(targetFileKey)}`],
    };
  }

  const sortedSources = [...sources].sort((a, b) => {
    const aCommon = a.scope === 'common' ? 0 : 1;
    const bCommon = b.scope === 'common' ? 0 : 1;
    if (aCommon !== bCommon) return aCommon - bCommon;
    const scopeDiff = compareText(String(a.scope ?? ''), String(b.scope ?? ''));
    return scopeDiff !== 0 ? scopeDiff : compareText(String(a.fileKey), String(b.fileKey));
  });

  const plannedSources = [];
  let totalRoots = 0;
  let totalDeps = 0;
  let totalImages = 0;

  for (const src of sortedSources) {
    const doc = src.designDoc;
    if (!doc || !doc.document || !Array.isArray(doc.document.children)) {
      return { ok: false, errors: [`source ${src.fileKey}: missing loaded designDoc.document.children`] };
    }
    const { dependencies, dependencyCycles, roots: rootNodes } = extractDesignCanvasParts(doc);
    const indexMetaByNodeId = buildIndexMetaByNodeId(src.fileKey, src.components);

    const imagesB64 = src.imagesB64 ?? {};
    totalRoots += rootNodes.length;
    totalDeps += dependencies.length;
    totalImages += Object.keys(imagesB64).length;

    plannedSources.push({
      fileKey: src.fileKey,
      scope: src.scope || 'common',
      name: src.name || src.fileKey,
      url: src.url || figmaDeepLink(src.fileKey),
      dependencies,
      dependencyCycles,
      roots: rootNodes,
      imagesB64,
      indexMetaByNodeId,
    });
  }

  return {
    ok: true,
    plan: {
      schema: RESTORE_PLAN_SCHEMA,
      targetFileKey,
      refuseFileKeys: Array.from(refuseSet).sort(compareText),
      pageName: typeof options.pageName === 'string' && options.pageName.trim() ? options.pageName.trim() : 'Restored Components',
      columns: Number.isInteger(options.columns) && options.columns >= 1 ? options.columns : 2,
      ownership: {
        namespace: 'component_design_restore',
        marker: 'owned',
      },
      summary: {
        sources: plannedSources.length,
        roots: totalRoots,
        dependencies: totalDeps,
        images: totalImages,
      },
      sources: plannedSources,
    },
  };
}
