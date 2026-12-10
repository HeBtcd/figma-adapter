import { FRAME, HEIGHT } from "./panel.js";
import "./export-doc.mjs";

// Chesterton's fence: selbar (28) + 5.5 rows (154) + foot (45) = 227px; during export basket folds closed and stage uses 197px.
const MAX_H = 227;
const NODE_CAP = 500;

figma.showUI(__UI_HTML__, { width: FRAME.width, height: HEIGHT, title: "Figma Unity Roundtrip", themeColors: true });

const reportError = (ctx, e) => {
  const msg = String((e && e.message) || e);
  console.error(`[plugin:${ctx}] ${msg}`);
  try {
    figma.ui.postMessage({ type: "notify", error: `${ctx}: ${msg}` });
  } catch (postErr) {
    console.error(`[plugin:${ctx}:postMessage] ${String((postErr && postErr.message) || postErr)}`);
  }
};

const postSelection = () => {
  try {
    figma.ui.postMessage({
      type: "selection",
      nodes: figma.currentPage.selection.slice(0, NODE_CAP).map((n) => ({ id: n.id, name: n.name, page: figma.currentPage.name })),
    });
  } catch (e) {
    reportError("selection", e);
  }
};
figma.on("selectionchange", postSelection);
figma.on("currentpagechange", postSelection);

globalThis.__rtOnImage = (path, b64) => {
  figma.ui.postMessage({ type: "image", path, b64 });
};

let lastPost = 0;
let lastPhase = null;
globalThis.__rtOnProgress = (done, total, meta) => {
  const now = Date.now();
  const phase = meta && meta.phase ? meta.phase : null;
  const phaseChanged = phase !== lastPhase;
  if (!phaseChanged && done !== total && now - lastPost < 60) return;
  lastPost = now;
  lastPhase = phase;
  figma.ui.postMessage({
    type: "progress",
    done: meta ? meta.done : done,
    total: meta ? meta.total : total,
    ...(phase ? { phase } : {}),
    ...(meta && typeof meta.weightDone === "number" ? { weightDone: meta.weightDone } : {}),
    ...(meta && typeof meta.weightTotal === "number" ? { weightTotal: meta.weightTotal } : {}),
  });
};

globalThis.__rtOnSnapshot = (b64, width, height) => {
  try {
    figma.ui.postMessage({ type: "snapshot", b64, width, height });
  } catch {}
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
      } catch (e) {
        reportError(`resolve-nodes(${id})`, e);
      }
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
    } catch (e) {
      console.error(`[plugin:notify] ${String((e && e.message) || e)}`);
    }
    return;
  }
  if (msg.type !== "export") return;
  const payload = {};
  if (msg.nodeIds && msg.nodeIds.length) {
    const alive = [];
    const vanished = [];
    for (const id of new Set(msg.nodeIds)) {
      try {
        if (await figma.getNodeByIdAsync(id)) alive.push(id);
        else vanished.push(id);
      } catch (e) {
        vanished.push(id);
        reportError(`export-check(${id})`, e);
      }
    }
    if (!alive.length) {
      figma.ui.postMessage({ type: "doc", ok: false, error: "Every collected node has been deleted; nothing to export." });
      return;
    }
    if (vanished.length) {
      figma.ui.postMessage({ type: "notify", text: `Skipped ${vanished.length} deleted node(s): ${vanished.join(", ")}` });
    }
    payload.nodeIds = alive;
  }
  if (typeof msg.fileKey === "string" && msg.fileKey) payload.fileKey = msg.fileKey;
  if (msg.scope === "document" || msg.scope === "page" || msg.scope === "selection") payload.scope = msg.scope;
  globalThis.__rtPayload = Object.keys(payload).length ? payload : undefined;
  lastPhase = null;
  await new Promise((resolve) => setTimeout(resolve, 16));
  try {
    const value = await globalThis.__rtJob(figma);
    figma.ui.postMessage({ type: "doc", ok: true, value });
  } catch (e) {
    figma.ui.postMessage({ type: "doc", ok: false, error: String((e && e.stack) || e) });
  }
};

postSelection();
