import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { NON_VIEW } from "../../translator/member-rules.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const translatorDir = join(here, "..", "..", "translator");
const argv = process.argv.slice(2);
const valOf = (flag) => (argv.includes(flag) ? argv[argv.indexOf(flag) + 1] : undefined);
const outPath = valOf("--out") ?? join(translatorDir, "style.json");
const skip = new Set([valOf("--out"), valOf("--copy")]);
const inputs = argv.filter((a) => !a.startsWith("--") && !skip.has(a));
if (!inputs.length) {
  console.error("usage: node scripts/tables/style-table.mjs <design.json|drive-result.json> [...] [--copy a,b,c] [--out translator/style.json]");
  process.exit(2);
}

const raws = inputs.map((p) => JSON.parse(readFileSync(p, "utf8")));
const docs = raws.map((j) => {
  if (!j.value?.kiwi) return j;
  const dir = mkdtempSync(join(tmpdir(), "style-"));
  try {
    writeFileSync(join(dir, "probe.fig"), Buffer.from(j.value.kiwi, "base64"));
    const out = join(dir, "design.json");
    execFileSync(process.execPath, [join(translatorDir, "fig2design.mjs"), join(dir, "probe.fig"), out]);
    return JSON.parse(readFileSync(out, "utf8"));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

const observed = {};
let styleNodes = 0;
for (const doc of docs) {
  const nodes = [];
  (function w(n) { nodes.push(n); (n.children ?? []).forEach(w); })(doc.document ?? doc);
  for (const kn of [...(doc._fig?.internalNodes ?? []), ...(doc._fig?.orphanNodes ?? [])]) nodes.push(kn);
  for (const n of nodes) {
    if (n.styleType !== "TEXT") continue;
    styleNodes++;
    for (const k of Object.keys(n)) if (!NON_VIEW.has(k)) observed[k] = (observed[k] ?? 0) + 1;
  }
}
if (!styleNodes) {
  console.error("[style-table] no TEXT style node in the given docs; nothing to count");
  process.exit(1);
}

const fromProbe = raws.flatMap((j) => j.value?.truth ?? []).flatMap((t) =>
  Object.keys(t.style ?? {}).filter((k) =>
    t.style[k] !== null && t.style[k] !== undefined && JSON.stringify(t.style[k]) === JSON.stringify(t.node?.[k])));
const old = existsSync(outPath) ? JSON.parse(readFileSync(outPath, "utf8")) : {};
const seeded = valOf("--copy")?.split(",").map((s) => s.trim()).filter(Boolean);
const copy = fromProbe.length ? [...new Set(fromProbe)] : (seeded ?? old.copy ?? []);
if (!copy.length) {
  console.error("[style-table] no copy list: run the probe, or pass --copy a,b,c once and the table carries it");
  process.exit(1);
}

const declaredWithoutSample = copy.filter((k) => !observed[k]);
const observedNotCopied = Object.keys(observed).filter((k) => !copy.includes(k)).sort();
const out = {
  about: "The node fields a linked text style lands on (copy). Figma owns the list; a style node also stores identity, geometry and paints, so copy is carried, never read off the node. observed counts the TEXT style nodes that store each field; declaredWithoutSample is what no sample shows yet. Made by scripts/tables/style-table.mjs; re-run when Figma changes.",
  copy,
  evidence: { styleNodes, sampled: inputs.map((p) => p.split(/[\\/]/).pop()), fromProbe: Boolean(fromProbe.length), observed },
  declaredWithoutSample,
  observedNotCopied,
};
writeFileSync(outPath, JSON.stringify(out, null, 1) + "\n");
console.log(`[style-table] ${outPath} · ${copy.length} copied fields · ${styleNodes} TEXT style node(s) sampled`);
if (declaredWithoutSample.length) {
  console.log(`  declared, no sample shows them (defaults are not stored): ${declaredWithoutSample.join(", ")}`);
}
if (observedNotCopied.length) {
  console.log(`  on style nodes but not copied: ${observedNotCopied.join(", ")}`);
}
