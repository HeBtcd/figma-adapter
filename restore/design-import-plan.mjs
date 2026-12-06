import { figmaDeepLink } from './restore-bundle.mjs';
import { wireUnitToFigma, wireTransformToArray, wirePaintToFigma } from './wire-figma.mjs';

export const RESTORE_BUNDLE_SCHEMA = 'component-restore-bundle/1';
export const RESTORE_PLAN_SCHEMA = 'component-design-restore-plan/1';

function compareText(left, right) {
  if (left === right) return 0;
  return left < right ? -1 : 1;
}

function formatSymbolId(raw) {
  if (typeof raw === 'string' && raw) return raw;
  if (raw && typeof raw === 'object' && raw.sessionID !== undefined && raw.localID !== undefined) {
    return `${raw.sessionID}:${raw.localID}`;
  }
  return null;
}

function collectReferencedComponentIds(node, out = new Set()) {
  if (!node || typeof node !== 'object') return out;
  if (node.type === 'INSTANCE') {
    for (const candidate of [node.componentId, node.symbolId, node.symbolData?.symbolID]) {
      const id = formatSymbolId(candidate);
      if (id) out.add(id);
    }
  }
  if (Array.isArray(node.symbolData?.symbolOverrides)) {
    for (const ov of node.symbolData.symbolOverrides) {
      const oid = formatSymbolId(ov?.overriddenSymbolID);
      if (oid) out.add(oid);
    }
  }
  for (const child of node.children ?? []) {
    collectReferencedComponentIds(child, out);
  }
  return out;
}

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

  const state = new Array(entries.length).fill(0);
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

export { wireUnitToFigma, wireTransformToArray, wirePaintToFigma };

export function extractDesignCanvasParts(designDoc) {
  const canvases = designDoc.document.children;
  const isDepCanvas = (c) => c.id === '0:dependencies' || c.internalOnly === true;
  const depCanvases = canvases.filter(isDepCanvas);
  const mainCanvases = canvases.filter((c) => !isDepCanvas(c));
  const roots = [];
  for (const canvas of mainCanvases) {
    for (const child of canvas.children ?? []) roots.push(child);
  }
  const depNodes = depCanvases.flatMap((c) => c.children ?? []);
  const sortedDeps = toposortDependencies(depNodes);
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
      ...(c.scope !== undefined ? { scope: c.scope } : {}),
      variants: Array.isArray(c.variants) ? c.variants.length : 0,
      propDefsCount: c.propDefs ? Object.keys(c.propDefs).length : 0,
      propDefs: c.propDefs && typeof c.propDefs === 'object' ? c.propDefs : undefined,
      deepLink: figmaDeepLink(fileKey, c.nodeId),
    };
  }
  return indexMetaByNodeId;
}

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
      ...(src.scope !== undefined ? { scope: src.scope } : {}),
      name: src.name || src.fileKey,
      url: src.url || figmaDeepLink(src.fileKey),
      dependencies,
      dependencyCycles,
      roots: rootNodes,
      imagesB64,
      indexMetaByNodeId,
    });
  }

  const ownership = options.ownership && typeof options.ownership === 'object'
    ? {
        namespace: String(options.ownership.namespace || 'figma_adapter_restore'),
        marker: String(options.ownership.marker || 'owned'),
      }
    : {
        namespace: 'figma_adapter_restore',
        marker: 'owned',
      };

  const font = options.font && typeof options.font === 'object'
    ? options.font
    : {
        regular: { family: 'Inter', style: 'Regular' },
        bold: { family: 'Inter', style: 'Bold' },
      };

  const layout = options.layout && typeof options.layout === 'object'
    ? options.layout
    : {};

  return {
    ok: true,
    plan: {
      schema: RESTORE_PLAN_SCHEMA,
      targetFileKey,
      refuseFileKeys: Array.from(refuseSet).sort(compareText),
      pageName: typeof options.pageName === 'string' && options.pageName.trim() ? options.pageName.trim() : 'Imported Design',
      columns: Number.isInteger(options.columns) && options.columns >= 1 ? options.columns : 2,
      allowCurrentPageFallback: options.allowCurrentPageFallback === true,
      ownership,
      font,
      layout,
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
