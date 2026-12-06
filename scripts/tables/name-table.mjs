import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const translatorDir = join(here, "..", "..", "translator");
const argv = process.argv.slice(2);
const outIdx = argv.indexOf("--out");
const outPath = outIdx >= 0 ? argv[outIdx + 1] : join(translatorDir, "name.json");
const paths = argv.filter((a, i) => !a.startsWith("--") && (outIdx < 0 || i !== outIdx + 1));
if (!paths.length) {
  console.error("usage: node scripts/tables/name-table.mjs <design.json> [...] [--out translator/name.json]");
  process.exit(2);
}

const parentKind = (set) => (set?.type === "COMPONENT_SET" ? "COMPONENT_SET" : set?.isStateGroup ? "isStateGroup" : "any");
const rules = [
  { componentParent: "COMPONENT_SET", name: "set" },
  { componentParent: "isStateGroup", name: "set" },
  { componentParent: "any", name: "component" },
];
const byRule = Object.fromEntries(rules.map((r) => [r.componentParent, 0]));

let instances = 0;
let matched = 0;
let external = 0;
const miss = [];
for (const p of paths) {
  const doc = JSON.parse(readFileSync(p, "utf8"));
  const byId = new Map();
  const parentOf = new Map();
  (function w(n, par) {
    byId.set(n.id, n);
    if (par) parentOf.set(n, par);
    (n.children ?? []).forEach((c) => w(c, n));
  })(doc.document ?? doc, null);
  for (const n of byId.values()) {
    if (n.type !== "INSTANCE") continue;
    const sid = n.symbolData?.symbolID;
    const cid = n.componentId ?? (sid ? `${sid.sessionID}:${sid.localID}` : null);
    const comp = cid ? byId.get(cid) : null;
    if (!comp) { external++; continue; }
    const set = parentOf.get(comp);
    const kind = parentKind(set);
    const rule = rules.find((r) => r.componentParent === kind) ?? rules.find((r) => r.componentParent === "any");
    const want = rule.name === "set" ? set.name : comp.name;
    instances++;
    byRule[kind]++;
    if (n.name === want) matched++;
    else if (miss.length < 20) miss.push({ id: n.id, name: n.name, want, kind, file: p });
  }
}

const uncovered = rules.filter((r) => !byRule[r.componentParent]).map((r) => r.componentParent);
const out = {
  about: "The name an instance gets by default: a variant's is its component set's, a plain component's its own. Rules are keyed by the shape of the component's parent; evidence counts the instances each rule was checked against. Made by scripts/tables/name-table.mjs from decoded docs; re-run when Figma changes.",
  rules,
  evidence: { instances, matched, external, byRule, uncovered },
};
writeFileSync(outPath, JSON.stringify(out, null, 1) + "\n");
console.log(`[name-table] ${outPath} · ${matched}/${instances} instances obey the table · by parent ` +
  `${JSON.stringify(byRule)}${external ? ` · ${external} external symbol(s) skipped` : ""}` +
  `${uncovered.length ? ` · UNCOVERED ${uncovered.join(", ")}` : ""}`);
if (miss.length) {
  console.error("[name-table] instances the table does not explain:");
  for (const m of miss) console.error(`  ${m.id} "${m.name}" want "${m.want}" (parent ${m.kind}) — ${m.file}`);
  process.exit(1);
}
