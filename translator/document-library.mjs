import { resolveGeometry, resolveVectorNodePaths } from "./fig-codec.mjs";
import { IMAGE_REF_MEMBERS } from "./member-rules.mjs";

export const IDENT = { m00: 1, m01: 0, m02: 0, m10: 0, m11: 1, m12: 0 };

export const guidStr = (g) => {
  const x = g?.guid ?? g;
  return `${x.sessionID}:${x.localID}`;
};

export const hex = (bytes) =>
  Array.from(bytes ?? []).map((b) => b.toString(16).padStart(2, "0")).join("");

export const normHash = (h) =>
  typeof h === "string" ? h
  : h instanceof Uint8Array ? hex(h)
  : h?.$b64 ? Buffer.from(h.$b64, "base64").toString("hex")
  : undefined;

export const extOf = (b) =>
  b?.[0] === 0x89 && b?.[1] === 0x50 ? ".png"
  : b?.[0] === 0xff && b?.[1] === 0xd8 ? ".jpg"
  : b?.[0] === 0x47 && b?.[1] === 0x49 ? ".gif"
  : b?.[0] === 0x52 && b?.[1] === 0x49 ? ".webp"
  : ".png";

export const mul = (a, b) => ({
  m00: a.m00 * b.m00 + a.m01 * b.m10, m01: a.m00 * b.m01 + a.m01 * b.m11, m02: a.m00 * b.m02 + a.m01 * b.m12 + a.m02,
  m10: a.m10 * b.m00 + a.m11 * b.m10, m11: a.m10 * b.m01 + a.m11 * b.m11, m12: a.m10 * b.m02 + a.m11 * b.m12 + a.m12,
});

export const bboxOf = (m, size) => {
  if (!m || !size) return undefined;
  const xs = [];
  const ys = [];
  for (const [x, y] of [[0, 0], [size.x, 0], [0, size.y], [size.x, size.y]]) {
    xs.push(m.m00 * x + m.m01 * y + m.m02);
    ys.push(m.m10 * x + m.m11 * y + m.m12);
  }
  return { x: Math.min(...xs), y: Math.min(...ys), width: Math.max(...xs) - Math.min(...xs), height: Math.max(...ys) - Math.min(...ys) };
};

export const decPaint = (p) => {
  if (!p || typeof p !== "object") return p;
  const out = { ...p };
  for (const k of IMAGE_REF_MEMBERS) {
    const h = normHash(out[k]?.hash);
    if (h) out[k] = { ...out[k], hash: h };
  }
  if (typeof out.type === "string" && out.type.startsWith("GRADIENT_")) {
    if (out.stops !== undefined && out.gradientStops === undefined) {
      out.gradientStops = out.stops;
    }
    delete out.stops;
    if (out.transform !== undefined && out.gradientTransform === undefined) {
      out.gradientTransform = out.transform;
    }
    delete out.transform;
  }
  return out;
};

export const decEffects = (arr) =>
  Array.isArray(arr)
    ? arr.map((e) => (e && typeof e === "object" && e.type === "FOREGROUND_BLUR" ? { ...e, type: "LAYER_BLUR" } : e))
    : undefined;

export const decBooleanOp = (v) => (v === "XOR" ? "EXCLUDE" : v);

export const decNumberUnits = (u) => {
  if (!u || typeof u !== "object") return u;
  const raw = u.units ?? u.unit;
  if (raw === "RAW") {
    const val = Number(u.value ?? 0);
    return val === 0 ? { units: "AUTO" } : { value: val * 100, units: "PERCENT" };
  }
  if (raw === "AUTO") return { units: "AUTO" };
  if (raw === "PIXELS" || raw === "PERCENT") {
    return { value: Number(u.value ?? 0), units: raw };
  }
  return u;
};

export const decMiterAngle = (ratio) => {
  if (typeof ratio !== "number" || !Number.isFinite(ratio) || ratio < 1) return undefined;
  return (2 * Math.asin(1 / ratio) * 180) / Math.PI;
};

const NODE_FIELD_REF_MAP = {
  TEXT_DATA: "characters",
  CHARACTERS: "characters",
  VISIBLE: "visible",
  OVERRIDDEN_SYMBOL_ID: "mainComponent",
  MAIN_COMPONENT: "mainComponent",
};

const propKeyForDef = (def) => {
  const name = String(def?.name ?? "");
  if (def?.type === "VARIANT" || !def?.id) return name;
  return `${name}#${guidStr(def.id)}`;
};

const propValueFromKiwi = (val) => {
  if (!val || typeof val !== "object") return undefined;
  if (val.boolValue !== undefined) return val.boolValue;
  if (val.textValue !== undefined) return typeof val.textValue === "string" ? val.textValue : val.textValue?.characters;
  if (val.guidValue !== undefined) return guidStr(val.guidValue);
  if (val.floatValue !== undefined) return val.floatValue;
  return undefined;
};

export const decComponentPropDefs = (defs) => {
  if (!Array.isArray(defs) || !defs.length) return undefined;
  const out = {};
  for (const def of defs) {
    if (!def || def.isDeleted || !def.name) continue;
    const type = def.type === "BOOL" ? "BOOLEAN" : def.type;
    const key = propKeyForDef(def);
    const entry = { type, defaultValue: propValueFromKiwi(def.initialValue) };
    if (Array.isArray(def.preferredValues) && def.preferredValues.length) entry.preferredValues = def.preferredValues;
    out[key] = entry;
  }
  return Object.keys(out).length ? out : undefined;
};

export const decComponentPropRefs = (refs, defKeyById = null, fieldOfEnum = null) => {
  if (!Array.isArray(refs) || !refs.length) return undefined;
  const out = {};
  for (const r of refs) {
    if (!r || r.isDeleted || !r.defID) continue;
    const rawField = r.componentPropNodeField ?? r.nodeField;
    const mapped = NODE_FIELD_REF_MAP[rawField] ?? (typeof fieldOfEnum === "function" ? fieldOfEnum(rawField) : null);
    if (!mapped) continue;
    const id = guidStr(r.defID);
    out[mapped] = defKeyById?.get(id) ?? id;
  }
  return Object.keys(out).length ? out : undefined;
};

export const decComponentPropAssignments = (assignments, defMetaById = null) => {
  if (!Array.isArray(assignments) || !assignments.length) return undefined;
  const out = {};
  for (const a of assignments) {
    if (!a?.defID) continue;
    const id = guidStr(a.defID);
    const meta = defMetaById?.get(id);
    const key = meta?.key ?? id;
    const value = propValueFromKiwi(a.value);
    if (value !== undefined) {
      out[key] = { ...(meta?.type ? { type: meta.type } : {}), value };
    }
  }
  return Object.keys(out).length ? out : undefined;
};

export const styledSegmentsFromTextData = (textData) => {
  const chars = textData?.characters;
  const ids = textData?.characterStyleIDs;
  const table = textData?.styleOverrideTable;
  if (typeof chars !== "string" || !Array.isArray(ids) || !ids.length || !Array.isArray(table)) return undefined;
  const byStyleId = new Map();
  for (const entry of table) {
    if (entry && entry.styleID !== undefined) byStyleId.set(entry.styleID, entry);
  }
  const segs = [];
  let i = 0;
  while (i < ids.length && i < chars.length) {
    const sid = ids[i];
    let j = i + 1;
    while (j < ids.length && j < chars.length && ids[j] === sid) j += 1;
    const raw = byStyleId.get(sid);
    if (sid && raw) {
      const seg = { start: i, end: j };
      if (raw.fontName) seg.fontName = raw.fontName;
      if (typeof raw.fontSize === "number") seg.fontSize = raw.fontSize;
      if (raw.lineHeight) seg.lineHeight = decNumberUnits(raw.lineHeight);
      if (raw.letterSpacing) seg.letterSpacing = decNumberUnits(raw.letterSpacing);
      if (raw.textCase) seg.textCase = raw.textCase;
      if (raw.textDecoration) seg.textDecoration = raw.textDecoration;
      if (Array.isArray(raw.fillPaints)) seg.fills = raw.fillPaints.map(decPaint);
      segs.push(seg);
    }
    i = j;
  }
  return segs.length ? segs : undefined;
};

const sizePair = (v) => {
  if (!v || typeof v !== "object") return null;
  const inner = v.value && typeof v.value === "object" ? v.value : v;
  const x = typeof inner.x === "number" ? inner.x : undefined;
  const y = typeof inner.y === "number" ? inner.y : undefined;
  return x !== undefined || y !== undefined ? { x, y } : null;
};

export function canonicalizeNode(design, uncovered = null, ctx = {}) {
  if (!design || typeof design !== "object") return design;
  const u = uncovered ?? {};
  if (design.type === "FRAME" && design.isStateGroup === true) {
    design.type = "COMPONENT_SET";
  }
  const move = (from, to) => {
    if (design[from] !== undefined && design[to] === undefined) {
      design[to] = design[from];
      delete design[from];
    }
  };
  move("stackPositioning", "layoutPositioning");
  move("stackChildPrimaryGrow", "layoutGrow");
  move("stackChildAlignSelf", "layoutAlign");
  move("stackWrap", "layoutWrap");
  move("stackCounterSpacing", "counterAxisSpacing");
  move("scrollDirection", "overflowDirection");
  if (design.type === "STAR" || design.type === "REGULAR_POLYGON") move("count", "pointCount");
  if (design.type === "STAR") move("starInnerScale", "innerRadius");

  if (design.minSize !== undefined) {
    const s = sizePair(design.minSize);
    if (s) {
      if (s.x !== undefined && design.minWidth === undefined) design.minWidth = s.x;
      if (s.y !== undefined && design.minHeight === undefined) design.minHeight = s.y;
      delete design.minSize;
    }
  }
  if (design.maxSize !== undefined) {
    const s = sizePair(design.maxSize);
    if (s) {
      if (s.x !== undefined && design.maxWidth === undefined) design.maxWidth = s.x;
      if (s.y !== undefined && design.maxHeight === undefined) design.maxHeight = s.y;
      delete design.maxSize;
    }
  }

  if (design.miterLimit !== undefined) {
    const ang = decMiterAngle(design.miterLimit);
    if (ang !== undefined) {
      if (design.strokeMiterAngle === undefined) design.strokeMiterAngle = ang;
      delete design.miterLimit;
    } else {
      u.miterLimit = design.miterLimit;
    }
  }

  if (design.booleanOperation !== undefined) {
    design.booleanOperation = decBooleanOp(design.booleanOperation);
  }
  if (Array.isArray(design.effects)) {
    design.effects = decEffects(design.effects);
  }
  for (const role of ["fillPaints", "strokePaints", "backgroundPaints", "textDecorationFillPaints", "prototypeBackgrounds"]) {
    if (Array.isArray(design[role])) design[role] = design[role].map(decPaint);
  }
  if (design.lineHeight !== undefined) design.lineHeight = decNumberUnits(design.lineHeight);
  if (design.letterSpacing !== undefined) design.letterSpacing = decNumberUnits(design.letterSpacing);

  if (design.type === "INSTANCE" && design.symbolData?.symbolID && !design.componentId) {
    design.componentId = guidStr(design.symbolData.symbolID);
  }
  if (design.componentPropDefs !== undefined && design.componentPropertyDefinitions === undefined) {
    const defs = decComponentPropDefs(design.componentPropDefs);
    if (defs) design.componentPropertyDefinitions = defs;
  }
  if (design.componentPropRefs !== undefined && design.componentPropertyReferences === undefined) {
    const refs = decComponentPropRefs(design.componentPropRefs, ctx.defKeyById, ctx.fieldOfEnum);
    if (refs) design.componentPropertyReferences = refs;
  }
  if (design.componentPropAssignments !== undefined && design.componentProperties === undefined) {
    const props = decComponentPropAssignments(design.componentPropAssignments, ctx.defMetaById);
    if (props) design.componentProperties = props;
  }
  if (design.type === "TEXT" && design.textData && !design.styledTextSegments) {
    const segs = styledSegmentsFromTextData(design.textData);
    if (segs) design.styledTextSegments = segs;
  }
  return design;
}

export const makeDecode = (resolvedGeo, doc = null) => {
  const toDesignGeom = (list) =>
    list.map((p) => ({
      path: p.svgPath,
      windingRule: p.windingRule === "ODD" ? "EVENODD" : "NONZERO",
      overrideID: p.styleID || 0,
    }));
  return {
    paints: (arr) => (Array.isArray(arr) ? arr.map(decPaint) : undefined),
    effects: (arr) => decEffects(arr),
    booleanOperation: (v) => decBooleanOp(v),
    numberUnits: (u) => decNumberUnits(u),
    geometry: (v, n, k) => {
      if (doc && Array.isArray(v) && (!n || v !== n[k])) {
        const errors = [];
        const list = resolveGeometry(doc, n ?? {}, v, k === "fillGeometry" ? "fill" : "stroke", errors);
        return {
          design: list.length ? toDesignGeom(list) : null,
          unc: errors.length ? { raw: v, errors } : v,
        };
      }
      const r = resolvedGeo(n);
      const list = k === "fillGeometry" ? r.fill : r.stroke;
      const errors = r.errors?.filter((e) => e.kind === (k === "fillGeometry" ? "fill" : "stroke")) ?? [];
      return {
        design: list.length ? list : null,
        unc: errors.length ? { raw: v, errors } : v,
      };
    },
    pluginData: (v) => {
      const malformed = [];
      const foreign = [];
      for (const p of v ?? []) {
        if (typeof p?.key === "string" && p.key.startsWith("_carry.")) {
          try {
            JSON.parse(p.value);
            continue;
          } catch (err) {
            malformed.push({ key: p.key, error: String(err?.message || err) });
          }
        }
        foreign.push(p);
      }
      if (malformed.length) return { design: foreign.length ? foreign : null, unc: { malformedCarry: malformed } };
      return foreign.length ? foreign : null;
    },
  };
};

export function makeResolvedGeo(doc) {
  const geoCache = new WeakMap();
  return (n) => {
    if (!n) return { fill: [], stroke: [], errors: [] };
    if (!geoCache.has(n)) {
      const has = Array.isArray(n.fillGeometry) || Array.isArray(n.strokeGeometry);
      if (!has) {
        geoCache.set(n, { fill: [], stroke: [], errors: [] });
      } else {
        const r = resolveVectorNodePaths(doc, n);
        const one = (p) => ({
          path: p.svgPath,
          windingRule: p.windingRule === "ODD" ? "EVENODD" : "NONZERO",
          overrideID: p.styleID || 0,
        });
        geoCache.set(n, { fill: r.fill.map(one), stroke: r.stroke.map(one), errors: r.errors });
      }
    }
    return geoCache.get(n);
  };
}
