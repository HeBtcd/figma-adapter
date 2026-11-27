import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { parseFig, parseFigBinary, nodeId, resolveVectorNodePaths } from "openfig-core";
import { NON_VIEW, ALIAS, PROJ_CODEC, PAINT_MEMBERS } from "./member-rules.mjs";
import { hex, makeDecode } from "./document-library.mjs";

export function fig2design(inPath, outPath, { coverage: COV_PATH } = {}) {
  const figBytes = new Uint8Array(readFileSync(inPath));
  const doc = figBytes.slice(0, 8).every((b, i) => b === "fig-kiwi".charCodeAt(i))
    ? parseFigBinary(figBytes)
    : parseFig(figBytes);

  const geoCache = new WeakMap();
  const resolvedGeo = (n) => {
    if (!geoCache.has(n)) {
      const has = Array.isArray(n.fillGeometry) || Array.isArray(n.strokeGeometry);
      if (!has) geoCache.set(n, { fill: [], stroke: [] });
      else {
        const r = resolveVectorNodePaths(doc, n);
        const one = (p) => ({
          path: p.svgPath,
          windingRule: p.windingRule === "ODD" ? "EVENODD" : "NONZERO",
          overrideID: p.styleID || 0,
        });
        geoCache.set(n, { fill: r.fill.map(one), stroke: r.stroke.map(one) });
      }
    }
    return geoCache.get(n);
  };

  const DECODE = makeDecode(resolvedGeo);

  const positionOf = (n) => String(n.parentIndex?.position ?? "");
  const kidsOf = (n) =>
    (doc.childrenMap.get(nodeId(n)) ?? [])
      .filter((k) => k.internalOnly !== true)
      .sort((a, b) => (positionOf(a) < positionOf(b) ? -1 : positionOf(a) > positionOf(b) ? 1 : 0));

  const carriedOf = (n) => {
    const out = {};
    for (const p of n.pluginData ?? []) {
      const key = p?.key;
      if (typeof key !== "string" || !key.startsWith("_carry.")) continue;
      const field = key.slice("_carry.".length);
      try { out[field] = JSON.parse(p.value); } catch { continue; }
    }
    return out;
  };

  const carried = {};
  const uncovered = {};
  const imageAliasGlobal = {};

  const toView = (kiwi, parentDesign) => {
    const design = { id: nodeId(kiwi), type: kiwi.type };
    const u = {};
    const spell = {};
    for (const [k, v] of Object.entries(kiwi)) {
      if (v === undefined) continue;
      if (NON_VIEW.has(k)) {
        if (k === "internalOnly") u.internalOnly = v;
        continue;
      }
      if (ALIAS[k]) {
        const canon = ALIAS[k];
        if (design[canon] === undefined && kiwi[canon] === undefined) { design[canon] = v; spell[canon] = k; }
        else u[k] = v;
        continue;
      }
      const codec = PROJ_CODEC[k];
      if (codec) {
        let out;
        try { out = DECODE[codec](v, kiwi, k); } catch { out = undefined; }
        if (out === undefined) { u[k] = v; design[k] = v; continue; }
        else if (out !== null && typeof out === "object" && ("design" in out || "unc" in out)) {
          if (out.design != null) design[k] = out.design;
          if (out.unc !== undefined) u[k] = out.unc;
        }
        else if (out !== null) design[k] = out;
        continue;
      }
      design[k] = v;
    }
    if (Object.keys(spell).length) u._spell = spell;

    const c = carriedOf(kiwi);
    if (c.imageAliases && typeof c.imageAliases === "object") {
      const ia = c.imageAliases;
      delete c.imageAliases;
      for (const role of ["fillPaints", "strokePaints"])
        for (const p of design[role] ?? [])
          for (const k of ["image", "imageThumbnail"])
            if (p?.[k]?.hash && ia[p[k].hash]) p[k] = { ...p[k], hash: ia[p[k].hash] };
      for (const [w, d] of Object.entries(ia))
        (imageAliasGlobal[w] ??= []).includes(d) || imageAliasGlobal[w].push(d);
    }
    if (Object.keys(c).length) {
      carried[design.id] = c;
      Object.assign(design, c);
    }
    if (Object.keys(u).length) uncovered[design.id] = u;

    const built = kidsOf(kiwi).map((k) => toView(k, design)).filter(Boolean);
    if (built.length) design.children = built;
    return design;
  };


  const rootNode = doc.nodes.find((n) => n.type === "DOCUMENT");
  const documentNode = rootNode ? toView(rootNode) : { id: "0:0", type: "DOCUMENT", name: "Document", children: [] };
  const internalId = (n) => {
    for (let p = n, seen = new Set(); p && !seen.has(p); ) {
      seen.add(p);
      if (p.internalOnly === true) return true;
      const g = p.parentIndex?.guid;
      p = g ? doc.nodeMap.get(`${g.sessionID}:${g.localID}`) : null;
    }
    return false;
  };
  const internalNodes = doc.nodes.filter(internalId);
  const viewIds = new Set();
  (function mark(n) { viewIds.add(n.id); (n.children ?? []).forEach(mark); })(documentNode);
  const internalSet = new Set(internalNodes.map(nodeId));
  const orphanNodes = doc.nodes.filter((n) => !viewIds.has(nodeId(n)) && !internalSet.has(nodeId(n)));
  const safeName = (k) => String(k).replace(/[^A-Za-z0-9._-]+/g, "_");
  const extOf = (b) => b?.[0] === 0x89 && b[1] === 0x50 ? ".png" : b?.[0] === 0xFF && b[1] === 0xD8 ? ".jpg" : b?.[0] === 0x47 && b[1] === 0x49 ? ".gif" : b?.[0] === 0x52 && b[1] === 0x49 ? ".webp" : ".png";
  const images = {};
  const outDir = dirname(resolve(outPath));
  for (const [k, v] of doc.images ?? []) {
    const wireKey = typeof k === "string" ? k : hex(k);
    const bytes = v instanceof Uint8Array ? v : new Uint8Array(v);
    const rel = `images/${safeName(wireKey)}${extOf(bytes)}`;
    mkdirSync(join(outDir, "images"), { recursive: true });
    writeFileSync(join(outDir, rel), bytes);
    images[wireKey] = rel;
    for (const key of imageAliasGlobal[wireKey] ?? []) images[key] = rel;
  }
  const blobs = (doc.message.blobs ?? []).map((b) => Buffer.from(b.bytes ?? b).toString("base64"));
  const schemaChunk = doc.rawChunks?.[0]?.length ? Buffer.from(doc.rawChunks[0]).toString("base64") : undefined;
  const envelope = {};
  for (const [k, v] of Object.entries(doc.message ?? {}))
    if (k !== "nodeChanges" && k !== "blobs" && v !== undefined) envelope[k] = v;
  const designDoc = {
    name: documentNode.name ?? "fig-restore",
    document: documentNode,
    images,
    _fig: { uncovered, blobs, schemaChunk, envelope, internalNodes, orphanNodes, meta: doc.meta, thumbnail: doc.thumbnail },
  };

  mkdirSync(dirname(resolve(outPath)), { recursive: true });
  const b64 = (k, v) =>
    v instanceof Uint8Array ? { $b64: Buffer.from(v).toString("base64") } : v;
  writeFileSync(outPath, JSON.stringify(designDoc, b64, 1));
  if (COV_PATH) {
    mkdirSync(dirname(resolve(COV_PATH)), { recursive: true });
    writeFileSync(COV_PATH, JSON.stringify({ carried, uncovered, blobs, schemaChunk, envelope, internalNodes, orphanNodes }, b64, 1));
  }
  const nodeCount = (function count(n) {
    return 1 + (n.children ?? []).reduce((acc, c) => acc + count(c), 0);
  })(documentNode);
  const count = (m) => Object.values(m).reduce((a, s) => a + Object.keys(s).length, 0);
  return {
    nodes: nodeCount,
    carried: { fields: count(carried), nodes: Object.keys(carried).length },
    uncovered: { fields: count(uncovered), nodes: Object.keys(uncovered).length },
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const argv = process.argv.slice(2);
  const positional = argv.filter((a) => !a.startsWith("--"));
  const flagVal = (name) => {
    const i = argv.indexOf(name);
    return i >= 0 ? argv[i + 1] : undefined;
  };
  const [inPath, outPath] = positional;
  if (!inPath || !outPath) {
    console.error("usage: node fig2design.mjs <in.fig> <out.design.json> [--coverage <out.coverage.json>]");
    process.exit(2);
  }
  const { nodes, carried, uncovered } = fig2design(inPath, outPath, { coverage: flagVal("--coverage") });
  console.log(`[fig2design] ${outPath} · nodes ${nodes}` +
    ` · carried ${carried.fields} field(s) on ${carried.nodes} node(s)` +
    ` · uncovered ${uncovered.fields} field(s) on ${uncovered.nodes} node(s)`);
}
