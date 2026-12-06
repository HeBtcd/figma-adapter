import { inflateRawSync, zstdDecompressSync } from "node:zlib";
import { parseFig, extractFigZipEntry } from "figma-format/fig";
import { decodeKiwiSchema, decodeKiwiMessage } from "figma-format/kiwi";

const CMD_CLOSE = 0;
const CMD_MOVE_TO = 1;
const CMD_LINE_TO = 2;
const CMD_CUBIC_TO = 4;

export function nodeId(node) {
  if (!node?.guid) return null;
  return `${node.guid.sessionID}:${node.guid.localID}`;
}

function decompressChunk(bytes, label) {
  if (bytes.length >= 4 && bytes[0] === 0x28 && bytes[1] === 0xb5 && bytes[2] === 0x2f && bytes[3] === 0xfd) {
    return new Uint8Array(zstdDecompressSync(bytes));
  }
  try {
    return new Uint8Array(inflateRawSync(bytes));
  } catch (err) {
    throw new Error(`${label} decompression failed: ${err.message}`);
  }
}

export function decodeSchemaChunk(compressedBytes) {
  const raw = decompressChunk(compressedBytes, "schemaChunk");
  const res = decodeKiwiSchema(raw);
  if (!res.ok) throw new Error(res.error?.message ?? "schema decode failed");
  return res.value;
}

export function parseFigWithFormat(figBytes) {
  const bytes = figBytes instanceof Uint8Array ? figBytes : new Uint8Array(figBytes);
  const parsed = parseFig(bytes, { includeChunkBytes: true });
  if (!parsed.ok) throw new Error(parsed.error?.message ?? "fig container parse failed");
  const info = parsed.value;
  const isZip = info.container === "zip";
  const kiwi = isZip ? info.kiwi : info;
  if (!kiwi || !Array.isArray(kiwi.chunks) || kiwi.chunks.length < 2) {
    throw new Error("fig stream missing expected schema and message chunks");
  }

  const chunk0 = kiwi.chunks[0].bytes;
  const chunk1 = kiwi.chunks[1].bytes;
  const schema = decodeSchemaChunk(chunk0);
  const msgBytes = decompressChunk(chunk1, "messageChunk");
  const msgRes = decodeKiwiMessage(schema, msgBytes, { rootType: "Message" });
  if (!msgRes.ok) throw new Error(msgRes.error?.message ?? "kiwi message decode failed");

  const message = msgRes.value.data;
  const nodes = message.nodeChanges ?? [];
  const nodeMap = new Map();
  const childrenMap = new Map();
  for (const n of nodes) {
    const id = nodeId(n);
    if (id) nodeMap.set(id, n);
  }
  for (const n of nodes) {
    if (!n.parentIndex?.guid) continue;
    const pid = `${n.parentIndex.guid.sessionID}:${n.parentIndex.guid.localID}`;
    if (!childrenMap.has(pid)) childrenMap.set(pid, []);
    childrenMap.get(pid).push(n);
  }

  let meta;
  let metaError;
  let thumbnail;
  const images = new Map();
  if (isZip) {
    for (const entry of info.entries ?? []) {
      if (entry.path.endsWith("meta.json")) {
        try {
          meta = JSON.parse(new TextDecoder().decode(extractFigZipEntry(bytes, entry.path)));
        } catch (err) {
          metaError = String(err?.message || err);
        }
      } else if (entry.path.endsWith("thumbnail.png")) {
        thumbnail = extractFigZipEntry(bytes, entry.path);
      } else if (entry.path.includes("images/") && entry.path !== "images/") {
        const filename = entry.path.split("/").pop();
        if (filename) images.set(filename, extractFigZipEntry(bytes, entry.path));
      }
    }
  }

  return {
    header: { prelude: kiwi.magic, version: kiwi.version },
    nodes,
    nodeMap,
    childrenMap,
    schema,
    rawChunks: kiwi.chunks.map((c) => c.bytes),
    message,
    images,
    meta,
    ...(metaError ? { metaError } : {}),
    thumbnail,
  };
}

function roundPathNumber(n, decimals = 2) {
  const factor = 10 ** decimals;
  return Math.round(n * factor) / factor;
}

function getBlobBytes(doc, blobIndex) {
  if (blobIndex == null || blobIndex < 0) return null;
  const blob = doc.message?.blobs?.[blobIndex];
  if (!blob) return null;
  if (blob instanceof Uint8Array) return blob;
  if (blob.bytes instanceof Uint8Array) return blob.bytes;
  if (Array.isArray(blob.bytes)) return Uint8Array.from(blob.bytes);
  if (blob.bytes && typeof blob.bytes === "object") {
    const values = Object.values(blob.bytes);
    if (values.every((v) => typeof v === "number")) return Uint8Array.from(values);
  }
  return null;
}

export function geometryBlobToSVGPath(blob) {
  if (!blob?.length) return "";
  const view = new DataView(blob.buffer, blob.byteOffset, blob.byteLength);
  let offset = 0;
  const parts = [];
  const canRead = (byteLength) => offset + byteLength <= blob.length;
  while (offset < blob.length) {
    const cmd = blob[offset++];
    switch (cmd) {
      case CMD_CLOSE:
        parts.push("Z");
        break;
      case CMD_MOVE_TO: {
        if (!canRead(8)) return parts.join("");
        parts.push(`M${roundPathNumber(view.getFloat32(offset, true))} ${roundPathNumber(view.getFloat32(offset + 4, true))}`);
        offset += 8;
        break;
      }
      case CMD_LINE_TO: {
        if (!canRead(8)) return parts.join("");
        parts.push(`L${roundPathNumber(view.getFloat32(offset, true))} ${roundPathNumber(view.getFloat32(offset + 4, true))}`);
        offset += 8;
        break;
      }
      case CMD_CUBIC_TO: {
        if (!canRead(24)) return parts.join("");
        const x1 = roundPathNumber(view.getFloat32(offset, true));
        const y1 = roundPathNumber(view.getFloat32(offset + 4, true));
        const x2 = roundPathNumber(view.getFloat32(offset + 8, true));
        const y2 = roundPathNumber(view.getFloat32(offset + 12, true));
        const x = roundPathNumber(view.getFloat32(offset + 16, true));
        const y = roundPathNumber(view.getFloat32(offset + 20, true));
        offset += 24;
        parts.push(`C${x1} ${y1} ${x2} ${y2} ${x} ${y}`);
        break;
      }
      default:
        return parts.join("");
    }
  }
  return parts.join("");
}

function resolveFillPaints(node, styleID) {
  if (!styleID) return node.fillPaints;
  const table = Array.isArray(node.vectorData?.styleOverrideTable) ? node.vectorData.styleOverrideTable : [];
  const override = table.find((entry) => entry?.styleID === styleID);
  if (!override || !("fillPaints" in override)) return node.fillPaints;
  return override.fillPaints;
}

function resolveGeometry(doc, node, geometry, kind) {
  if (!Array.isArray(geometry) || geometry.length === 0) return [];
  const out = [];
  for (const entry of geometry) {
    if (typeof entry?.commandsBlob !== "number") continue;
    const bytes = getBlobBytes(doc, entry.commandsBlob);
    if (!bytes) continue;
    const svgPath = geometryBlobToSVGPath(bytes);
    if (!svgPath) continue;
    out.push({
      blobIndex: entry.commandsBlob,
      commandsBlob: bytes,
      svgPath,
      windingRule: entry.windingRule,
      styleID: entry.styleID || 0,
      paints: kind === "fill" ? resolveFillPaints(node, entry.styleID || 0) : node.strokePaints,
    });
  }
  return out;
}

export function resolveVectorNodePaths(doc, node) {
  return {
    fill: resolveGeometry(doc, node, node.fillGeometry, "fill"),
    stroke: resolveGeometry(doc, node, node.strokeGeometry, "stroke"),
  };
}
