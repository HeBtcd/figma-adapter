import { b64ToBytes } from "./zip.js";

const FIGMA = /\(figma\)([A-Za-z0-9+/=]+)\(\/figma\)/;
const META = /\(figmeta\)([A-Za-z0-9+/=]+)\(\/figmeta\)/;

const FILE_URL = /figma\.com\/(?:design|file|board|slides|proto)\/([A-Za-z0-9]{10,40})/;
export function fileKeyOf(text) {
  const m = FILE_URL.exec(String(text ?? ""));
  return m ? m[1] : null;
}

export function nodeIdsOf(selectedNodeData) {
  const ids = String(selectedNodeData ?? "")
    .split(",")
    .map((s) => s.split("|")[0].trim())
    .filter(Boolean);
  return [...new Set(ids)];
}

export function parsePaste(html, { includeFig = false } = {}) {
  if (!html) return { k: "ignored", why: "no-html" };
  const figma = FIGMA.exec(html);
  const meta = META.exec(html);
  if (!figma) return { k: "ignored", why: "no-figma" };
  if (!meta) return { k: "ignored", why: "no-figmeta" };

  if (!figma[1].length) return { k: "ignored", why: "empty-figma" };
  let fig;
  if (includeFig) {
    try {
      fig = b64ToBytes(figma[1]);
    } catch {
      return { k: "ignored", why: "bad-figma" };
    }
    if (!fig.length) return { k: "ignored", why: "empty-figma" };
  }
  let envelope;
  try {
    envelope = JSON.parse(new TextDecoder().decode(b64ToBytes(meta[1])));
  } catch {
    return { k: "ignored", why: "bad-figmeta" };
  }

  return {
    k: "copied",
    ...(includeFig ? { fig } : {}),
    nodeIds: nodeIdsOf(envelope.selectedNodeData),
  };
}
