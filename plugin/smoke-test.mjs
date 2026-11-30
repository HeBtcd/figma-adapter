import { readFileSync } from "node:fs";

const src = readFileSync(new URL("./src/export-doc.mjs", import.meta.url), "utf8");
eval(src.replace("globalThis.__rtJob =", "globalThis.__rtJob ="));

function mkNode(id, type, name, kids = [], extra = {}) {
  const n = {
    id, type, name, children: kids,
    relativeTransform: [[1, 0, 0], [0, 1, 0]],
    width: 100, height: 50, opacity: 1, visible: true,
    fills: [], strokes: [], effects: [],
    exportAsync: async () => new Uint8Array([0x89, 0x50, 1, 2]),
    clone() { const c = mkNode(id + "-clone", type, name, kids, extra); c.remove = () => {}; return c; },
    ...extra,
  };
  for (const k of kids) k.parent = n;
  return n;
}

function mkPage(id, name, kids) {
  return {
    id, name, type: "PAGE", children: kids, selection: [],
    loadAsync: async () => {},
  };
}

const r1 = mkNode("10:1", "RECTANGLE", "Rect1");
const f1 = mkNode("10:2", "FRAME", "Frame1", [r1]);
const t1 = mkNode("20:1", "TEXT", "Text1", [], { characters: "hello", fontName: { family: "Inter", style: "Regular" }, fontSize: 14 });
const r2 = mkNode("20:2", "RECTANGLE", "Rect2");

const page1 = mkPage("0:1", "Page One", [f1]);
const page2 = mkPage("0:2", "Page Two", [t1, r2]);

const figma = {
  root: { name: "TestFile", children: [page1, page2] },
  currentPage: page1,
  mixed: Symbol("mixed"),
  fileKey: "abc123",
  editorType: "figma",
  base64Encode: (b) => Buffer.from(b).toString("base64"),
  getImageByHash: () => null,
};

let pass = 0, fail = 0;
const check = (name, cond) => {
  if (cond) { pass++; console.log("ok - " + name); }
  else { fail++; console.log("FAIL - " + name); }
};

const images = [];
globalThis.__rtOnImage = (path, b64, bag) => images.push({ path, bag });

globalThis.__rtPayload = { scope: "document" };
const single = await globalThis.__rtJob(figma);
check("single: not split wrapper", !single.split);
const canvases = single.document.children.filter((c) => c.type === "CANVAS");
check("single: two page canvases", canvases.length === 2);
check("single: canvas ids match pages", canvases[0].id === "0:1" && canvases[1].id === "0:2");
check("single: canvas names", canvases[0].name === "Page One" && canvases[1].name === "Page Two");
check("single: page1 tree has frame", canvases[0].children[0].name === "Frame1");
check("single: nested rect present", canvases[0].children[0].children?.[0]?.name === "Rect1");
check("single: page2 two roots", canvases[1].children.length === 2);
check("single: scope document", single._origin.scope === "document");
check("single: pages recorded", single._origin.pages?.length === 2);
check("single: text characters", canvases[1].children[0].textData?.characters === "hello");

images.length = 0;
globalThis.__rtPayload = { scope: "document", out: "split" };
const splitRes = await globalThis.__rtJob(figma);
check("split: wrapper", splitRes.split === true);
check("split: two docs", splitRes.docs.length === 2);
check("split: bags are page ids", splitRes.docs[0].bag === "0:1" && splitRes.docs[1].bag === "0:2");
const d1 = splitRes.docs[0].doc, d2 = splitRes.docs[1].doc;
check("split: doc1 single canvas", d1.document.children.filter((c) => c.type === "CANVAS").length === 1);
check("split: doc1 scope page", d1._origin.scope === "page");
check("split: doc2 canvas is page2", d2.document.children[0].id === "0:2");
check("split: doc2 has text+rect", d2.document.children[0].children.length === 2);

globalThis.__rtPayload = { scope: "document", pageIds: ["0:2"] };
const subset = await globalThis.__rtJob(figma);
check("subset: only page2 canvas", subset.document.children.filter((c) => c.type === "CANVAS").length === 1);
check("subset: canvas id 0:2", subset.document.children[0].id === "0:2");

globalThis.__rtPayload = {};
page1.selection = [r1];
const legacy = await globalThis.__rtJob(figma);
check("legacy: scope selection", legacy._origin.scope === "selection");
check("legacy: single canvas", legacy.document.children.filter((c) => c.type === "CANVAS" ).length >= 1);
check("legacy: selection root", legacy.document.children[0].children[0].id === "10:1");

page1.selection = [];
const legacyPage = await globalThis.__rtJob(figma);
check("legacy: page fallback scope", legacyPage._origin.scope === "page");
check("legacy: page fallback single canvas", legacyPage.document.children[0].id === "0:1");

page1.selection = [r1];
globalThis.__rtPayload = { scope: "selection" };
const explSel = await globalThis.__rtJob(figma);
check("explicit selection: scope", explSel._origin.scope === "selection");
check("explicit selection: root", explSel.document.children[0].children[0].id === "10:1");

globalThis.__rtPayload = { scope: "page" };
const explPage = await globalThis.__rtJob(figma);
check("explicit page: ignores selection, scope page", explPage._origin.scope === "page");
check("explicit page: whole page roots", explPage.document.children[0].children.some((c) => c.id === "10:2"));

page1.selection = [];
globalThis.__rtPayload = { scope: "selection" };
let threw = false;
try { await globalThis.__rtJob(figma); } catch { threw = true; }
check("explicit selection empty: hard error", threw);
page1.selection = [];
globalThis.__rtPayload = {};

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
