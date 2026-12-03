import { readFileSync, mkdirSync, openSync, writeSync, closeSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { inflateRawSync } from "node:zlib";
import { resolveVectorNodePaths } from "openfig-core";
import { decodeBinarySchema } from "kiwi-schema";
import { PROJ_CODEC, PAINT_MEMBERS, IMAGE_REF_MEMBERS } from "./member-rules.mjs";
import { IDENT, guidStr, mul, bboxOf, makeDecode, hex } from "./document-library.mjs";


export function resolveDesign(design) {
  const documentNode = design.document && design.document.type === "DOCUMENT" ? design.document : design;
  const FIG = design._fig ?? {};
  const UNCOV = FIG.uncovered ?? {};

  const fieldOfEnum = (() => {
    let byNorm = null;
    const norm = (x) => x.replace(/_/g, "").toLowerCase();
    return (value) => {
      if (!byNorm) {
        byNorm = new Map();
        if (FIG.schemaChunk) {
          const node = decodeBinarySchema(inflateRawSync(Buffer.from(FIG.schemaChunk, "base64"))).definitions.find((d) => d.name === "NodeChange");
          for (const f of node?.fields ?? []) byNorm.set(norm(f.name), f.name);
        }
      }
      return byNorm.get(norm(value));
    };
  })();

  const blobBytes = (FIG.blobs ?? []).map((s) => new Uint8Array(Buffer.from(s, "base64")));
  const pseudoDoc = { nodes: [], message: { blobs: blobBytes.map((bytes) => ({ bytes })) } };
  const geoCache = new WeakMap();
  const resolvedGeo = (n) => {
    if (!geoCache.has(n)) {
      const has = Array.isArray(n.fillGeometry) || Array.isArray(n.strokeGeometry);
      if (!has) geoCache.set(n, { fill: [], stroke: [] });
      else {
        const r = resolveVectorNodePaths(pseudoDoc, n);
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

  const LENGTHS = Object.entries(JSON.parse(readFileSync(new URL("./rescale.json", import.meta.url), "utf8")).lengths)
    .map(([path, when]) => ({ path, steps: path.split("."), when: when === true ? null : when }));
  const at = (o, steps, out = []) => {
    if (!o || typeof o !== "object") return out;
    const [head, ...rest] = steps, many = head.endsWith("[]"), key = many ? head.slice(0, -2) : head;
    const v = o[key];
    if (many && Array.isArray(v)) v.forEach((e, i) => (rest.length ? at(e, rest, out) : typeof e === "number" && out.push([v, i])));
    else if (!many) rest.length ? at(v, rest, out) : typeof v === "number" && out.push([o, key]);
    return out;
  };
  const holds = (container, when) => !when || Object.entries(when).every(([q, v]) => container[q.split(".").pop()] === v);
  const rescaleOf = (inst, sym, parentScale = 1) => {
    const recorded = inst.symbolData?.uniformScaleFactor;
    if (typeof recorded === "number" && recorded > 0) return parentScale * recorded;
    const sw = inst.strokeWeight && sym.strokeWeight ? Math.round((inst.strokeWeight / sym.strokeWeight) * 1e6) / 1e6 : 1;
    if (sw === 1) return 1;
    const votes = new Map();
    for (const l of LENGTHS) {
      if (l.path.startsWith("size.") || l.path.startsWith("transform.") || l.path.startsWith("derived")) continue;
      const mine = at(inst, l.steps), theirs = at(sym, l.steps);
      mine.forEach(([c, k], i) => {
        const t = theirs[i];
        if (!t || !holds(c, l.when) || !t[0][t[1]] || !c[k]) return;
        const r = Math.round((c[k] / t[0][t[1]]) * 1e6) / 1e6;
        votes.set(r, (votes.get(r) ?? 0) + 1);
      });
    }
    return (votes.get(sw) ?? 0) > (votes.get(1) ?? 0) ? sw : 1;
  };
  const rescaled = (n, k) => {
    const out = structuredClone({ ...n, children: undefined });
    for (const l of LENGTHS) for (const [c, key] of at(out, l.steps)) if (holds(c, l.when)) c[key] *= k;
    if (n.children) out.children = n.children; else delete out.children;
    return out;
  };

  const BOOKKEEP = new Set(["_spell", "phase", "internalOnly", "mirrorOverride"]);
  const wireOf = (id) => {
    const n = designById.get(id);
    if (!n) return undefined;
    const out = { ...n };
    for (const [k, v] of Object.entries(UNCOV[id] ?? {}))
      if (!BOOKKEEP.has(k)) out[k] = v;
    return out;
  };

  const unresolved = [];
  const designById = new Map(), parentOf = new Map();
  (function w(n, p) {
    if (n?.id) designById.set(n.id, n);
    if (p) parentOf.set(n, p);
    (n?.children ?? []).forEach((c) => w(c, n));
  })(documentNode, null);

  const instById = new Map(), okeyToId = new Map();
  for (const n of designById.values()) {
    if (n.type === "INSTANCE") instById.set(n.id.split(";").pop(), n);
    if (n.overrideKey) okeyToId.set(guidStr(n.overrideKey), n.id);
  }
  const idOfGuid = (g) => {
    const s = guidStr(g);
    return okeyToId.get(s) ?? (designById.has(s) ? s : null);
  };
  const internalById = new Map();
  for (const kn of FIG.internalNodes ?? []) internalById.set(guidStr(kn.guid), kn);
  const orphanById = new Map();
  for (const kn of FIG.orphanNodes ?? []) orphanById.set(guidStr(kn.guid), kn);

  const internalByWireId = new Map();
  for (const kn of [...(FIG.internalNodes ?? []), ...(FIG.orphanNodes ?? [])]) {
    const id = guidStr(kn.guid);
    const n = { ...kn, id, internalOnly: true };
    delete n.guid; delete n.parentIndex;
    internalByWireId.set(id, n);
    designById.set(id, n);
    if (n.overrideKey) okeyToId.set(guidStr(n.overrideKey), id);
    if (n.type === "INSTANCE") instById.set(id.split(";").pop(), n);
  }
  for (const kn of [...(FIG.internalNodes ?? []), ...(FIG.orphanNodes ?? [])]) {
    const kid = internalByWireId.get(guidStr(kn.guid));
    const par = internalByWireId.get(guidStr(kn.parentIndex?.guid));
    if (par && kid && par !== kid) (par.children ??= []).push(kid);
  }
  const whereGuids = (gs) => internalById.has(gs) ? "inside internalOnly subtree"
    : orphanById.has(gs) ? "inside orphanNodes" : "not in the file";

  const SKIP_ABS = new Set(["DOCUMENT", "CANVAS"]);
  const placeAll = function absWalk(n, parentAbs) {
    if (!SKIP_ABS.has(n.type)) {
      const abs = mul(parentAbs, n.transform ?? IDENT);
      n.absoluteTransform = abs;
      const bb = bboxOf(abs, n.size);
      if (bb) n.absoluteBoundingBox = bb;
      for (const c of n.children ?? []) absWalk(c, abs);
    } else {
      for (const c of n.children ?? []) absWalk(c, parentAbs);
    }
  };
  placeAll(documentNode, IDENT);

  for (const n of designById.values())
    if (n.type === "INSTANCE" && n.symbolData?.symbolID)
      n.componentId = guidStr(n.symbolData.symbolID);

  const prefix = (inst) => {
    const segs = inst.id.split(";");
    segs[segs.length - 1] = `I${segs[segs.length - 1]}`;
    return segs.join(";");
  };
  const deepStore = new Map();
  const derivedOf = new Map();
  const builtSym = new WeakMap();
  const RAW = Symbol("raw");
  const applyPatch = (out, patch, id) => {
    if (!patch) return;
    const wn = wireOf(id);
    for (const [k, v] of Object.entries(patch)) {
      if (k === "guidPath" || k === "guidPathTag") continue;
      if (k === "overriddenSymbolID") { out.componentId = guidStr(v); continue; }
      const codec = PROJ_CODEC[k];
      if (!codec) { out[k] = v; continue; }
      let r;
      try { r = DECODE[codec](v, wn, k); } catch { r = RAW; }
      if (r === RAW) { out[k] = v; unresolved.push({ id: out.id, member: k, reason: "codec failed on override value" }); continue; }
      out[k] = r && typeof r === "object" && ("design" in r || "unc" in r) ? r.design : r;
    }
  };
  const NAME_RULES = JSON.parse(readFileSync(new URL("./name.json", import.meta.url), "utf8")).rules;
  let anyParent = null;
  const componentNameOf = (id) => {
    const c = id ? designById.get(id) : null;
    if (!c) return undefined;
    if (!anyParent) { anyParent = new Map(); for (const n of designById.values()) for (const k of n.children ?? []) anyParent.set(k, n); }
    const set = anyParent.get(c);
    const kind = set?.type === "COMPONENT_SET" ? "COMPONENT_SET" : set?.isStateGroup ? "isStateGroup" : "any";
    const rule = NAME_RULES.find((r) => r.componentParent === kind) ?? NAME_RULES.find((r) => r.componentParent === "any");
    return rule?.name === "set" ? set.name : c.name;
  };
  const materializedIds = new Set();
  const mirroredNodes = new WeakSet();
  const declaredOverrides = new Map();
  const unmarked = (addr) => addr.split(";").map((s) => (s.startsWith("I") ? s.slice(1) : s)).join(";");
  const swappedTo = new Map();
  const materialize = (inst, parentAbs, inherited = null, parentScale = 1) => {
    materializedIds.add(inst.id);
    const wireId = inst.id.split(";").pop();
    const kn = instById.get(wireId);
    const wasComp = inst.componentId;
    if (inherited?.overriddenSymbolID) inst.componentId = guidStr(inherited.overriddenSymbolID);
    if (inst.children?.length && builtSym.get(inst) === inst.componentId) return;
    const sym = inst.componentId ? designById.get(inst.componentId) : null;
    if (sym && inherited?.overriddenSymbolID && wasComp !== inst.componentId) {
      const was = designById.get(wasComp);
      const source = (c, k) => (k === "name" ? componentNameOf(c.id) : c[k]);
      const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
      for (const k of new Set([...Object.keys(inst), ...Object.keys(sym)])) {
        if (k === "id" || k === "children" || k === "componentId" || k === "type") continue;
        if (k in inst && !(was && same(inst[k], source(was, k)))) continue;
        const v = source(sym, k);
        if (v === undefined) delete inst[k]; else inst[k] = v;
      }
    }
    if (!sym) {
      if (inst.componentId) {
        inst.componentExternal = true;
        unresolved.push({ id: inst.id, member: "componentId", guid: inst.componentId,
          reason: `symbol ${whereGuids(inst.componentId)}` });
      }
      return;
    }
    const addrOf = (guids) => {
      const ids = [];
      for (const g of guids) {
        const sid = idOfGuid(g);
        if (!sid) return { fail: guidStr(g) };
        ids.push(sid);
      }
      return { addr: ids.map((x, i) => (i === ids.length - 1 ? x : `I${x}`)).join(";") };
    };
    const p = prefix(inst);
    const ovByAddr = new Map();
    for (const ov of kn?.symbolData?.symbolOverrides ?? []) {
      const r = addrOf(ov.guidPath?.guids ?? []);
      if (r.fail) {
        const reason = `override target ${whereGuids(r.fail)}`;
        unresolved.push({ id: inst.id, member: "mirrorOverride", reason, guid: r.fail });
        continue;
      }
      const addr = r.addr === sym.id ? inst.id : `${p};${r.addr}`;
      if (ov.overriddenSymbolID) swappedTo.set(unmarked(addr), guidStr(ov.overriddenSymbolID));
      const prev = ovByAddr.get(addr);
      ovByAddr.set(addr, prev ? { ...prev, ...ov } : ov);
      if (!declaredOverrides.has(addr))
        declaredOverrides.set(addr, { id: inst.id, guids: (ov.guidPath?.guids ?? []).map(guidStr),
          inert: !!inherited?.overriddenSymbolID });
    }
    for (const [a, ov] of ovByAddr) if (a !== inst.id && !deepStore.has(a)) deepStore.set(a, ov);
    const setAbs = (out, abs) => {
      out.absoluteTransform = abs;
      const bb = bboxOf(abs, out.size);
      if (bb) out.absoluteBoundingBox = bb; else delete out.absoluteBoundingBox;
      return abs;
    };
    applyPatch(inst, inherited, wireId);
    const k = rescaleOf(inst, sym, parentScale);
    const assigned = new Map((inst.componentPropAssignments ?? []).map((a) => [guidStr(a.defID), a.value]));
    if (assigned.size)
      (function walk(s) {
        for (const c of s.children ?? []) {
          const patch = {};
          const refs = [
            ...(c.componentPropRefs ?? []).filter((r) => !r.isDeleted).map((r) => [r.defID, r.componentPropNodeField]),
            ...(c.parameterConsumptionMap?.entries ?? [])
              .filter((e) => e.variableData?.dataType === "PROP_REF" && e.variableData.value?.propRefValue?.defId)
              .map((e) => [e.variableData.value.propRefValue.defId, e.variableField]),
          ];
          for (const [defID, field] of refs) {
            const v = assigned.get(guidStr(defID));
            const key = v && fieldOfEnum(field);
            const value = v && Object.values(v).find((x) => x !== undefined);
            if (key && value !== undefined) patch[key] = value;
          }
          if (Object.keys(patch).length) {
            const addr = `${p};${c.id}`;
            const had = ovByAddr.get(addr);
            ovByAddr.set(addr, had ? { ...patch, ...had } : patch);
          }
          if (c.type !== "INSTANCE") walk(c);
        }
      })(sym);
    const ip = ovByAddr.get(inst.id) ?? inherited;
    const pAbsI = parentAbs ?? parentOf.get(inst)?.absoluteTransform;
    const instAbs = setAbs(inst, ip && ("transform" in ip || "size" in ip) || !inst.absoluteTransform
      ? mul(pAbsI ?? IDENT, inst.transform ?? IDENT) : inst.absoluteTransform);
    const mirror = (s, pAbs) => {
      const out = { ...(k === 1 ? s : rescaled(s, k)), id: `${p};${s.id}` };
      materializedIds.add(out.id);
      mirroredNodes.add(out);
      const def = ovByAddr.get(out.id), outer = deepStore.get(out.id);
      const patch = def && outer && def !== outer ? { ...def, ...outer } : (outer ?? def ?? null);
      const srcComp = out.componentId;
      if (out.type === "INSTANCE" && (!out.children?.length || mirroredNodes.has(s))) {
        delete out.children;
        delete out.absoluteTransform;
        materialize(out, pAbs, patch, k);
        if (!out.absoluteTransform) setAbs(out, mul(pAbs, out.transform ?? IDENT));
        return out;
      }
      applyPatch(out, patch, s.id.split(";").pop());
      if (out.type === "INSTANCE") builtSym.set(out, srcComp);
      const abs = setAbs(out, mul(pAbs, out.transform ?? IDENT));
      const kids = (s.children ?? []).map((c) => mirror(c, abs));
      if (kids.length) out.children = kids; else delete out.children;
      return out;
    };
    const kids = (sym.children ?? []).map((c) => mirror(c, instAbs));
    if (kids.length) inst.children = kids; else delete inst.children;
    builtSym.set(inst, inst.componentId);
    mirroredNodes.add(inst);
    (function w(n) {
      const patch = deepStore.get(n.id);
      if (patch && patch !== ovByAddr.get(n.id)) applyPatch(n, patch, n.id.split(";").pop());
      (n.children ?? []).forEach(w);
    })({ children: inst.children ?? [] });
    const derived = inst.derivedSymbolData ?? kn?.derivedSymbolData ?? [];
    if (derived.length) {
      const here = new Map([[inst.id, inst]]);
      (function index(n) { for (const c of n.children ?? []) { here.set(c.id, c); index(c); } })(inst);
      for (const { guidPath, ...dd } of derived) {
        const r = addrOf(guidPath?.guids ?? []);
        const n = r.fail ? null : here.get(r.addr === sym.id ? inst.id : `${p};${r.addr}`);
        if (n) derivedOf.set(n, { ...derivedOf.get(n), ...dd });
      }
    }
  };
  (function w(n, pAbs) {
    if (n?.type === "INSTANCE" && !mirroredNodes.has(n)) materialize(n, pAbs);
    const abs = n?.absoluteTransform ?? pAbs;
    (n?.children ?? []).forEach((c) => w(c, abs));
  })(documentNode, IDENT);
  for (const [n, d] of derivedOf) applyPatch(n, d, n.id.split(";").pop());

  placeAll(documentNode, IDENT);

  const styleByKey = new Map();
  for (const n of designById.values()) if (n.styleType && n.key) styleByKey.set(n.key, n);
  const styleOf = (ref) => {
    const st = ref?.guid ? designById.get(guidStr(ref.guid)) : ref?.assetRef ? styleByKey.get(ref.assetRef.key) : null;
    return st?.styleType ? st : null;
  };
  const TEXT_STYLE = JSON.parse(readFileSync(new URL("./style.json", import.meta.url), "utf8")).copy;
  (function linkStyles(n) {
    const fill = styleOf(n.styleIdForFill), stroke = styleOf(n.styleIdForStrokeFill);
    const effect = styleOf(n.styleIdForEffect), text = styleOf(n.styleIdForText);
    if (fill?.fillPaints) n.fillPaints = DECODE.paints(fill.fillPaints);
    if (stroke?.fillPaints) n.strokePaints = DECODE.paints(stroke.fillPaints);
    if (effect?.effects) n.effects = effect.effects;
    if (text) for (const k of TEXT_STYLE) if (text[k] !== undefined) n[k] = text[k];
    (n.children ?? []).forEach(linkStyles);
  })(documentNode);

  const underSwap = (addr) => {
    const segs = unmarked(addr).split(";");
    for (let i = 1; i < segs.length; i++) if (swappedTo.has(segs.slice(0, i).join(";"))) return true;
    return false;
  };
  const superseded = [];
  for (const [addr, d] of declaredOverrides)
    if (!materializedIds.has(addr)) {
      const inert = d.inert || underSwap(addr);
      (inert ? superseded : unresolved).push({ id: d.id, member: "mirrorOverride",
        reason: inert ? "override target outside the swapped symbol" : "override target not materialized",
        guid: d.guids[d.guids.length - 1], guidPath: d.guids });
    }

  const imgHashes = new Set(Object.keys(design.images ?? {}));
  const normHash = (h) =>
    typeof h === "string" ? h
    : h instanceof Uint8Array ? hex(h)
    : h?.$b64 ? Buffer.from(h.$b64, "base64").toString("hex")
    : undefined;
  const imgSeen = new Set();
  for (const n of designById.values())
    for (const role of PAINT_MEMBERS)
      for (const p of n?.[role] ?? [])
        for (const k of IMAGE_REF_MEMBERS) {
          const h = normHash(p?.[k]?.hash);
          if (!h || imgHashes.has(h)) continue;
          const key = `${n.id}|${h}`;
          if (imgSeen.has(key)) continue;
          imgSeen.add(key);
          unresolved.push({ id: n.id, member: `${role}.${k}`, guid: h, reason: "image bytes not in the file" });
        }

  const resolved = {
    name: design.name ?? "fig-restore",
    schemaVersion: 0,
    editorType: "figma",
    document: documentNode,
    images: design.images ?? {},
    _fig: FIG,
  };
  if (unresolved.length || superseded.length) resolved._resolve = { unresolved, ...(superseded.length ? { superseded } : {}) };

  (function shed(n) {
    if (n.type === "INSTANCE") { delete n.derivedSymbolData; if (n.symbolData) { const { symbolOverrides, ...rest } = n.symbolData; n.symbolData = rest; } }
    (n.children ?? []).forEach(shed);
  })(documentNode);
  return resolved;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const argv = process.argv.slice(2);
  const positional = argv.filter((a) => !a.startsWith("--"));
  const [inPath, outPath] = positional;
  if (!inPath || !outPath) {
    console.error("usage: node resolve.mjs <in.design.json> <out.resolved.json>");
    process.exit(2);
  }
  const resolved = resolveDesign(JSON.parse(readFileSync(inPath, "utf8")));
  mkdirSync(dirname(resolve(outPath)), { recursive: true });
  writeJson(outPath, resolved);
  const nodeCount = (function c(n) { return 1 + (n.children ?? []).reduce((a, x) => a + c(x), 0); })(resolved.document);
  console.log(`[resolve] ${outPath} · nodes ${nodeCount} · unresolved ${resolved._resolve?.unresolved?.length ?? 0}`);
}

function writeJson(path, value) {
  const fd = openSync(path, "w");
  let buf = "";
  const put = (x) => { buf += x; if (buf.length > 1 << 20) { writeSync(fd, buf); buf = ""; } };
  (function w(v) {
    if (Array.isArray(v)) { put("["); v.forEach((x, i) => { if (i) put(","); w(x === undefined || typeof x === "function" ? null : x); }); put("]"); return; }
    if (v && typeof v === "object" && typeof v.toJSON !== "function") {
      put("{"); let first = true;
      for (const [k, x] of Object.entries(v)) { if (x === undefined || typeof x === "function") continue; put((first ? "" : ",") + JSON.stringify(k) + ":"); first = false; w(x); }
      put("}"); return;
    }
    put(JSON.stringify(v) ?? "null");
  })(value);
  writeSync(fd, buf); closeSync(fd);
}
