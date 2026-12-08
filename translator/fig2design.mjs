import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { parseFigWithFormat, nodeId, coerceBlobBytes } from "./fig-codec.mjs";
import { NON_VIEW, ALIAS, PROJ_CODEC, PAINT_MEMBERS, IMAGE_REF_MEMBERS } from "./member-rules.mjs";
import {
  hex,
  extOf,
  guidStr,
  buildFieldOfEnum,
  canonicalizeNode,
  decComponentPropDefs,
  makeDecode,
  makeResolvedGeo,
} from "./document-library.mjs";

export function fig2design(inPath, outPath, { coverage: COV_PATH } = {}) {
  const figBytes = new Uint8Array(readFileSync(inPath));
  const doc = parseFigWithFormat(figBytes);
  const fieldOfEnum = buildFieldOfEnum(doc.schema);

  const DECODE = makeDecode(makeResolvedGeo(doc), doc);

  const defKeyById = new Map();
  const defMetaById = new Map();
  for (const n of doc.nodes) {
    if (!Array.isArray(n.componentPropDefs)) continue;
    const defs = decComponentPropDefs(n.componentPropDefs);
    if (!defs) continue;
    for (const def of n.componentPropDefs) {
      if (!def || def.isDeleted || !def.id || !def.name) continue;
      const id = guidStr(def.id);
      const type = def.type === "BOOL" ? "BOOLEAN" : def.type;
      const key = type === "VARIANT" ? def.name : `${def.name}#${id}`;
      defKeyById.set(id, key);
      defMetaById.set(id, { key, type });
    }
  }

  const positionOf = (n) => String(n.parentIndex?.position ?? "");
  const kidsOf = (n, includeInternal = false) =>
    (doc.childrenMap.get(nodeId(n)) ?? [])
      .filter((k) => includeInternal || k.internalOnly !== true)
      .sort((a, b) => (positionOf(a) < positionOf(b) ? -1 : positionOf(a) > positionOf(b) ? 1 : 0));

  const carriedOf = (n, u) => {
    const out = {};
    for (const p of n.pluginData ?? []) {
      const key = p?.key;
      if (typeof key !== "string" || !key.startsWith("_carry.")) continue;
      const field = key.slice("_carry.".length);
      try {
        out[field] = JSON.parse(p.value);
      } catch (err) {
        (u._carryErrors ??= []).push({ key, error: String(err?.message || err) });
      }
    }
    return out;
  };

  const carried = {};
  const uncovered = {};
  const imageAliasGlobal = {};

  const toView = (kiwi, includeInternal = false) => {
    const design = { id: nodeId(kiwi), type: kiwi.type };
    const u = {};
    const spell = {};
    for (const [k, v] of Object.entries(kiwi)) {
      if (v === undefined) continue;
      if (NON_VIEW.has(k)) {
        if (k === "internalOnly") u.internalOnly = v;
        else if (k === "parentIndex") u.parentIndex = v;
        continue;
      }
      if (ALIAS[k]) {
        const canon = ALIAS[k];
        if (design[canon] === undefined && kiwi[canon] === undefined) {
          design[canon] = v;
          spell[canon] = k;
        } else {
          u[k] = v;
        }
        continue;
      }
      const codec = PROJ_CODEC[k];
      if (codec) {
        let out;
        try {
          out = DECODE[codec](v, kiwi, k);
        } catch (err) {
          (u._codecErrors ??= {})[k] = String(err?.message || err);
          out = undefined;
        }
        if (out === undefined) {
          u[k] = v;
          design[k] = v;
          continue;
        } else if (out !== null && typeof out === "object" && ("design" in out || "unc" in out)) {
          if (out.design != null) design[k] = out.design;
          if (out.unc !== undefined) u[k] = out.unc;
        } else if (out !== null) {
          design[k] = out;
        }
        continue;
      }
      design[k] = v;
    }
    if (Object.keys(spell).length) u._spell = spell;

    canonicalizeNode(design, u, { defKeyById, defMetaById, fieldOfEnum });

    const c = carriedOf(kiwi, u);
    if (c.imageAliases && typeof c.imageAliases === "object") {
      const ia = c.imageAliases;
      delete c.imageAliases;
      for (const role of PAINT_MEMBERS) {
        for (const p of design[role] ?? []) {
          for (const k of IMAGE_REF_MEMBERS) {
            if (p?.[k]?.hash && ia[p[k].hash]) p[k] = { ...p[k], hash: ia[p[k].hash] };
          }
        }
      }
      for (const [w, d] of Object.entries(ia)) {
        (imageAliasGlobal[w] ??= []).includes(d) || imageAliasGlobal[w].push(d);
      }
    }
    if (Object.keys(c).length) {
      carried[design.id] = c;
      Object.assign(design, c);
    }
    if (Object.keys(u).length) uncovered[design.id] = u;

    const built = kidsOf(kiwi, includeInternal).map((k) => toView(k, includeInternal)).filter(Boolean);
    if (built.length) design.children = built;
    return design;
  };

  const rootNode = doc.nodes.find((n) => n.type === "DOCUMENT");
  const documentNode = rootNode ? toView(rootNode, false) : { id: "0:0", type: "DOCUMENT", name: "Document", children: [] };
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
  (function mark(n) {
    viewIds.add(n.id);
    (n.children ?? []).forEach(mark);
  })(documentNode);
  const internalSet = new Set(internalNodes.map(nodeId));
  const orphanNodes = doc.nodes.filter((n) => !viewIds.has(nodeId(n)) && !internalSet.has(nodeId(n)));

  const depRoots = internalNodes.filter((n) => {
    if (n.type === "CANVAS") return false;
    const pg = n.parentIndex?.guid ? `${n.parentIndex.guid.sessionID}:${n.parentIndex.guid.localID}` : null;
    const parent = pg ? doc.nodeMap.get(pg) : null;
    return !parent || parent.type === "CANVAS" || parent.type === "DOCUMENT";
  });
  if (depRoots.length) {
    const depViews = depRoots.map((n) => toView(n, true)).filter(Boolean);
    if (depViews.length && !(documentNode.children ?? []).some((c) => c.id === "0:dependencies")) {
      (documentNode.children ??= []).push({
        id: "0:dependencies",
        type: "CANVAS",
        name: "Internal Only Canvas",
        internalOnly: true,
        children: depViews,
      });
    }
  }

  const safeName = (k) => String(k).replace(/[^A-Za-z0-9._-]+/g, "_");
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
  const blobs = (doc.message.blobs ?? []).map((b) => {
    const bytes = coerceBlobBytes(b);
    if (!bytes) throw new Error("fig2design: malformed blob entry in message.blobs");
    return Buffer.from(bytes).toString("base64");
  });
  const schemaChunk = doc.rawChunks?.[0]?.length ? Buffer.from(doc.rawChunks[0]).toString("base64") : undefined;
  const envelope = {};
  for (const [k, v] of Object.entries(doc.message ?? {})) {
    if (k !== "nodeChanges" && k !== "blobs" && v !== undefined) envelope[k] = v;
  }
  const designDoc = {
    name: documentNode.name ?? "fig-restore",
    document: documentNode,
    images,
    _fig: {
      uncovered,
      blobs,
      schemaChunk,
      envelope,
      internalNodes,
      orphanNodes,
      meta: doc.meta,
      ...(doc.metaError ? { metaError: doc.metaError } : {}),
      thumbnail: doc.thumbnail,
    },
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
