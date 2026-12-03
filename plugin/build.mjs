#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { FRAME, HEIGHT } from "./src/panel.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const read = (...p) => readFileSync(join(HERE, ...p), "utf8").replace(/^\uFEFF/, "");

const MAX_H = 227;
const NODE_CAP = 500;
const job = read("src", "export-doc.mjs");
const shell = read("ui.html");
const lib = [read("src", "panel.js"), read("src", "zip.js"), read("src", "paste.js")]
  .join("\n")
  .replace(/^export\s+/gm, "")
  .replace(/^import\s+[^;\n]+;$/gm, "");
const app = read("src", "app.js");

const ui = shell.replace("__LIB__", () => lib).replace("__APP__", () => app);
for (const marker of ["__LIB__", "__APP__"])
  if (ui.includes(marker)) throw new Error(`ui.html still has ${marker}`);
if (/^\s*(?:import|export)\b/m.test(lib)) throw new Error("inlined lib still has import/export");
if (!/^<!doctype html>/i.test(ui)) throw new Error("ui.html must start with <!doctype html> or Figma renders it in quirks mode");

const code = `const UI_HTML = ${JSON.stringify(ui)};
${job}
figma.showUI(UI_HTML, { width: ${FRAME.width}, height: ${HEIGHT}, title: "Roundtrip Export", themeColors: true });

const postSelection = () => {
  try {
    figma.ui.postMessage({
      type: "selection",
      nodes: figma.currentPage.selection.slice(0, 500).map((n) => ({ id: n.id, name: n.name, page: figma.currentPage.name })),
    });
  } catch (e) {}
};
figma.on("selectionchange", postSelection);
figma.on("currentpagechange", postSelection);

const FILE_KEY = (typeof figma.fileKey === "string" && figma.fileKey) || "_";
const PREFS_KEY = "roundtrip-export-prefs";
let prefsCache = {};
(async () => {
  try { prefsCache = (await figma.clientStorage.getAsync(PREFS_KEY)) || {}; } catch (e) { prefsCache = {}; }
  const files = prefsCache.files || {};
  figma.ui.postMessage({
    type: "prefs",
    value: { scope: prefsCache.scope, out: prefsCache.out, unchecked: files[FILE_KEY] || [] },
  });
})();

globalThis.__rtOnImage = (path, b64, bag) => {
  figma.ui.postMessage({ type: "image", path, b64, bag: bag ?? null });
};
globalThis.__rtOnImages = (done, total) => {
  figma.ui.postMessage({ type: "images", done, total });
};

let lastPost = 0;
globalThis.__rtOnProgress = (done, total) => {
  const now = Date.now();
  if (done !== total && now - lastPost < 80) return;
  lastPost = now;
  figma.ui.postMessage({ type: "progress", done, total });
};

figma.ui.onmessage = async (msg) => {
  if (!msg) return;
  if (msg.type === "resolve-nodes") {
    const nodes = [];
    for (const id of (msg.nodeIds || []).slice(0, ${NODE_CAP})) {
      try {
        const n = await figma.getNodeByIdAsync(id);
        if (!n) continue;
        let cur = n;
        while (cur && cur.type !== "PAGE") cur = cur.parent;
        nodes.push({ id: n.id, name: n.name, page: cur ? cur.name : "" });
      } catch (e) {}
    }
    figma.ui.postMessage({ type: "resolved-nodes", nodes });
    return;
  }
  if (msg.type === "resize") {
    const h = Math.max(${HEIGHT}, Math.min(${MAX_H}, Math.round(msg.height) || ${HEIGHT}));
    figma.ui.resize(${FRAME.width}, h);
    return;
  }
  if (msg.type === "notify") {
    try {
      if (msg.error) figma.notify(String(msg.error), { error: true, timeout: 8000 });
      else figma.notify(String(msg.text || ""));
    } catch (e) {}
    return;
  }
  if (msg.type === "prefs") {
    try {
      const v = msg.value || {};
      prefsCache.scope = v.scope;
      prefsCache.out = v.out;
      if (!prefsCache.files) prefsCache.files = {};
      prefsCache.files[FILE_KEY] = v.unchecked || [];
      delete prefsCache.unchecked;
      await figma.clientStorage.setAsync(PREFS_KEY, prefsCache);
    } catch (e) {}
    return;
  }
  if (msg.type !== "export") return;
  const payload = {};
  if (msg.nodeIds && msg.nodeIds.length) {
    const alive = [];
    for (const id of msg.nodeIds) { try { if (await figma.getNodeByIdAsync(id)) alive.push(id); } catch (e) {} }
    if (!alive.length) {
      figma.ui.postMessage({ type: "doc", ok: false, error: "Every collected node has been deleted; nothing to export." });
      return;
    }
    payload.nodeIds = alive;
  }
  if (typeof msg.fileKey === "string" && msg.fileKey) payload.fileKey = msg.fileKey;
  if (msg.scope === "document" || msg.scope === "page" || msg.scope === "selection") {
    payload.scope = msg.scope;
    if (msg.scope === "document") {
      if (msg.pageIds && msg.pageIds.length) payload.pageIds = msg.pageIds;
      if (msg.out === "split") payload.out = "split";
    }
  }
  globalThis.__rtPayload = Object.keys(payload).length ? payload : undefined;
  try {
    const value = await globalThis.__rtJob(figma);
    figma.ui.postMessage({ type: "doc", ok: true, value });
  } catch (e) {
    figma.ui.postMessage({ type: "doc", ok: false, error: String((e && e.stack) || e) });
  }
};

try { postSelection(); } catch (e) {}
`;

writeFileSync(join(HERE, "code.js"), code);
console.log(
  `plugin: code.js ${Buffer.byteLength(code)} B ` +
    `(shell ${Buffer.byteLength(shell)} · lib ${Buffer.byteLength(lib)} · app ${Buffer.byteLength(app)})`
);
