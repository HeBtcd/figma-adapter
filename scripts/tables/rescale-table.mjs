import { readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const translatorDir = join(here, "..", "..", "translator");
const [inPath, outPath = join(translatorDir, "rescale.json")] = process.argv.slice(2);
if (!inPath) {
  console.error("usage: node scripts/tables/rescale-table.mjs <drive-result.json> [out.json]");
  process.exit(2);
}
const { value: { k, pairs, kiwi } } = JSON.parse(readFileSync(inPath, "utf8"));

let doc;
const dir = mkdtempSync(join(tmpdir(), "rescale-"));
try {
  writeFileSync(join(dir, "probe.fig"), Buffer.from(kiwi, "base64"));
  execFileSync(process.execPath, [join(translatorDir, "fig2design.mjs"), join(dir, "probe.fig"), join(dir, "design.json")]);
  doc = JSON.parse(readFileSync(join(dir, "design.json"), "utf8"));
} finally {
  rmSync(dir, { recursive: true, force: true });
}
const byId = new Map();
(function w(n) { byId.set(n.id, n); (n.children ?? []).forEach(w); })(doc.document);

const leaves = (o, at = "", out = new Map()) => {
  for (const [key, v] of Object.entries(o ?? {})) {
    if (key === "children") continue;
    const p = Array.isArray(o) ? `${at}[${key}]` : at ? `${at}.${key}` : key;
    if (v && typeof v === "object") leaves(v, p, out);
    else out.set(p, v);
  }
  return out;
};
const general = (p) => p.replace(/\[\d+\]/g, "[]");
const seen = new Map();
const observe = (a, b, child) => {
  const la = leaves(a);
  const lb = leaves(b);
  for (const [p, va] of la) {
    if (typeof va !== "number" || typeof lb.get(p) !== "number" || va === 0) continue;
    const g = general(p);
    const r = lb.get(p) / va;
    if (g.startsWith("transform.") && (!child || !/\.m[01]2$/.test(g))) continue;
    const parent = p.slice(0, p.lastIndexOf(".") + 1);
    const siblings = Object.fromEntries(
      [...la]
        .filter(([q, v]) => typeof v !== "number" && q.startsWith(parent) && !q.slice(parent.length).includes("."))
        .map(([q, v]) => [general(q), v]),
    );
    (seen.get(g) ?? seen.set(g, []).get(g)).push({ scaled: Math.abs(r - k) < 1e-6, siblings });
  }
  const ka = a.children ?? [];
  const kb = b.children ?? [];
  ka.forEach((c, i) => kb[i] && observe(c, kb[i], true));
};
const skipped = [];
for (const [a, b] of pairs) {
  const before = new Map([...seen].map(([p, o]) => [p, o.length]));
  observe(byId.get(a), byId.get(b), false);
  const added = [...seen].flatMap(([p, o]) => o.slice(before.get(p) ?? 0));
  if (added.some((o) => o.scaled)) continue;
  for (const [p, o] of seen) o.length = before.get(p) ?? 0;
  skipped.push(byId.get(a)?.name);
}

const lengths = {};
for (const [p, obs] of [...seen].sort()) {
  const yes = obs.filter((o) => o.scaled);
  const no = obs.filter((o) => !o.scaled);
  if (!yes.length) continue;
  if (!no.length) { lengths[p] = true; continue; }
  const when = {};
  for (const [q, v] of Object.entries(yes[0].siblings)) {
    if (yes.every((o) => o.siblings[q] === v) && no.every((o) => o.siblings[q] !== v)) when[q] = v;
  }
  lengths[p] = Object.keys(when).length ? when : "sometimes";
}
writeFileSync(outPath, JSON.stringify({
  about: "Stored fields Figma's rescale multiplies (true), or multiplies when sibling fields hold the given values. Made by scripts/tables/rescale-table.mjs; re-run when Figma changes.",
  lengths,
}, null, 1) + "\n");
console.log(`[rescale-table] ${outPath} · ${Object.keys(lengths).length} paths${skipped.length ? ` · not rescaled by Figma: ${skipped.join(", ")}` : ""}`);
