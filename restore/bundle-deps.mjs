// Transitive cross-root dependency resolver for selected Figma masters in bundles.
// Ensures any sibling root or COMPONENT_SET referenced by nested INSTANCE children
// (or symbolOverrides.overriddenSymbolID) is built before its dependent master.

function collectChildRefs(node, outIds) {
  if (!node || typeof node !== 'object') return;
  if (node.componentId) outIds.add(node.componentId);
  if (node.symbolId) outIds.add(node.symbolId);
  for (const ov of node.symbolData?.symbolOverrides ?? []) {
    if (ov?.overriddenSymbolID) {
      const sid = `${ov.overriddenSymbolID.sessionID}:${ov.overriddenSymbolID.localID}`;
      outIds.add(sid);
    }
  }
  for (const child of node.children ?? []) {
    collectChildRefs(child, outIds);
  }
}

function indexTopLevelOwner(rootSpecs) {
  const ownerByAnyId = new Map();
  const markOwner = (node, topOwner) => {
    if (!node || typeof node !== 'object') return;
    if (node.id && !ownerByAnyId.has(node.id)) {
      ownerByAnyId.set(node.id, topOwner);
    }
    for (const c of node.children ?? []) markOwner(c, topOwner);
  };
  for (const r of rootSpecs ?? []) markOwner(r, r);
  return ownerByAnyId;
}

export function resolveTransitiveRootMasters(initialMasters, allSourceRoots, alreadyBuiltIds = new Set()) {
  const ownerById = indexTopLevelOwner(allSourceRoots);
  const visitedIds = new Set();
  const ordered = [];

  const visitRoot = (rootSpec, visiting) => {
    if (!rootSpec || !rootSpec.id) return;
    if (visitedIds.has(rootSpec.id) || visiting.has(rootSpec.id)) return;
    visiting.add(rootSpec.id);

    const refs = new Set();
    collectChildRefs(rootSpec, refs);
    for (const refId of refs) {
      if (alreadyBuiltIds.has(refId)) continue;
      const depOwner = ownerById.get(refId);
      if (depOwner && depOwner.id !== rootSpec.id && !alreadyBuiltIds.has(depOwner.id)) {
        visitRoot(depOwner, visiting);
      }
    }

    visiting.delete(rootSpec.id);
    if (!visitedIds.has(rootSpec.id)) {
      visitedIds.add(rootSpec.id);
      ordered.push(rootSpec);
    }
  };

  for (const spec of initialMasters ?? []) {
    visitRoot(spec, new Set());
  }
  return ordered;
}

/**
 * Compute a unified topological build order across both bundle dependencies
 * (`0:dependencies`) and exported roots (`allRoots`) starting from `selectedRoots`.
 * Guarantees that any root COMPONENT_SET / SYMBOL instantiated by a dependency
 * is built strictly BEFORE that dependency, and all dependencies of a root are
 * built strictly BEFORE the root itself.
 *
 * @returns {{ orderedNodes: Array<{ spec: object, isRoot: boolean }> }}
 */
export function orderBundleBuildGraph(selectedRoots, allRoots, dependencies = []) {
  const ownerByAnyId = new Map();
  const entriesBySpecId = new Map();

  const registerTree = (topSpec, isRoot) => {
    if (!topSpec || !topSpec.id) return;
    const existing = entriesBySpecId.get(topSpec.id);
    // Prefer root entry if the same top-level id appears in both dependencies and allRoots.
    if (existing && existing.isRoot && !isRoot) return;
    const entry = { spec: topSpec, isRoot: Boolean(isRoot) };
    entriesBySpecId.set(topSpec.id, entry);

    const markDescendant = (node) => {
      if (!node || typeof node !== 'object') return;
      if (node.id) {
        const cur = ownerByAnyId.get(node.id);
        if (!cur || (!cur.isRoot && entry.isRoot)) {
          ownerByAnyId.set(node.id, entry);
        }
      }
      for (const child of node.children ?? []) {
        markDescendant(child);
      }
    };
    markDescendant(topSpec);
  };

  for (const dep of dependencies ?? []) registerTree(dep, false);
  for (const root of allRoots ?? []) registerTree(root, true);

  const seeds = [];
  const seedIds = new Set();
  const rootSeeds = Array.isArray(selectedRoots) && selectedRoots.length > 0
    ? selectedRoots
    : (allRoots ?? []);
  for (const r of rootSeeds) {
    if (!r || !r.id || seedIds.has(r.id)) continue;
    seedIds.add(r.id);
    seeds.push(entriesBySpecId.get(r.id) ?? { spec: r, isRoot: true });
  }

  const visitedIds = new Set();
  const orderedNodes = [];

  const visit = (entry, visiting) => {
    const id = entry?.spec?.id;
    if (!id || visitedIds.has(id) || visiting.has(id)) return;
    visiting.add(id);

    const refs = new Set();
    collectChildRefs(entry.spec, refs);
    for (const refId of refs) {
      const depEntry = ownerByAnyId.get(refId);
      if (depEntry && depEntry.spec.id !== id) {
        visit(depEntry, visiting);
      }
    }

    visiting.delete(id);
    if (!visitedIds.has(id)) {
      visitedIds.add(id);
      orderedNodes.push(entry);
    }
  };

  for (const seed of seeds) {
    visit(seed, new Set());
  }

  return { orderedNodes };
}
