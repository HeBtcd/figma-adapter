import * as zlib from "node:zlib";
import { execFileSync } from "node:child_process";
import { parseFig, extractFigZipEntry } from "figma-format/fig";
import { decodeKiwiSchema, decodeKiwiMessage } from "figma-format/kiwi";

const CMD_CLOSE = 0;
const CMD_MOVE_TO = 1;
const CMD_LINE_TO = 2;
const CMD_QUAD_TO = 3;
const CMD_CUBIC_TO = 4;

export function nodeId(node) {
  if (!node?.guid) return null;
  return `${node.guid.sessionID}:${node.guid.localID}`;
}

function decompressZstdFallback(bytes, label) {
  const candidates = process.platform === "win32"
    ? ["zstd", "C:\\msys64\\usr\\bin\\zstd.exe", "C:\\msys64\\ucrt64\\bin\\zstd.exe"]
    : ["zstd"];
  for (const bin of candidates) {
    try {
      const out = execFileSync(bin, ["-dc"], { input: Buffer.from(bytes), stdio: ["pipe", "pipe", "pipe"], maxBuffer: 256 * 1024 * 1024 });
      return new Uint8Array(out.buffer, out.byteOffset, out.byteLength);
    } catch (err) {
      if (err?.code === "ENOENT") continue;
      throw new Error(`${label} zstd decompression failed via ${bin}: ${err.message}`);
    }
  }
  throw new Error(`${label} uses zstd compression which requires Node >=22.15.0 or zstd CLI (current: ${process.version})`);
}

function decompressChunk(bytes, label) {
  if (bytes.length >= 4 && bytes[0] === 0x28 && bytes[1] === 0xb5 && bytes[2] === 0x2f && bytes[3] === 0xfd) {
    if (typeof zlib.zstdDecompressSync === "function") {
      return new Uint8Array(zlib.zstdDecompressSync(bytes));
    }
    return decompressZstdFallback(bytes, label);
  }
  try {
    return new Uint8Array(zlib.inflateRawSync(bytes));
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

function roundPathNumber(n, decimals = 4) {
  const factor = 10 ** decimals;
  return Math.round(n * factor) / factor;
}

export function coerceBlobBytes(blob) {
  if (!blob) return null;
  if (blob instanceof Uint8Array) return blob;
  if (blob.bytes instanceof Uint8Array) return blob.bytes;
  if (Array.isArray(blob.bytes)) return Uint8Array.from(blob.bytes);
  if (Array.isArray(blob)) return Uint8Array.from(blob);
  if (blob.bytes && typeof blob.bytes === "object") {
    const entries = Object.entries(blob.bytes)
      .filter(([k, v]) => /^\d+$/.test(k) && typeof v === "number")
      .sort((a, b) => Number(a[0]) - Number(b[0]));
    if (entries.length === Object.keys(blob.bytes).length) {
      return Uint8Array.from(entries.map(([, v]) => v));
    }
  }
  return null;
}

export function getBlobBytes(doc, blobIndex) {
  if (blobIndex == null || blobIndex < 0) return null;
  return coerceBlobBytes(doc.message?.blobs?.[blobIndex]);
}

export function geometryBlobToSVGPath(blob) {
  if (!blob?.length) return "";
  const view = new DataView(blob.buffer, blob.byteOffset, blob.byteLength);
  let offset = 0;
  const parts = [];
  const needBytes = (byteLength, name) => {
    if (offset + byteLength > blob.length) {
      throw new Error(`truncated ${name} path command at offset ${offset - 1}: need ${byteLength} byte(s), have ${blob.length - offset}`);
    }
  };
  while (offset < blob.length) {
    const cmd = blob[offset++];
    switch (cmd) {
      case CMD_CLOSE:
        parts.push("Z");
        break;
      case CMD_MOVE_TO: {
        needBytes(8, "MOVE_TO");
        parts.push(`M${roundPathNumber(view.getFloat32(offset, true))} ${roundPathNumber(view.getFloat32(offset + 4, true))}`);
        offset += 8;
        break;
      }
      case CMD_LINE_TO: {
        needBytes(8, "LINE_TO");
        parts.push(`L${roundPathNumber(view.getFloat32(offset, true))} ${roundPathNumber(view.getFloat32(offset + 4, true))}`);
        offset += 8;
        break;
      }
      case CMD_QUAD_TO: {
        needBytes(16, "QUAD_TO");
        const cx = roundPathNumber(view.getFloat32(offset, true));
        const cy = roundPathNumber(view.getFloat32(offset + 4, true));
        const x = roundPathNumber(view.getFloat32(offset + 8, true));
        const y = roundPathNumber(view.getFloat32(offset + 12, true));
        offset += 16;
        parts.push(`Q${cx} ${cy} ${x} ${y}`);
        break;
      }
      case CMD_CUBIC_TO: {
        needBytes(24, "CUBIC_TO");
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
        throw new Error(`unknown path command ${cmd} at offset ${offset - 1}`);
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

export function resolveGeometry(doc, node, geometry, kind, errors = null) {
  if (!Array.isArray(geometry) || geometry.length === 0) return [];
  const out = [];
  for (const entry of geometry) {
    if (entry && typeof entry.path === "string") {
      out.push({
        svgPath: entry.path,
        windingRule: entry.windingRule === "EVENODD" || entry.windingRule === "ODD" ? "ODD" : "NONZERO",
        styleID: entry.overrideID ?? entry.styleID ?? 0,
        paints: kind === "fill" ? resolveFillPaints(node ?? {}, entry.overrideID ?? entry.styleID ?? 0) : node?.strokePaints,
      });
      continue;
    }
    if (typeof entry?.commandsBlob !== "number") continue;
    const bytes = getBlobBytes(doc, entry.commandsBlob);
    if (!bytes) {
      if (errors) errors.push({ blobIndex: entry.commandsBlob, kind, error: "missing commandsBlob bytes" });
      continue;
    }
    let svgPath;
    try {
      svgPath = geometryBlobToSVGPath(bytes);
    } catch (err) {
      if (errors) errors.push({ blobIndex: entry.commandsBlob, kind, error: String(err?.message || err) });
      continue;
    }
    if (!svgPath) continue;
    out.push({
      blobIndex: entry.commandsBlob,
      commandsBlob: bytes,
      svgPath,
      windingRule: entry.windingRule,
      styleID: entry.styleID || 0,
      paints: kind === "fill" ? resolveFillPaints(node ?? {}, entry.styleID || 0) : node?.strokePaints,
    });
  }
  return out;
}

export function resolveVectorNodePaths(doc, node) {
  const errors = [];
  return {
    fill: resolveGeometry(doc, node, node.fillGeometry, "fill", errors),
    stroke: resolveGeometry(doc, node, node.strokeGeometry, "stroke", errors),
    errors,
  };
}
