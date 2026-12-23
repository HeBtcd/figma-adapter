import { FRAME, HEIGHT, MAX_H } from "./panel.js";
import { exportDocument } from "./export-doc.mjs";
import { parseUiMessage } from "./protocol.js";
import { createScanClock, snapshotNode } from "./scan.js";

// Maximum selection/paste nodes resolved per batch to bound IPC payload & queue UI work.
const NODE_CAP = 500;

// Toast lifetime for fatal export errors (ms).
const ERROR_NOTIFY_TIMEOUT_MS = 8000;

// Minimum IPC interval between intermediate progress messages (~16 Hz max message rate) (ms).
const PROGRESS_THROTTLE_MS = 60;

// One 60Hz frame yield before blocking QuickJS traversal so UI paints stage opening immediately (ms).
const START_PAINT_YIELD_MS = 16;

figma.showUI(__UI_HTML__, { width: FRAME.width, height: HEIGHT, title: "Figma Unity Roundtrip", themeColors: true });

let activeExportId = 0;
let activeClientRunId = null;

const withRunId = (obj, clientRunId = activeClientRunId) =>
  (clientRunId != null ? { ...obj, runId: clientRunId } : obj);

const hostNotify = (text, isError = false) => {
  try {
    figma.notify(String(text || ""), isError ? { error: true, timeout: ERROR_NOTIFY_TIMEOUT_MS } : undefined);
  } catch (e) {
    console.error(`[plugin:notify] ${String((e && e.message) || e)}`);
  }
};

const reportError = (ctx, e) => {
  const msg = String((e && e.message) || e);
  console.error(`[plugin:${ctx}] ${msg}`);
  hostNotify(`${ctx}: ${msg}`, true);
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

const scanClock = createScanClock((message) => figma.ui.postMessage(message));

figma.ui.onmessage = async (rawMsg) => {
  let msg;
  try {
    msg = parseUiMessage(rawMsg);
  } catch (e) {
    reportError("ipc", e);
    return;
  }
  if (!msg) return;
  if (msg.type === "scan-tick") {
    scanClock.resume(msg.tick);
    return;
  }
  if (msg.type === "cancel") {
    if (msg.runId != null && activeClientRunId != null && msg.runId !== activeClientRunId) return;
    activeExportId += 1;
    const ackRunId = msg.runId ?? activeClientRunId ?? null;
    activeClientRunId = null;
    figma.ui.postMessage(withRunId({ type: "cancelled" }, ackRunId));
    return;
  }
  if (msg.type === "focus-node") {
    try {
      const n = await figma.getNodeByIdAsync(msg.id);
      if (!n) {
        hostNotify("Layer no longer exists in this file");
        return;
      }
      let cur = n;
      while (cur && cur.type !== "PAGE") cur = cur.parent;
      if (cur && cur !== figma.currentPage) {
        if (typeof figma.setCurrentPageAsync === "function") await figma.setCurrentPageAsync(cur);
        else figma.currentPage = cur;
      }
      figma.currentPage.selection = [n];
      figma.viewport.scrollAndZoomIntoView([n]);
    } catch (e) {
      reportError("focus-node", e);
    }
    return;
  }
  if (msg.type === "resolve-nodes") {
    const nodes = [];
    for (const id of msg.nodeIds.slice(0, NODE_CAP)) {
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
    hostNotify(msg.error || msg.text, Boolean(msg.error));
    return;
  }
  if (msg.type !== "export") return;

  const runId = ++activeExportId;
  const clientRunId = msg.runId ?? null;
  activeClientRunId = clientRunId;
  const isRunCancelled = () => runId !== activeExportId;

  const payload = {};
  if (msg.nodeIds && msg.nodeIds.length) {
    const alive = [];
    const vanished = [];
    for (const id of new Set(msg.nodeIds)) {
      if (isRunCancelled()) return;
      try {
        if (await figma.getNodeByIdAsync(id)) alive.push(id);
        else vanished.push(id);
      } catch (e) {
        vanished.push(id);
        reportError(`export-check(${id})`, e);
      }
    }
    if (isRunCancelled()) return;
    if (!alive.length) {
      figma.ui.postMessage(withRunId({ type: "doc", ok: false, error: "Every collected node has been deleted; nothing to export." }, clientRunId));
      return;
    }
    if (vanished.length) {
      hostNotify(`Skipped ${vanished.length} deleted node(s): ${vanished.join(", ")}`);
    }
    payload.nodeIds = alive;
  }
  if (typeof msg.fileKey === "string" && msg.fileKey) payload.fileKey = msg.fileKey;
  if (msg.scope === "document" || msg.scope === "page" || msg.scope === "selection") payload.scope = msg.scope;

  await new Promise((resolve) => setTimeout(resolve, START_PAINT_YIELD_MS));
  if (isRunCancelled()) return;

  let lastPost = 0;
  let lastPhase = null;
  try {
    const value = await exportDocument(figma, {
      payload: Object.keys(payload).length ? payload : undefined,
      isCancelled: isRunCancelled,
      snapshotNode,
      yieldToHost: scanClock.yieldToHost,
      prefetchPreviews: true,
      onImage: (path, b64) => {
        if (isRunCancelled()) return;
        figma.ui.postMessage(withRunId({ type: "image", path, b64 }, clientRunId));
      },
      onProgress: (meta) => {
        if (isRunCancelled()) return;
        const now = Date.now();
        const phase = meta && meta.phase ? meta.phase : null;
        const phaseChanged = phase !== lastPhase;
        const done = meta ? meta.done : 0;
        const total = meta ? meta.total : 0;
        if (!phaseChanged && done !== total && now - lastPost < PROGRESS_THROTTLE_MS) return;
        lastPost = now;
        lastPhase = phase;
        figma.ui.postMessage(withRunId({
          type: "progress",
          done,
          total,
          ...(phase ? { phase } : {}),
          ...(meta && typeof meta.weightDone === "number" ? { weightDone: meta.weightDone } : {}),
          ...(meta && typeof meta.weightTotal === "number" ? { weightTotal: meta.weightTotal } : {}),
        }, clientRunId));
      },
      onSnapshot: (b64, width, height, meta) => {
        if (isRunCancelled()) return;
        try {
          figma.ui.postMessage(withRunId({
            type: "snapshot",
            b64,
            width,
            height,
            ...(meta && typeof meta.index === "number" ? { index: meta.index, total: meta.total } : {}),
          }, clientRunId));
        } catch (e) {
          reportError("snapshot", e);
        }
      },
    });
    if (isRunCancelled()) return;
    figma.ui.postMessage(withRunId({ type: "doc", ok: true, value }, clientRunId));
  } catch (e) {
    if (e && e.cancelled) {
      if (runId === activeExportId) figma.ui.postMessage(withRunId({ type: "cancelled" }, clientRunId));
      return;
    }
    if (isRunCancelled()) return;
    figma.ui.postMessage(withRunId({ type: "doc", ok: false, error: String((e && e.stack) || e) }, clientRunId));
  }
};

postSelection();
