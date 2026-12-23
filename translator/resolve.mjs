import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { decodeSchemaChunk } from "./fig-codec.mjs";
import { PROJ_CODEC, PAINT_MEMBERS, IMAGE_REF_MEMBERS } from "./member-rules.mjs";
import {
  IDENT,
  guidStr,
  mul,
  bboxOf,
  buildFieldOfEnum,
  makeDecode,
  makeResolvedGeo,
  normHash,
  canonicalizeNode,
  decComponentPropDefs,
  decMiterAngle,
  propValueFromKiwi,
} from "./document-library.mjs";
import NAME_RULES_JSON from "./name.json" with { type: "json" };
import RESCALE_JSON from "./rescale.json" with { type: "json" };
import STYLE_JSON from "./style.json" with { type: "json" };

export function resolveDesign(designInput) {
  const design = structuredClone(designInput);
  const documentNode = design.document && design.document.type === "DOCUMENT" ? design.document : design;
  const FIG = design._fig ?? {};
  const UNCOV = FIG.uncovered ?? {};

  const fieldOfEnum = buildFieldOfEnum(() =>
    FIG.schemaChunk ? decodeSchemaChunk(Buffer.from(FIG.schemaChunk, "base64")) : null,
  );

  const blobBytes = (FIG.blobs ?? []).map((s) => new Uint8Array(Buffer.from(s, "base64")));
  const pseudoDoc = { nodes: [], message: { blobs: blobBytes.map((bytes) => ({ bytes })) } };
  const DECODE = makeDecode(makeResolvedGeo(pseudoDoc), pseudoDoc);

  const defKeyById = new Map();
  const defMetaById = new Map();
  const indexDefs = (n) => {
    if (Array.isArray(n?.componentPropDefs)) {
      const defs = decComponentPropDefs(n.componentPropDefs);
      if (defs) {
        for (const def of n.componentPropDefs) {
          if (!def || def.isDeleted || !def.id || !def.name) continue;
          const id = guidStr(def.id);
          const type = def.type === "BOOL" ? "BOOLEAN" : def.type;
          const key = type === "VARIANT" ? def.name : `${def.name}#${id}`;
          defKeyById.set(id, key);
          defMetaById.set(id, { key, type });
        }
      }
    }
    for (const c of n?.children ?? []) indexDefs(c);
  };
  indexDefs(documentNode);
  for (const kn of [...(FIG.internalNodes ?? []), ...(FIG.orphanNodes ?? [])]) indexDefs(kn);

  const canonCtx = { defKeyById, defMetaById, fieldOfEnum };
  (function walkCanon(n) {
    if (!n || typeof n !== "object") return;
    canonicalizeNode(n, null, canonCtx);
    for (const c of n.children ?? []) walkCanon(c);
  })(documentNode);

  const LENGTHS = Object.entries(RESCALE_JSON.lengths)
    .map(([path, when]) => ({ path, steps: path.split("."), when: when === true ? null : when }));
  const at = (o, steps, out = []) => {
    if (!o || typeof o !== "object") return out;
    const [head, ...rest] = steps;
    const many = head.endsWith("[]");
    const key = many ? head.slice(0, -2) : head;
    const v = o[key];
    if (many && Array.isArray(v)) v.forEach((e, i) => (rest.length ? at(e, rest, out) : typeof e === "number" && out.push([v, i])));
    else if (!many) rest.length ? at(v, rest, out) : typeof v === "number" && out.push([o, key]);
    return out;
  };
  const holds = (container, when) => !when || Object.entries(when).every(([q, v]) => container[q.split(".").pop()] === v);
  const rescaleOf = (inst, parentScale = 1) => {
    const recorded = inst.symbolData?.uniformScaleFactor ?? inst.uniformScaleFactor;
    return typeof recorded === "number" && recorded > 0 ? parentScale * recorded : parentScale;
  };
  const rescaled = (n, k) => {
    const out = structuredClone({ ...n, children: undefined });
    const scaledFields = [];
    for (const l of LENGTHS) {
      let touched = false;
      for (const [c, key] of at(out, l.steps)) {
        if (holds(c, l.when)) {
          c[key] *= k;
          touched = true;
        }
      }
      if (touched) scaledFields.push(l.path);
    }
    if (n.children) out.children = n.children;
    else delete out.children;
    return { out, scaledFields };
  };

  const BOOKKEEP = new Set(["_spell", "phase", "internalOnly", "mirrorOverride", "_codecErrors", "_carryErrors"]);
  const wireOf = (id) => {
    const n = designById.get(id);
    if (!n) return undefined;
    const out = { ...n };
    for (const [k, v] of Object.entries(UNCOV[id] ?? {})) {
      if (!BOOKKEEP.has(k)) out[k] = v;
    }
    return out;
  };

  const unresolved = [];
  const designById = new Map();
  const parentOf = new Map();
  (function w(n, p) {
    if (n?.id) designById.set(n.id, n);
    if (p) parentOf.set(n, p);
    (n?.children ?? []).forEach((c) => w(c, n));
  })(documentNode, null);

  // A compact plugin snapshot may be accompanied by the slot content trees from
  // its matching local copy. They supply symbols/override keys, not extra pages.
  const slotContents = new Map(Object.entries(design.slotContents ?? {}));
  const indexSlotContent = (node) => {
    if (node.id && !designById.has(node.id)) designById.set(node.id, node);
    for (const child of node.children ?? []) indexSlotContent(child);
  };
  for (const slot of slotContents.values()) indexSlotContent(slot);

  const instById = new Map();
  const okeyToId = new Map();
  for (const n of designById.values()) {
    if (n.type === "INSTANCE") instById.set(n.id.split(";").pop(), n);
    if (n.overrideKey) okeyToId.set(guidStr(n.overrideKey), n.id);
  }
  const idOfGuid = (g) => {
    const s = guidStr(g);
    return okeyToId.get(s) ?? (designById.has(s) ? s : null);
  };
  const internalById = new Map();
  for (const kn of FIG.internalNodes ?? []) {
    if (kn?.guid) internalById.set(guidStr(kn.guid), kn);
  }
  const orphanById = new Map();
  for (const kn of FIG.orphanNodes ?? []) {
    if (kn?.guid) orphanById.set(guidStr(kn.guid), kn);
  }

  const internalByWireId = new Map();
  const allExtraNodes = [...(FIG.internalNodes ?? []), ...(FIG.orphanNodes ?? [])];
  for (const kn of allExtraNodes) {
    if (!kn?.guid) continue;
    const id = guidStr(kn.guid);
    const n = { ...kn, id, internalOnly: kn.internalOnly === true };
    delete n.guid;
    delete n.parentIndex;
    canonicalizeNode(n, null, canonCtx);
    internalByWireId.set(id, n);
    if (!designById.has(id)) designById.set(id, n);
    if (n.overrideKey) okeyToId.set(guidStr(n.overrideKey), id);
    if (n.type === "INSTANCE" && !instById.has(id.split(";").pop())) instById.set(id.split(";").pop(), n);
  }
  for (const kn of allExtraNodes) {
    if (!kn?.guid || !kn.parentIndex?.guid) continue;
    const kid = internalByWireId.get(guidStr(kn.guid));
    const par = internalByWireId.get(guidStr(kn.parentIndex.guid));
    if (par && kid && par !== kid) (par.children ??= []).push(kid);
  }
  const whereGuids = (gs) => (internalById.has(gs) ? "inside internalOnly subtree"
    : orphanById.has(gs) ? "inside orphanNodes" : "not in the file");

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

  for (const n of designById.values()) {
    if (n.type === "INSTANCE" && n.symbolData?.symbolID && !n.componentId) {
      n.componentId = guidStr(n.symbolData.symbolID);
    }
  }

  const prefix = (inst) => {
    const segs = inst.id.split(";");
    segs[segs.length - 1] = `I${segs[segs.length - 1]}`;
    return segs.join(";");
  };
  const deepStore = new Map();
  const deepStoreMeta = new Map();
  const deepPropStore = new Map();
  const derivedOf = new Map();
  const derivedSourceInst = new Map();
  const builtSym = new WeakMap();
  const RAW = Symbol("raw");

  const ovProv = new Map();
  const propProv = new Map();
  const derivedProv = new Map();
  const swapProv = new Map();
  const swapByUnmarked = new Map();
  const scaleProv = new Map();
  const styleProv = new Map();
  const structuralDiffsProv = new Map();

  const recordOvProv = (addr, instanceId, guidPath, applied, overriddenFields = null) => {
    const keys = Object.keys(applied);
    if (!keys.length && !(Array.isArray(overriddenFields) && overriddenFields.length)) return;
    let entry = ovProv.get(addr);
    if (!entry) {
      entry = { fields: new Set(), values: {}, sources: [] };
      ovProv.set(addr, entry);
    }
    for (const k of keys) {
      entry.fields.add(k);
      entry.values[k] = applied[k];
    }
    if (Array.isArray(overriddenFields)) {
      for (const f of overriddenFields) entry.fields.add(f);
    }
    const existingSrc = entry.sources.find(
      (s) => s.instanceId === instanceId && JSON.stringify(s.guidPath) === JSON.stringify(guidPath),
    );
    if (existingSrc) {
      const fSet = new Set([...existingSrc.fields, ...keys]);
      existingSrc.fields = [...fSet];
      if (Array.isArray(overriddenFields) && overriddenFields.length) {
        existingSrc.overriddenFields = [...new Set([...(existingSrc.overriddenFields ?? []), ...overriddenFields])];
      }
    } else {
      entry.sources.push({
        instanceId,
        guidPath,
        fields: keys,
        ...(Array.isArray(overriddenFields) && overriddenFields.length ? { overriddenFields: [...overriddenFields] } : {}),
      });
    }
  };

  const recordPropProv = (addr, rec) => {
    let entry = propProv.get(addr);
    if (!entry) {
      entry = { fields: new Set(), assignments: [] };
      propProv.set(addr, entry);
    }
    entry.fields.add(rec.targetField);
    const dup = entry.assignments.some(
      (a) => a.instanceId === rec.instanceId && a.defId === rec.defId && a.targetField === rec.targetField && a.bubbled === rec.bubbled,
    );
    if (!dup) entry.assignments.push(rec);
  };

  const decodePatchEntries = (patch, wireId, targetId = null, recordErrors = true) => {
    const applied = {};
    if (!patch || typeof patch !== "object") return { applied, keys: [] };
    const wn = wireId ? wireOf(wireId) : undefined;
    for (const [k, v] of Object.entries(patch)) {
      if (k === "guidPath" || k === "guidPathTag") continue;
      if (k === "overriddenSymbolID") {
        applied.componentId = typeof v === "string" ? v : guidStr(v);
        continue;
      }
      if (k === "miterLimit") {
        const ang = decMiterAngle(v);
        if (ang !== undefined) applied.strokeMiterAngle = ang;
        else if (recordErrors && targetId) unresolved.push({ id: targetId, member: k, reason: "invalid miterLimit override value" });
        continue;
      }
      const codec = PROJ_CODEC[k];
      if (!codec) {
        applied[k] = v;
        continue;
      }
      let r;
      try {
        r = DECODE[codec](v, wn, k);
      } catch {
        r = RAW;
      }
      if (r === RAW) {
        applied[k] = v;
        if (recordErrors && targetId) unresolved.push({ id: targetId, member: k, reason: "codec failed on override value" });
        continue;
      }
      applied[k] = r && typeof r === "object" && ("design" in r || "unc" in r) ? r.design : r;
    }
    return { applied, keys: Object.keys(applied) };
  };

  const applyPatch = (out, patch, id) => {
    if (!patch) return { applied: {}, keys: [] };
    const { applied, keys } = decodePatchEntries(patch, id, out.id, true);
    for (const [k, v] of Object.entries(applied)) out[k] = v;
    canonicalizeNode(out, null, canonCtx);
    return { applied, keys };
  };

  const parseGuidStr = (s) => {
    if (s && typeof s === "object" && s.sessionID !== undefined) return s;
    const parts = String(s ?? "").replace(/^I/, "").split(":").map(Number);
    if (parts.length === 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1])) {
      return { sessionID: parts[0], localID: parts[1] };
    }
    return null;
  };

  const PLUGIN_REF_TO_WIRE = {
    characters: "textData",
    visible: "visible",
    mainComponent: "overriddenSymbolID",
    inheritFillStyleID: "styleIdForFill",
    slotContentId: "slotContentId",
  };

  const NAME_RULES = NAME_RULES_JSON.rules;
  let anyParent = null;
  const componentNameOf = (id) => {
    const c = id ? designById.get(id) : null;
    if (!c) return undefined;
    if (!anyParent) {
      anyParent = new Map();
      for (const n of designById.values()) for (const k of n.children ?? []) anyParent.set(k, n);
    }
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
  const normField = (f) => (f === "stokeTopWeight" ? "strokeTopWeight" : f);
  // Expanded Plugin API children are the observed instance, including added and
  // removed slot layers. Keep them verbatim while retaining evidence used by
  // Unity's inherited-field policy for mapped prefab members.
  const recordExpanded = (inst) => {
    const actual = new Map();
    const index = (node, ownProps) => {
      actual.set(unmarked(node.id), node);
      materializedIds.add(node.id);
      if (ownProps) {
        for (const [field, key] of Object.entries(node.componentPropertyReferences ?? {})) {
          const property = inst.componentProperties?.[key];
          if (!property || property.value === undefined) continue;
          const targetField = field === "mainComponent" ? "componentId" : PLUGIN_REF_TO_WIRE[field] ?? field;
          recordPropProv(node.id, {
            instanceId: inst.id, defId: key.split("#").at(-1), defKey: key, propType: property.type,
            nodeField: field, targetField, value: property.value, bubbled: false,
          });
        }
      }
      for (const child of node.children ?? []) index(child, ownProps && node.type !== "INSTANCE");
    };
    actual.set(unmarked(inst.id), inst);
    for (const child of inst.children ?? []) index(child, true);
    const base = unmarked(inst.id);
    const byPath = guids => actual.get([base, ...guids.map(guidStr)].join(";"));
    for (const override of inst.overrides ?? []) {
      const node = override.id && actual.get(unmarked(override.id));
      if (node && Array.isArray(override.overriddenFields) && override.overriddenFields.length)
        recordOvProv(node.id, inst.id, [], {}, override.overriddenFields.map(normField));
    }
    for (const patch of inst.symbolData?.symbolOverrides ?? []) {
      const guids = patch.guidPath?.guids ?? [];
      const node = byPath(guids);
      if (!node) continue;
      const { applied } = decodePatchEntries(patch, node.id.split(";").pop(), null, false);
      recordOvProv(node.id, inst.id, guids.map(guidStr), applied);
      if (patch.overriddenSymbolID && node.componentId) {
        const master = guids.length ? designById.get(idOfGuid(guids.at(-1))) : null;
        swapProv.set(node.id, { wasComp: master?.componentId ?? null, toComp: node.componentId, byInstanceId: inst.id, via: "symbolOverride" });
      }
    }
    for (const { guidPath, ...fields } of inst.derivedSymbolData ?? []) {
      const node = byPath(guidPath?.guids ?? []);
      if (!node) continue;
      const { applied, keys } = decodePatchEntries(fields, node.id.split(";").pop(), null, false);
      if (keys.length) derivedProv.set(node.id, { fields: keys, values: applied, instanceId: inst.id });
    }
  };
  const materialize = (inst, parentAbs, inherited = null, parentScale = 1, inheritedMeta = null, scaleSourceInstId = null) => {
    materializedIds.add(inst.id);
    if (inst._childrenExpanded === true) {
      recordExpanded(inst);
      return;
    }
    const wireId = inst.id.split(";").pop();
    const kn = instById.get(wireId);
    const wasComp = inst.componentId ?? null;
    if (inherited?.overriddenSymbolID) {
      const nextComp = typeof inherited.overriddenSymbolID === "string"
        ? inherited.overriddenSymbolID
        : guidStr(inherited.overriddenSymbolID);
      inst.componentId = nextComp;
      if (wasComp !== nextComp) {
        const swapRec = {
          wasComp,
          toComp: nextComp,
          byInstanceId: inheritedMeta?.byInstanceId ?? inst.id,
          via: inheritedMeta?.via ?? "symbolOverride",
        };
        swapProv.set(inst.id, swapRec);
        swapByUnmarked.set(unmarked(inst.id), swapRec);
      }
    }
    if (inst.children?.length && builtSym.get(inst) === inst.componentId) return;
    const preChildren = Array.isArray(inst.children) && inst.children.length ? inst.children : null;
    const sym = inst.componentId ? designById.get(inst.componentId) : null;
    if (sym && inherited?.overriddenSymbolID && wasComp !== inst.componentId) {
      const was = designById.get(wasComp);
      const source = (c, k) => (k === "name" ? componentNameOf(c.id) : c[k]);
      const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
      for (const k of new Set([...Object.keys(inst), ...Object.keys(sym)])) {
        if (k === "id" || k === "children" || k === "componentId" || k === "type") continue;
        if (k in inst && !(was && same(inst[k], source(was, k)))) continue;
        const v = source(sym, k);
        if (v === undefined) delete inst[k];
        else inst[k] = v;
      }
    }
    if (!sym) {
      if (inst.componentId) {
        inst.componentExternal = true;
        unresolved.push({
          id: inst.id,
          member: "componentId",
          guid: inst.componentId,
          reason: `symbol ${whereGuids(inst.componentId)}`,
        });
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
    const rawApiOverrides = new Map();
    const resolveOverrideIdToAddr = (rawId) => {
      if (!rawId) return null;
      if (rawId === inst.id) return inst.id;
      const segs = String(rawId).split(";");
      if (segs.length > 1) {
        const guids = segs.slice(1).map(parseGuidStr);
        if (guids.every(Boolean)) {
          const r = addrOf(guids);
          if (!r.fail) return r.addr === sym.id ? inst.id : `${p};${r.addr}`;
        }
      }
      return rawId;
    };
    for (const ro of inst.overrides ?? kn?.overrides ?? []) {
      if (ro?.id && Array.isArray(ro.overriddenFields)) {
        const normFields = ro.overriddenFields.map(normField);
        const resolvedAddr = resolveOverrideIdToAddr(ro.id);
        rawApiOverrides.set(ro.id, normFields);
        rawApiOverrides.set(unmarked(ro.id), normFields);
        if (resolvedAddr) {
          rawApiOverrides.set(resolvedAddr, normFields);
          rawApiOverrides.set(unmarked(resolvedAddr), normFields);
        }
      }
    }
    const ovByAddr = new Map();
    const ovSourceByAddr = new Map();
    for (const ov of kn?.symbolData?.symbolOverrides ?? inst.symbolData?.symbolOverrides ?? []) {
      const guids = ov.guidPath?.guids ?? [];
      const r = addrOf(guids);
      if (r.fail) {
        const reason = `override target ${whereGuids(r.fail)}`;
        unresolved.push({ id: inst.id, member: "mirrorOverride", reason, guid: r.fail });
        continue;
      }
      const addr = guids.length === 0 || r.addr === sym.id ? inst.id : `${p};${r.addr}`;
      const guidStrs = guids.map(guidStr);
      if (ov.overriddenSymbolID) swappedTo.set(unmarked(addr), typeof ov.overriddenSymbolID === "string" ? ov.overriddenSymbolID : guidStr(ov.overriddenSymbolID));
      const prev = ovByAddr.get(addr);
      ovByAddr.set(addr, prev ? { ...prev, ...ov } : ov);
      ovSourceByAddr.set(addr, { instanceId: inst.id, guidPath: guidStrs });
      const { applied: decodedFields } = decodePatchEntries(ov, addr.split(";").pop(), null, false);
      const apiFields = rawApiOverrides.get(addr) ?? rawApiOverrides.get(unmarked(addr)) ?? null;
      recordOvProv(addr, inst.id, guidStrs, decodedFields, apiFields);
      const existingDecl = declaredOverrides.get(addr);
      if (!existingDecl) {
        declaredOverrides.set(addr, {
          id: inst.id,
          guids: guidStrs,
          inert: !!inherited?.overriddenSymbolID,
          fields: { ...decodedFields },
        });
      } else {
        Object.assign(existingDecl.fields, decodedFields);
      }
    }
    // Preserve raw Plugin/REST inst.overrides entries even when not duplicated in symbolOverrides
    for (const ro of inst.overrides ?? kn?.overrides ?? []) {
      if (!ro?.id || !Array.isArray(ro.overriddenFields) || !ro.overriddenFields.length) continue;
      const normFields = ro.overriddenFields.map(normField);
      const targetAddr = resolveOverrideIdToAddr(ro.id) ?? ro.id;
      const existing = ovProv.get(targetAddr);
      if (!existing) {
        const rootFields = {};
        if (targetAddr === inst.id) {
          for (const f of normFields) {
            if (inst[f] !== undefined) rootFields[f] = inst[f];
          }
        }
        recordOvProv(targetAddr, inst.id, targetAddr === inst.id ? [] : targetAddr.split(";").slice(1), rootFields, normFields);
      }
    }
    for (const [a, ov] of ovByAddr) {
      if (a !== inst.id && !deepStore.has(a)) {
        deepStore.set(a, ov);
        deepStoreMeta.set(a, { byInstanceId: inst.id, via: "symbolOverride" });
      }
    }
    const setAbs = (out, abs) => {
      out.absoluteTransform = abs;
      const bb = bboxOf(abs, out.size);
      if (bb) out.absoluteBoundingBox = bb;
      else delete out.absoluteBoundingBox;
      return abs;
    };
    applyPatch(inst, inherited, wireId);
    const ownScale = inst.symbolData?.uniformScaleFactor ?? inst.uniformScaleFactor;
    const k = rescaleOf(inst, parentScale);
    const effScaleSource = typeof ownScale === "number" && ownScale > 0 && ownScale !== 1
      ? inst.id
      : scaleSourceInstId;
    if (k !== 1) {
      scaleProv.set(inst.id, {
        scale: k,
        ...(typeof ownScale === "number" && ownScale > 0 ? { ownScale } : {}),
        fromInstanceId: effScaleSource ?? inst.id,
        scaledFields: scaleProv.get(inst.id)?.scaledFields ?? [],
      });
    }

    const propPatchByAddr = new Map();
    const assignedKiwi = new Map((inst.componentPropAssignments ?? []).map((a) => [guidStr(a.defID), a.value]));
    const assignedPlugin = !assignedKiwi.size && inst.componentProperties && typeof inst.componentProperties === "object"
      ? new Map(Object.entries(inst.componentProperties))
      : new Map();

    if (assignedKiwi.size || assignedPlugin.size) {
      const resolvePropValueForField = (key, rawVal, isPlugin) => {
        if (isPlugin) {
          if (rawVal?.type === "SLOT" && rawVal.value === undefined) return { patchVal: undefined, cleanVal: undefined };
          const val = rawVal && typeof rawVal === "object" && "value" in rawVal ? rawVal.value : rawVal;
          if (val === undefined) return { patchVal: undefined, cleanVal: undefined };
          if (key === "textData") return { patchVal: typeof val === "string" ? { characters: val } : val, cleanVal: val };
          if (key === "overriddenSymbolID") return { patchVal: parseGuidStr(val) ?? val, cleanVal: String(val) };
          return { patchVal: val, cleanVal: val };
        }
        const cleanVal = propValueFromKiwi(rawVal);
        if (cleanVal === undefined) return { patchVal: undefined, cleanVal: undefined };
        if (key === "textData") {
          const tv = rawVal.textValue !== undefined ? rawVal.textValue : cleanVal;
          return { patchVal: typeof tv === "string" ? { characters: tv } : tv, cleanVal };
        }
        if (key === "overriddenSymbolID") {
          return { patchVal: rawVal.guidValue ?? parseGuidStr(cleanVal) ?? cleanVal, cleanVal };
        }
        const rawFirst = rawVal && typeof rawVal === "object"
          ? Object.values(rawVal).find((x) => x !== undefined)
          : rawVal;
        return { patchVal: rawFirst !== undefined ? rawFirst : cleanVal, cleanVal };
      };

      const walkProps = (container, curPrefix, bubbled, visitedSyms) => {
        for (const c of container.children ?? []) {
          const patch = {};
          const addr = `${curPrefix};${c.id}`;
          const kiwiRefs = [
            ...(c.componentPropRefs ?? []).filter((r) => !r.isDeleted).map((r) => [r.defID, r.componentPropNodeField ?? r.nodeField]),
            ...(c.parameterConsumptionMap?.entries ?? [])
              .filter((e) => e.variableData?.dataType === "PROP_REF" && e.variableData.value?.propRefValue?.defId)
              .map((e) => [e.variableData.value.propRefValue.defId, e.variableField]),
          ];
          if (assignedKiwi.size) {
            for (const [defID, field] of kiwiRefs) {
              if (!defID) continue;
              const defIdStr = guidStr(defID);
              const v = assignedKiwi.get(defIdStr);
              if (v === undefined) continue;
              const key = fieldOfEnum(field);
              if (!key) continue;
              const { patchVal, cleanVal } = resolvePropValueForField(key, v, false);
              if (patchVal !== undefined) {
                patch[key] = patchVal;
                const meta = defMetaById.get(defIdStr);
                recordPropProv(addr, {
                  instanceId: inst.id,
                  defId: defIdStr,
                  ...(meta?.key ? { defKey: meta.key } : {}),
                  ...(meta?.type ? { propType: meta.type } : {}),
                  nodeField: String(field),
                  targetField: key === "overriddenSymbolID" ? "componentId" : key,
                  value: cleanVal,
                  bubbled,
                });
              }
            }
          }
          if (assignedPlugin.size && c.componentPropertyReferences && typeof c.componentPropertyReferences === "object") {
            for (const [refField, propKey] of Object.entries(c.componentPropertyReferences)) {
              const entry = assignedPlugin.get(propKey);
              if (entry === undefined) continue;
              const wireKey = PLUGIN_REF_TO_WIRE[refField] ?? fieldOfEnum(refField) ?? refField;
              const { patchVal, cleanVal } = resolvePropValueForField(wireKey, entry, true);
              if (patchVal !== undefined) {
                patch[wireKey] = patchVal;
                const hashIdx = String(propKey).lastIndexOf("#");
                const defIdStr = hashIdx >= 0 ? String(propKey).slice(hashIdx + 1) : String(propKey);
                recordPropProv(addr, {
                  instanceId: inst.id,
                  defId: defIdStr,
                  defKey: String(propKey),
                  ...(entry && typeof entry === "object" && entry.type ? { propType: entry.type } : {}),
                  nodeField: refField,
                  targetField: wireKey === "overriddenSymbolID" ? "componentId" : wireKey,
                  value: cleanVal,
                  bubbled,
                });
              }
            }
          }
          if (Object.keys(patch).length) {
            if (patch.overriddenSymbolID) {
              const nextComp = typeof patch.overriddenSymbolID === "string"
                ? patch.overriddenSymbolID
                : guidStr(patch.overriddenSymbolID);
              swappedTo.set(unmarked(addr), nextComp);
            }
            const hadLocal = propPatchByAddr.get(addr);
            propPatchByAddr.set(addr, hadLocal ? { ...hadLocal, ...patch } : patch);
            if (bubbled) {
              const hadDeep = deepPropStore.get(addr);
              deepPropStore.set(addr, hadDeep ? { ...hadDeep, ...patch } : patch);
            }
          }
          if (c.type !== "INSTANCE") {
            walkProps(c, curPrefix, bubbled, visitedSyms);
          } else {
            const bubbleEnabled =
              c.propsAreBubbled === true
              || (Array.isArray(container.exposedInstanceIds) && container.exposedInstanceIds.includes(c.id))
              || (Array.isArray(sym.exposedInstanceIds) && sym.exposedInstanceIds.includes(c.id))
              || sym.propsAreBubbled === true
              || inst.propsAreBubbled === true;
            if (bubbleEnabled) {
              const swapFromOv = ovByAddr.get(addr)?.overriddenSymbolID ?? deepStore.get(addr)?.overriddenSymbolID ?? patch.overriddenSymbolID;
              const effCompId = swapFromOv
                ? (typeof swapFromOv === "string" ? swapFromOv : guidStr(swapFromOv))
                : c.componentId;
              const innerSym = effCompId ? designById.get(effCompId) : null;
              const nestedPrefix = `${curPrefix};I${c.id}`;
              if (innerSym && !visitedSyms.has(innerSym.id)) {
                const nextVisited = new Set(visitedSyms);
                nextVisited.add(innerSym.id);
                walkProps(innerSym, nestedPrefix, true, nextVisited);
              } else if (Array.isArray(c.children) && c.children.length) {
                walkProps(c, nestedPrefix, true, visitedSyms);
              }
            }
          }
        }
      };
      walkProps(sym, p, false, new Set([sym.id]));
    }

    const ip = ovByAddr.get(inst.id) ?? inherited;
    const pAbsI = parentAbs ?? parentOf.get(inst)?.absoluteTransform;
    const instAbs = setAbs(
      inst,
      (ip && ("transform" in ip || "size" in ip)) || !inst.absoluteTransform
        ? mul(pAbsI ?? IDENT, inst.transform ?? IDENT)
        : inst.absoluteTransform,
    );
    const mirror = (s, pAbs, childPrefix = p) => {
      let out;
      if (k === 1) {
        out = { ...s, id: `${childPrefix};${s.id}` };
      } else {
        const res = rescaled(s, k);
        out = { ...res.out, id: `${childPrefix};${s.id}` };
        scaleProv.set(out.id, {
          scale: k,
          fromInstanceId: effScaleSource ?? inst.id,
          scaledFields: res.scaledFields,
        });
      }
      materializedIds.add(out.id);
      mirroredNodes.add(out);
      const propLocal = propPatchByAddr.get(out.id);
      const propDeep = deepPropStore.get(out.id);
      const propPatch = propLocal && propDeep ? { ...propLocal, ...propDeep } : (propDeep ?? propLocal ?? null);
      const def = ovByAddr.get(out.id);
      const outer = deepStore.get(out.id);
      const manualPatch = def && outer && def !== outer ? { ...def, ...outer } : (outer ?? def ?? null);
      const patch = propPatch && manualPatch
        ? { ...propPatch, ...manualPatch }
        : (manualPatch ?? propPatch ?? null);
      const patchMeta = manualPatch?.overriddenSymbolID
        ? (outer?.overriddenSymbolID ? deepStoreMeta.get(out.id) : { byInstanceId: inst.id, via: "symbolOverride" })
        : propPatch?.overriddenSymbolID
          ? { byInstanceId: inst.id, via: "componentPropAssignment" }
          : null;
      const srcComp = out.componentId;
      if (out.type === "INSTANCE" && (!out.children?.length || mirroredNodes.has(s))) {
        delete out.children;
        delete out.absoluteTransform;
        materialize(out, pAbs, patch, k, patchMeta, effScaleSource);
        if (!out.absoluteTransform) setAbs(out, mul(pAbs, out.transform ?? IDENT));
        return out;
      }
      applyPatch(out, patch, s.id.split(";").pop());
      if (out.type === "INSTANCE") builtSym.set(out, srcComp);
      const slot = s.type === "SLOT" ? slotContents.get(out.slotContentId) : null;
      if (slot) {
        // The slot frame's layout is instance-specific, including when it is empty.
        for (const key of ["size", "transform", "layoutMode", "itemSpacing", "paddingLeft", "paddingRight", "paddingTop", "paddingBottom"])
          if (slot[key] !== undefined) out[key] = slot[key];
      }
      const abs = setAbs(out, mul(pAbs, out.transform ?? IDENT));
      const kids = ((slot ?? s).children ?? []).map((c) => mirror(c, abs, slot ? `${childPrefix};I${s.id}` : childPrefix));
      if (kids.length) out.children = kids;
      else delete out.children;
      return out;
    };
    const kids = (sym.children ?? []).map((c) => mirror(c, instAbs));
    if (preChildren) {
      const preByAddr = new Map();
      const indexPre = (list) => {
        for (const pc of list ?? []) {
          if (!pc || typeof pc !== "object") continue;
          const rAddr = resolveOverrideIdToAddr(pc.id);
          if (pc.id) preByAddr.set(pc.id, pc);
          if (rAddr) preByAddr.set(rAddr, pc);
          if (pc.type !== "INSTANCE") indexPre(pc.children);
        }
      };
      indexPre(preChildren);
      const extraChildIds = [];
      const markSubtreeMaterialized = (node) => {
        if (!node || typeof node !== "object") return;
        if (node.id) materializedIds.add(node.id);
        for (const ch of node.children ?? []) markSubtreeMaterialized(ch);
      };
      const mergeExtras = (templateKids, materializedKids, preKids) => {
        if (!Array.isArray(preKids) || !preKids.length) return;
        const tmplTails = new Set();
        for (const sc of templateKids ?? []) {
          if (sc.id) tmplTails.add(sc.id);
          if (sc.overrideKey) tmplTails.add(guidStr(sc.overrideKey));
        }
        const matIds = new Set(materializedKids.map((c) => c.id));
        for (const pc of preKids) {
          const tail = typeof pc?.id === "string" ? pc.id.split(";").pop() : null;
          const rAddr = resolveOverrideIdToAddr(pc?.id);
          if (pc?.id && !matIds.has(pc.id) && (!rAddr || !matIds.has(rAddr)) && (!tail || !tmplTails.has(tail))) {
            materializedKids.push(pc);
            extraChildIds.push(pc.id);
            markSubtreeMaterialized(pc);
          }
        }
        for (let i = 0; i < (templateKids ?? []).length; i += 1) {
          const sc = templateKids[i];
          const mk = materializedKids[i];
          if (!sc || !mk || mk.type === "INSTANCE" || (mk.type === "SLOT" && slotContents.has(mk.slotContentId))) continue;
          const matchingPre = preByAddr.get(mk.id);
          if (matchingPre && Array.isArray(matchingPre.children) && matchingPre.children.length) {
            mk.children ??= [];
            mergeExtras(sc.children ?? [], mk.children, matchingPre.children);
            if (!mk.children.length) delete mk.children;
          }
        }
      };
      mergeExtras(sym.children ?? [], kids, preChildren);
      if (extraChildIds.length) {
        structuralDiffsProv.set(inst.id, {
          instanceId: inst.id,
          masterId: sym.id,
          extraChildIds,
        });
      }
    }
    if (kids.length) inst.children = kids;
    else delete inst.children;
    builtSym.set(inst, inst.componentId);
    mirroredNodes.add(inst);
    (function w(n) {
      const propDeep = deepPropStore.get(n.id);
      const manualDeep = deepStore.get(n.id);
      if (propDeep && propDeep !== propPatchByAddr.get(n.id)) applyPatch(n, propDeep, n.id.split(";").pop());
      if (manualDeep && manualDeep !== ovByAddr.get(n.id)) applyPatch(n, manualDeep, n.id.split(";").pop());
      (n.children ?? []).forEach(w);
    })({ children: inst.children ?? [] });
    const derived = inst.derivedSymbolData ?? kn?.derivedSymbolData ?? inst.symbolData?.derivedSymbolData ?? kn?.symbolData?.derivedSymbolData ?? [];
    if (derived.length) {
      const here = new Map([[inst.id, inst]]);
      (function index(n) {
        for (const c of n.children ?? []) {
          here.set(c.id, c);
          index(c);
        }
      })(inst);
      for (const { guidPath, ...dd } of derived) {
        const r = addrOf(guidPath?.guids ?? []);
        const n = r.fail ? null : here.get(r.addr === sym.id ? inst.id : `${p};${r.addr}`);
        if (n) {
          derivedOf.set(n, { ...derivedOf.get(n), ...dd });
          derivedSourceInst.set(n, inst.id);
        }
      }
    }
  };
  (function w(n, pAbs) {
    if (n?.type === "INSTANCE" && !mirroredNodes.has(n)) materialize(n, pAbs);
    const abs = n?.absoluteTransform ?? pAbs;
    (n?.children ?? []).forEach((c) => w(c, abs));
  })(documentNode, IDENT);
  for (const [n, d] of derivedOf) {
    const { applied, keys } = applyPatch(n, d, n.id.split(";").pop());
    if (keys.length) {
      derivedProv.set(n.id, {
        fields: keys,
        values: applied,
        instanceId: derivedSourceInst.get(n) ?? n.id,
      });
    }
  }

  placeAll(documentNode, IDENT);

  const styleByKey = new Map();
  for (const n of designById.values()) if (n.styleType && n.key) styleByKey.set(n.key, n);
  const styleOf = (ref) => {
    const st = ref?.guid ? designById.get(guidStr(ref.guid)) : ref?.assetRef ? styleByKey.get(ref.assetRef.key) : null;
    return st?.styleType ? st : null;
  };
  const TEXT_STYLE = [...new Set([...STYLE_JSON.copy, "textDecorationSkipInk", "leadingTrim", "listSpacing"])];
  const TEXT_STYLE_FALLBACK = ["textAlignHorizontal", "textAlignVertical", "textAutoResize"];
  (function linkStyles(n) {
    const refs = [
      ["styleIdForFill", n.styleIdForFill],
      ["styleIdForStrokeFill", n.styleIdForStrokeFill],
      ["styleIdForEffect", n.styleIdForEffect],
      ["styleIdForText", n.styleIdForText],
    ];
    for (const [member, ref] of refs) {
      if (!ref) continue;
      const st = styleOf(ref);
      if (!st) {
        unresolved.push({ id: n.id, member, reason: "unresolved style reference" });
        continue;
      }
      const copiedFields = [];
      if (member === "styleIdForFill" && st.fillPaints) {
        n.fillPaints = DECODE.paints(st.fillPaints);
        copiedFields.push("fillPaints");
      }
      if (member === "styleIdForStrokeFill" && st.fillPaints) {
        n.strokePaints = DECODE.paints(st.fillPaints);
        copiedFields.push("strokePaints");
      }
      if (member === "styleIdForEffect" && st.effects) {
        n.effects = DECODE.effects(st.effects);
        copiedFields.push("effects");
      }
      if (member === "styleIdForText") {
        for (const k of TEXT_STYLE) {
          if (st[k] !== undefined) {
            n[k] = st[k];
            copiedFields.push(k);
          }
        }
        for (const k of TEXT_STYLE_FALLBACK) {
          if (n[k] === undefined && st[k] !== undefined) {
            n[k] = st[k];
            copiedFields.push(k);
          }
        }
      }
      const list = styleProv.get(n.id) ?? [];
      list.push({
        member,
        styleId: st.id ?? null,
        ...(st.key ? { styleKey: st.key } : {}),
        ...(st.name ? { styleName: st.name } : {}),
        copiedFields,
      });
      styleProv.set(n.id, list);
    }
    (n.children ?? []).forEach(linkStyles);
  })(documentNode);

  const findSwappedAncestor = (addr) => {
    const segs = unmarked(addr).split(";");
    for (let i = 1; i < segs.length; i++) {
      const key = segs.slice(0, i).join(";");
      if (swapByUnmarked.has(key)) return swapByUnmarked.get(key);
      if (swappedTo.has(key)) return { wasComp: null, toComp: swappedTo.get(key) };
    }
    return null;
  };
  const superseded = [];
  for (const [addr, d] of declaredOverrides) {
    if (!materializedIds.has(addr)) {
      const swapAnc = findSwappedAncestor(addr);
      const inert = d.inert || !!swapAnc;
      if (inert) {
        superseded.push({
          id: d.id,
          addr,
          member: "mirrorOverride",
          reason: "override target outside the swapped symbol",
          guid: d.guids[d.guids.length - 1],
          guidPath: d.guids,
          fields: d.fields ?? {},
          ...(swapAnc ? { swappedFrom: swapAnc.wasComp, swappedTo: swapAnc.toComp } : {}),
        });
      } else {
        unresolved.push({
          id: d.id,
          addr,
          member: "mirrorOverride",
          reason: "override target not materialized",
          guid: d.guids[d.guids.length - 1],
          guidPath: d.guids,
          fields: d.fields ?? {},
        });
      }
    }
  }

  const imgHashes = new Set(Object.keys(design.images ?? {}));
  const imgSeen = new Set();
  for (const n of designById.values()) {
    for (const role of PAINT_MEMBERS) {
      for (const p of n?.[role] ?? []) {
        for (const k of IMAGE_REF_MEMBERS) {
          const h = normHash(p?.[k]?.hash);
          if (!h || imgHashes.has(h)) continue;
          const key = `${n.id}|${h}`;
          if (imgSeen.has(key)) continue;
          imgSeen.add(key);
          unresolved.push({ id: n.id, member: `${role}.${k}`, guid: h, reason: "image bytes not in the file" });
        }
      }
    }
  }

  const mapToObj = (map, transform = (v) => v, filter = null) => {
    const out = {};
    for (const [k, v] of map) {
      if (filter && !filter(k, v)) continue;
      out[k] = transform(v);
    }
    return out;
  };
  const provenance = {
    ovByAddr: mapToObj(
      ovProv,
      (v) => ({ fields: [...v.fields], values: v.values, sources: v.sources }),
      (addr) => materializedIds.has(addr),
    ),
    componentPropAssignments: mapToObj(propProv, (v) => ({ fields: [...v.fields], assignments: v.assignments })),
    derivedOf: mapToObj(derivedProv),
    swappedTo: mapToObj(swapProv),
    uniformScaleFactor: mapToObj(scaleProv),
    styles: mapToObj(styleProv),
    structuralDiffs: mapToObj(structuralDiffsProv),
  };

  const editorType = design.editorType ?? design._origin?.editorType ?? FIG.meta?.editor_type;
  const resolved = {
    name: design.name ?? "fig-restore",
    ...(design.schemaVersion !== undefined ? { schemaVersion: design.schemaVersion } : {}),
    ...(editorType !== undefined ? { editorType } : {}),
    document: documentNode,
    images: design.images ?? {},
    ...(design.rasters ? { rasters: design.rasters } : {}),
    ...(design.unsupported ? { unsupported: design.unsupported } : {}),
    ...(design.components ? { components: design.components } : {}),
    ...(design.componentSets ? { componentSets: design.componentSets } : {}),
    ...(design._origin ? { _origin: design._origin } : {}),
    ...(design._fig ? { _fig: FIG } : {}),
    _resolve: {
      version: 2,
      unresolved,
      superseded,
      provenance,
    },
  };
  // Plugin-compatible chain ids: the plugin API marks only the chain head with "I"
  // ("I1:2;3:4;5:6"), while resolution internally marks every instance-crossing
  // segment ("I1:2;I3:4;5:6"). Roundtrip records are built against plugin ids, so
  // normalize every strict chain-id string in the output. Text content is exempt:
  // the strict digit/colon grammar cannot collide with real characters, but
  // characters/name fields are skipped by construction anyway.
  const CHAIN = /^I\d+:\d+(?:;I?\d+:\d+)+$/;
  const normChainIds = (v, field) => {
    if (typeof v === "string") return CHAIN.test(v) && field !== "characters" && field !== "name" ? v.replace(/;I/g, ";") : v;
    if (Array.isArray(v)) return v.map((x) => normChainIds(x, field));
    if (v && typeof v === "object") {
      const out2 = {};
      for (const [k2, x] of Object.entries(v)) {
        const nk = CHAIN.test(k2) ? k2.replace(/;I/g, ";") : k2;
        out2[nk] = normChainIds(x, k2);
      }
      return out2;
    }
    return v;
  };
  return normChainIds(resolved, null);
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
  writeFileSync(outPath, JSON.stringify(resolved));
  const nodeCount = (function c(n) {
    return 1 + (n.children ?? []).reduce((a, x) => a + c(x), 0);
  })(resolved.document);
  console.log(`[resolve] ${outPath} · nodes ${nodeCount} · unresolved ${resolved._resolve?.unresolved?.length ?? 0}`);
}
