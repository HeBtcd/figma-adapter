#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const ADAPTER = dirname(HERE);
const require = createRequire(join(ADAPTER, "package.json"));
const esbuild = require("esbuild");

function parseOutArg(argv) {
  const idx = argv.indexOf("--out");
  if (idx !== -1 && argv[idx + 1]) return resolve(argv[idx + 1]);
  return join(HERE, "code.js");
}

const outPath = parseOutArg(process.argv.slice(2));
const shell = readFileSync(join(HERE, "ui.html"), "utf8").replace(/^\uFEFF/, "");

const uiBundle = await esbuild.build({
  entryPoints: [join(HERE, "src", "app.js")],
  bundle: true,
  minify: true,
  format: "iife",
  platform: "browser",
  target: "es2020",
  legalComments: "none",
  write: false,
  logLevel: "warning",
});
const uiScript = uiBundle.outputFiles[0].text;
const ui = shell.replace("__UI_SCRIPT__", () => uiScript);
if (ui.includes("__UI_SCRIPT__")) throw new Error("ui.html still has __UI_SCRIPT__");
if (!/^<!doctype html>/i.test(ui)) throw new Error("ui.html must start with <!doctype html> or Figma renders it in quirks mode");

const controllerEntry = `
import { FRAME, HEIGHT } from "./src/panel.js";
import "./src/export-doc.mjs";

const MAX_H = 227;
const NODE_CAP = 500;

figma.showUI(__UI_HTML__, { width: FRAME.width, height: HEIGHT, title: "Roundtrip Export", themeColors: true });

const postSelection = () => {
  try {
    figma.ui.postMessage({
      type: "selection",
      nodes: figma.currentPage.selection.slice(0, NODE_CAP).map((n) => ({ id: n.id, name: n.name, page: figma.currentPage.name })),
    });
  } catch (e) {}
};
figma.on("selectionchange", postSelection);
figma.on("currentpagechange", postSelection);

globalThis.__rtOnImage = (path, b64) => {
  figma.ui.postMessage({ type: "image", path, b64 });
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
    for (const id of (msg.nodeIds || []).slice(0, NODE_CAP)) {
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
    const h = Math.max(HEIGHT, Math.min(MAX_H, Math.round(msg.height) || HEIGHT));
    figma.ui.resize(FRAME.width, h);
    return;
  }
  if (msg.type === "notify") {
    try {
      if (msg.error) figma.notify(String(msg.error), { error: true, timeout: 8000 });
      else figma.notify(String(msg.text || ""));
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
  if (msg.scope === "document" || msg.scope === "page" || msg.scope === "selection") payload.scope = msg.scope;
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

const mainBundle = await esbuild.build({
  stdin: {
    contents: controllerEntry,
    resolveDir: HERE,
    loader: "js",
  },
  bundle: true,
  minify: true,
  format: "iife",
  platform: "browser",
  target: "es2018",
  define: { __UI_HTML__: JSON.stringify(ui) },
  legalComments: "none",
  write: false,
  logLevel: "warning",
});
const code = mainBundle.outputFiles[0].text;
writeFileSync(outPath, code);
console.log(`plugin: ${outPath} ${Buffer.byteLength(code)} B (shell ${Buffer.byteLength(shell)} · uiScript ${Buffer.byteLength(uiScript)})`);
