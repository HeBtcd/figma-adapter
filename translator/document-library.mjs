import { resolveVectorNodePaths } from "./fig-codec.mjs";
import { IMAGE_REF_MEMBERS } from "./member-rules.mjs";

export const IDENT = { m00: 1, m01: 0, m02: 0, m10: 0, m11: 1, m12: 0 };

export const guidStr = (g) => { const x = g?.guid ?? g; return `${x.sessionID}:${x.localID}`; };

export const hex = (bytes) =>
  Array.from(bytes ?? []).map((b) => b.toString(16).padStart(2, "0")).join("");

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
    const h = out[k]?.hash;
    if (h instanceof Uint8Array) out[k] = { ...out[k], hash: hex(h) };
  }
  return out;
};

export const makeDecode = (resolvedGeo) => ({
  paints: (arr) => (Array.isArray(arr) ? arr.map(decPaint) : undefined),
  geometry: (v, n, k) => {
    const r = resolvedGeo(n);
    const list = k === "fillGeometry" ? r.fill : r.stroke;
    return { design: list.length ? list : null, unc: v };
  },
  pluginData: (v) => {
    const isCarried = (p) => {
      if (typeof p?.key !== "string" || !p.key.startsWith("_carry.")) return false;
      try { JSON.parse(p.value); return true; } catch { return false; }
    };
    const foreign = v.filter((p) => !isCarried(p));
    return foreign.length ? foreign : null;
  },
});

export function makeResolvedGeo(doc) {
  const geoCache = new WeakMap();
  return (n) => {
    if (!geoCache.has(n)) {
      const has = Array.isArray(n.fillGeometry) || Array.isArray(n.strokeGeometry);
      if (!has) {
        geoCache.set(n, { fill: [], stroke: [] });
      } else {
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
}
