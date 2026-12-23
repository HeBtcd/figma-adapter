export const IMAGE_UNIT_WEIGHT = 0.2;

/**
 * @typedef {Object} ExportPayload
 * @property {string[]=} nodeIds
 * @property {string=} nodeId
 * @property {string|null=} fileKey
 * @property {"document"|"page"|"selection"=} scope
 * @property {boolean=} disableRaster
 * @property {boolean=} disableImages
 * @property {boolean=} includeAbsoluteBounds
 * @property {boolean=} expandInstances
 * @property {string[]=} pluginNamespaces
 */

/**
 * @typedef {Object} ProgressMeta
 * @property {string=} phase
 * @property {number} done
 * @property {number} total
 * @property {number=} weightDone
 * @property {number=} weightTotal
 * @property {string=} label
 */

/**
 * @typedef {Object} SnapshotMeta
 * @property {number} index
 * @property {number} total
 */

/**
 * @typedef {Object} LayerRef
 * @property {string} id
 * @property {string} name
 * @property {string=} page
 */

/**
 * @typedef {{ type: "cancel", runId?: number|null }
 *   | { type: "scan-tick", tick: number }
 *   | { type: "focus-node", id: string }
 *   | { type: "resolve-nodes", nodeIds: string[] }
 *   | { type: "resize", height: number }
 *   | { type: "notify", text?: string, error?: string }
 *   | { type: "export", runId?: number|null, nodeIds?: string[], fileKey?: string|null, scope?: "document"|"page"|"selection" }} UiToHostMessage
 */

/**
 * @typedef {{ type: "selection", nodes: LayerRef[] }
 *   | { type: "scan-tick", tick: number }
 *   | { type: "resolved-nodes", nodes: LayerRef[] }
 *   | { type: "progress", runId?: number|null, phase?: string, done: number, total: number, weightDone?: number, weightTotal?: number }
 *   | { type: "snapshot", runId?: number|null, b64: string, width: number, height: number, index?: number, total?: number }
 *   | { type: "image", runId?: number|null, path: string, b64: string }
 *   | { type: "doc", runId?: number|null, ok: true, value: DesignDoc }
 *   | { type: "doc", runId?: number|null, ok: false, error: string }
 *   | { type: "cancelled", runId?: number|null }} HostToUiMessage
 */

/**
 * @typedef {Object} DesignDoc
 * @property {string} name
 * @property {{ id: string, type: "DOCUMENT", name: string, children: unknown[] }} document
 * @property {Record<string, string>} images
 * @property {Record<string, string>=} rasters
 * @property {Array<{ id: string, member: string, reason: string, detail?: string }>=} unsupported
 * @property {{ kind: "plugin", fileKey: string|null, fileKeySource: string, capturedAt: string, editorType: string|null, rootName: string|null, scope: string, selection: string[], masters: string[], previews: Record<string, string>, pages?: Array<{ id: string, name: string }>, metaErrors?: Record<string, string> }} _origin
 */

const SCOPES = new Set(["document", "page", "selection"]);

function isPlainRecord(v) {
  return Boolean(v) && typeof v === "object" && !Array.isArray(v);
}

function assertOptionalRunId(raw, label) {
  if (raw.runId === undefined || raw.runId === null) return undefined;
  if (typeof raw.runId !== "number" || !Number.isFinite(raw.runId)) {
    throw new TypeError(`${label}: runId must be a finite number`);
  }
  return raw.runId;
}

function assertStringArray(arr, label) {
  if (!Array.isArray(arr)) throw new TypeError(`${label}: expected string[]`);
  for (let i = 0; i < arr.length; i += 1) {
    if (typeof arr[i] !== "string") throw new TypeError(`${label}[${i}]: expected string`);
  }
  return arr;
}

function parseLayerRefs(arr, label) {
  if (!Array.isArray(arr)) throw new TypeError(`${label}: nodes must be an array`);
  return arr.map((item, i) => {
    if (!isPlainRecord(item) || typeof item.id !== "string" || typeof item.name !== "string") {
      throw new TypeError(`${label}.nodes[${i}]: expected { id: string, name: string }`);
    }
    if (item.page !== undefined && typeof item.page !== "string") {
      throw new TypeError(`${label}.nodes[${i}].page: expected string`);
    }
    return item.page !== undefined ? { id: item.id, name: item.name, page: item.page } : { id: item.id, name: item.name };
  });
}

function scanTick(raw) {
  if (!Number.isSafeInteger(raw.tick) || raw.tick <= 0) throw new TypeError("scan-tick: bad tick");
  return { type: "scan-tick", tick: raw.tick };
}

/** @param {unknown} raw @returns {UiToHostMessage|null} */
export function parseUiMessage(raw) {
  if (raw == null) return null;
  if (!isPlainRecord(raw) || typeof raw.type !== "string") {
    throw new TypeError("UiToHostMessage: expected object with string type");
  }
  switch (raw.type) {
    case "scan-tick": return scanTick(raw);
    case "cancel": {
      const runId = assertOptionalRunId(raw, "cancel");
      return runId !== undefined ? { type: "cancel", runId } : { type: "cancel" };
    }
    case "focus-node": {
      if (typeof raw.id !== "string" || raw.id.length === 0) {
        throw new TypeError("focus-node: id must be a non-empty string");
      }
      return { type: "focus-node", id: raw.id };
    }
    case "resolve-nodes":
      return { type: "resolve-nodes", nodeIds: assertStringArray(raw.nodeIds, "resolve-nodes.nodeIds") };
    case "resize": {
      if (typeof raw.height !== "number" || !Number.isFinite(raw.height)) {
        throw new TypeError("resize: height must be a finite number");
      }
      return { type: "resize", height: raw.height };
    }
    case "notify": {
      if (raw.text !== undefined && typeof raw.text !== "string") {
        throw new TypeError("notify: text must be a string");
      }
      if (raw.error !== undefined && typeof raw.error !== "string") {
        throw new TypeError("notify: error must be a string");
      }
      if (typeof raw.text !== "string" && typeof raw.error !== "string") {
        throw new TypeError("notify: text or error string is required");
      }
      const out = { type: "notify" };
      if (typeof raw.text === "string") out.text = raw.text;
      if (typeof raw.error === "string") out.error = raw.error;
      return out;
    }
    case "export": {
      const runId = assertOptionalRunId(raw, "export");
      const out = { type: "export" };
      if (runId !== undefined) out.runId = runId;
      if (raw.nodeIds !== undefined) out.nodeIds = assertStringArray(raw.nodeIds, "export.nodeIds");
      if (raw.fileKey !== undefined && raw.fileKey !== null) {
        if (typeof raw.fileKey !== "string") throw new TypeError("export: fileKey must be string or null");
        out.fileKey = raw.fileKey;
      } else if (raw.fileKey === null) {
        out.fileKey = null;
      }
      if (raw.scope !== undefined) {
        if (typeof raw.scope !== "string" || !SCOPES.has(raw.scope)) {
          throw new TypeError("export: scope must be document, page, or selection");
        }
        out.scope = raw.scope;
      }
      return out;
    }
    default:
      throw new TypeError(`UiToHostMessage: unknown type ${JSON.stringify(raw.type)}`);
  }
}

/** @param {unknown} raw @returns {HostToUiMessage|null} */
export function parseHostMessage(raw) {
  if (raw == null) return null;
  if (!isPlainRecord(raw) || typeof raw.type !== "string") {
    throw new TypeError("HostToUiMessage: expected object with string type");
  }
  switch (raw.type) {
    case "scan-tick": return scanTick(raw);
    case "selection":
      return { type: "selection", nodes: parseLayerRefs(raw.nodes, "selection") };
    case "resolved-nodes":
      return { type: "resolved-nodes", nodes: parseLayerRefs(raw.nodes, "resolved-nodes") };
    case "cancelled": {
      const runId = assertOptionalRunId(raw, "cancelled");
      return runId !== undefined ? { type: "cancelled", runId } : { type: "cancelled" };
    }
    case "progress": {
      const runId = assertOptionalRunId(raw, "progress");
      if (typeof raw.done !== "number" || !Number.isFinite(raw.done)) {
        throw new TypeError("progress: done must be a finite number");
      }
      if (typeof raw.total !== "number" || !Number.isFinite(raw.total)) {
        throw new TypeError("progress: total must be a finite number");
      }
      if (raw.phase !== undefined && typeof raw.phase !== "string") {
        throw new TypeError("progress: phase must be a string");
      }
      if (raw.weightDone !== undefined && (typeof raw.weightDone !== "number" || !Number.isFinite(raw.weightDone))) {
        throw new TypeError("progress: weightDone must be a finite number");
      }
      if (raw.weightTotal !== undefined && (typeof raw.weightTotal !== "number" || !Number.isFinite(raw.weightTotal))) {
        throw new TypeError("progress: weightTotal must be a finite number");
      }
      const out = { type: "progress", done: raw.done, total: raw.total };
      if (runId !== undefined) out.runId = runId;
      if (raw.phase !== undefined) out.phase = raw.phase;
      if (raw.weightDone !== undefined) out.weightDone = raw.weightDone;
      if (raw.weightTotal !== undefined) out.weightTotal = raw.weightTotal;
      return out;
    }
    case "snapshot": {
      const runId = assertOptionalRunId(raw, "snapshot");
      if (typeof raw.b64 !== "string") throw new TypeError("snapshot: b64 must be a string");
      if (typeof raw.width !== "number" || !Number.isFinite(raw.width)) {
        throw new TypeError("snapshot: width must be a finite number");
      }
      if (typeof raw.height !== "number" || !Number.isFinite(raw.height)) {
        throw new TypeError("snapshot: height must be a finite number");
      }
      if (raw.index !== undefined && (typeof raw.index !== "number" || !Number.isFinite(raw.index))) {
        throw new TypeError("snapshot: index must be a finite number");
      }
      if (raw.total !== undefined && (typeof raw.total !== "number" || !Number.isFinite(raw.total))) {
        throw new TypeError("snapshot: total must be a finite number");
      }
      const out = { type: "snapshot", b64: raw.b64, width: raw.width, height: raw.height };
      if (runId !== undefined) out.runId = runId;
      if (raw.index !== undefined) out.index = raw.index;
      if (raw.total !== undefined) out.total = raw.total;
      return out;
    }
    case "image": {
      const runId = assertOptionalRunId(raw, "image");
      if (typeof raw.path !== "string" || !raw.path) throw new TypeError("image: path must be a non-empty string");
      if (typeof raw.b64 !== "string") throw new TypeError("image: b64 must be a string");
      const out = { type: "image", path: raw.path, b64: raw.b64 };
      if (runId !== undefined) out.runId = runId;
      return out;
    }
    case "doc": {
      const runId = assertOptionalRunId(raw, "doc");
      if (typeof raw.ok !== "boolean") throw new TypeError("doc: ok must be a boolean");
      if (raw.ok) {
        assertDesignDocContract(raw.value);
        const out = { type: "doc", ok: true, value: raw.value };
        if (runId !== undefined) out.runId = runId;
        return out;
      }
      if (typeof raw.error !== "string") throw new TypeError("doc: error must be a string when ok is false");
      const out = { type: "doc", ok: false, error: raw.error };
      if (runId !== undefined) out.runId = runId;
      return out;
    }
    default:
      throw new TypeError(`HostToUiMessage: unknown type ${JSON.stringify(raw.type)}`);
  }
}

/** @param {unknown} doc @returns {DesignDoc} */
export function assertDesignDocContract(doc) {
  if (!isPlainRecord(doc)) throw new TypeError("DesignDoc: expected object");
  if (typeof doc.name !== "string") throw new TypeError("DesignDoc: name must be a string");
  if (!isPlainRecord(doc.document) || doc.document.type !== "DOCUMENT" || !Array.isArray(doc.document.children)) {
    throw new TypeError("DesignDoc: document must have type \"DOCUMENT\" and children array");
  }
  if (!isPlainRecord(doc.images)) throw new TypeError("DesignDoc: images must be an object");
  if (!isPlainRecord(doc._origin) || doc._origin.kind !== "plugin" || !Array.isArray(doc._origin.selection)) {
    throw new TypeError("DesignDoc: _origin must have kind \"plugin\" and selection array");
  }
  return /** @type {DesignDoc} */ (doc);
}
