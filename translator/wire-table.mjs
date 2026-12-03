import { createRequire } from "node:module";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { inflateRawSync } from "node:zlib";

const require = createRequire(import.meta.url);
const { decodeBinarySchema } = require("kiwi-schema");

const here = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const outIdx = argv.indexOf("--out");
const outPath = outIdx >= 0 ? argv[outIdx + 1] : join(here, "wire.json");
const paths = argv.filter((a, i) => !a.startsWith("--") && (outIdx < 0 || i !== outIdx + 1));
if (!paths.length) {
  console.error("usage: node translator/wire-table.mjs <design.json> [...] [--out wire.json]");
  process.exit(2);
}

const docs = paths.map((p) => JSON.parse(readFileSync(p, "utf8")));
const withSchema = docs.find((d) => d._fig?.schemaChunk);
if (!withSchema) {
  console.error("[wire-table] no input carries _fig.schemaChunk; decode a .fig with fig2design first");
  process.exit(1);
}
const schema = decodeBinarySchema(inflateRawSync(Buffer.from(withSchema._fig.schemaChunk, "base64")));
const def = (name) => schema.definitions.find((d) => d.name === name);
const nodeChange = def("NodeChange");
const paint = def("Paint");
if (!nodeChange || !paint) {
  console.error("[wire-table] schema declares no NodeChange/Paint message");
  process.exit(1);
}

const CODECS = [
  { wireType: "Paint[]", codec: "paints", type: "Paint" },
  { wireType: "Path[]", codec: "geometry", type: "Path" },
  { wireType: "PluginData[]", codec: "pluginData", type: "PluginData" },
];
const wireType = {};
for (const c of CODECS) {
  const members = nodeChange.fields.filter((f) => f.type === c.type && f.isArray).map((f) => f.name);
  if (!members.length) {
    console.error(`[wire-table] schema declares no ${c.wireType} member; its codec would have nothing to decode`);
    process.exit(1);
  }
  wireType[c.wireType] = { codec: c.codec, members };
}
const single = CODECS.flatMap((c) =>
  nodeChange.fields.filter((f) => f.type === c.type && !f.isArray).map((f) => `${f.name}: ${c.wireType}`));
if (single.length) console.error(`[wire-table] single-valued codec candidates: ${single.join(", ")}`);

const imageRefs = paint.fields.filter((f) => f.type === "Image" && !f.isArray).map((f) => f.name);
if (!imageRefs.length) {
  console.error("[wire-table] the Paint message declares no Image field");
  process.exit(1);
}

const hex = (bytes) => Array.from(bytes ?? []).map((b) => b.toString(16).padStart(2, "0")).join("");
const normHash = (h) =>
  typeof h === "string" ? h
  : h instanceof Uint8Array ? hex(h)
  : h?.$b64 ? Buffer.from(h.$b64, "base64").toString("hex")
  : undefined;
const tables = docs.map((d) => new Set(Object.keys(d.images ?? {})));
const seen = new Map(imageRefs.map((k) => [k, { refs: 0, hashes: new Set() }]));
for (const d of docs) {
  const nodes = [];
  (function w(n) { nodes.push(n); (n.children ?? []).forEach(w); })(d.document ?? d);
  for (const kn of d._fig?.internalNodes ?? []) nodes.push(kn);
  for (const n of nodes)
    for (const role of wireType["Paint[]"].members)
      for (const p of n[role] ?? [])
        for (const k of imageRefs) {
          const h = normHash(p?.[k]?.hash);
          if (!h) continue;
          const s = seen.get(k);
          s.refs++;
          s.hashes.add(h);
        }
}
const evidence = {};
for (const [k, s] of seen)
  evidence[k] = {
    refs: s.refs,
    hashes: s.hashes.size,
    inImageTable: [...s.hashes].filter((h) => tables.some((t) => t.has(h))).length,
  };

const old = existsSync(outPath) ? JSON.parse(readFileSync(outPath, "utf8")) : {};
const declaredNotInSchema = {};
for (const [t, v] of Object.entries(wireType)) {
  const declared = (old.wireType?.[t]?.declaredNotInSchema ?? []).filter((m) => !v.members.includes(m));
  const current = old.wireType?.[t]?.members ?? [];
  const stale = current.filter((m) => !v.members.includes(m) && !declared.includes(m));
  if (declared.length || stale.length) declaredNotInSchema[t] = [...declared, ...stale];
}
for (const [t, list] of Object.entries(declaredNotInSchema))
  console.error(`[wire-table] kept though this schema does not declare them (${t}): ${list.join(", ")}`);

const out = {
  about: "Wire members the doc decodes differently, as the .fig's own schema declares them (NodeChange field type + isArray), plus the Paint fields that name an image-table hash. Made by translator/wire-table.mjs from a decoded .fig; re-run when Figma changes.",
  wireType: Object.fromEntries(Object.entries(wireType).map(([t, v]) =>
    [t, declaredNotInSchema[t] ? { ...v, declaredNotInSchema: declaredNotInSchema[t] } : v])),
  paintImageRefs: { members: imageRefs, evidence },
};
writeFileSync(outPath, JSON.stringify(out, null, 1) + "\n");
const count = (t) => wireType[t].members.length;
console.log(`[wire-table] ${outPath} · Paint[] ${count("Paint[]")} · Path[] ${count("Path[]")} · PluginData[] ${count("PluginData[]")} · Paint Image ${imageRefs.length}`);
