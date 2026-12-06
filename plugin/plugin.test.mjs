import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { extractFigZipEntry, parseFig } from "figma-format/fig";
import { zipStore, b64ToBytes } from "./src/zip.js";
import { parsePaste, fileKeyOf } from "./src/paste.js";
import { initial, reduce, chrome, percent } from "./src/panel.js";

const here = dirname(fileURLToPath(import.meta.url));
const exportDocSource = readFileSync(join(here, "src", "export-doc.mjs"), "utf8");

function createPluginEnv({ cloneShouldThrow = true } = {}) {
  const mixed = Symbol("figma.mixed");
  const images = new Map();
  const nodesById = new Map();

  const wireNode = (n) => {
    nodesById.set(n.id, n);
    n.findAll = (pred) => {
      const out = [];
      for (const c of n.children ?? []) {
        if (pred(c)) out.push(c);
        out.push(...c.findAll(pred));
      }
      return out;
    };
    n.findOne = (pred) => {
      for (const c of n.children ?? []) {
        if (pred(c)) return c;
        const hit = c.findOne(pred);
        if (hit) return hit;
      }
      return null;
    };
    if (cloneShouldThrow) {
      n.clone = () => {
        throw new Error("n.clone() must never be called during read-only export");
      };
    }
    for (const c of n.children ?? []) {
      c.parent = n;
      wireNode(c);
    }
    return n;
  };

  const ident = [[1, 0, 0], [0, 1, 0]];
  const masterChildVec = wireNode({
    id: "20:2",
    type: "VECTOR",
    name: "Glyph",
    width: 16,
    height: 16,
    relativeTransform: [[1, 0, 2], [0, 1, 2]],
    absoluteTransform: [[1, 0, 2], [0, 1, 2]],
    fills: [{ type: "SOLID", color: { r: 0, g: 0, b: 0, a: 1 }, visible: true }],
    strokes: [],
    strokeWeight: 1,
    strokeMiterLimit: 45,
    vectorPaths: [{ data: "M0 0L16 16Z", windingRule: "ODD" }],
    vectorNetwork: { vertices: [{ x: 0, y: 0 }, { x: 16, y: 16 }], segments: [{ start: 0, end: 1 }] },
    exportAsync: async () => Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 1, 2, 3, 4]),
  });
  const masterComp = wireNode({
    id: "20:1",
    type: "COMPONENT",
    name: "State=On",
    key: "comp-key-1",
    width: 24,
    height: 24,
    relativeTransform: ident,
    absoluteTransform: ident,
    fills: [],
    strokes: [],
    componentPropertyDefinitions: {
      "Label#20:9": { type: "TEXT", defaultValue: "Ok" },
    },
    children: [masterChildVec],
    exportAsync: async () => Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 9, 9, 9, 9]),
  });
  const compSet = wireNode({
    id: "20:0",
    type: "COMPONENT_SET",
    name: "IconSet",
    key: "set-key-1",
    width: 40,
    height: 40,
    relativeTransform: ident,
    absoluteTransform: ident,
    children: [masterComp],
  });

  const textNode = wireNode({
    id: "10:1",
    type: "TEXT",
    name: "RichText",
    width: 120,
    height: 30,
    relativeTransform: [[1, 0, 10], [0, 1, 20]],
    absoluteTransform: [[1, 0, 10], [0, 1, 20]],
    characters: "Hello\nWorld",
    fontName: mixed,
    fontSize: 16,
    lineHeight: { unit: "AUTO" },
    letterSpacing: { value: 1, unit: "PIXELS" },
    textCase: "ORIGINAL",
    textAlignHorizontal: "LEFT",
    textAlignVertical: "TOP",
    textAutoResize: "WIDTH_AND_HEIGHT",
    fills: [{ type: "GRADIENT_LINEAR", visible: true, gradientStops: [{ position: 0, color: { r: 1, g: 0, b: 0, a: 1 } }], gradientTransform: ident }],
    strokes: [],
    effects: [{ type: "LAYER_BLUR", radius: 4, visible: true }],
    componentPropertyReferences: { characters: "Label#20:9" },
    getStyledTextSegments: () => [
      { start: 0, end: 5, fontName: { family: "Inter", style: "Bold" } },
      { start: 5, end: 11, fontName: { family: "Inter", style: "Regular" } },
    ],
  });

  const boolXor = wireNode({
    id: "10:2",
    type: "BOOLEAN_OPERATION",
    name: "ExcludeOp",
    booleanOperation: "EXCLUDE",
    width: 30,
    height: 30,
    relativeTransform: ident,
    absoluteTransform: ident,
    fills: [{ type: "IMAGE", imageHash: "img-ok", scaleMode: "FILL", visible: true }],
    strokes: [],
    vectorPaths: [{ data: "M0 0L30 0L30 30Z", windingRule: "NONZERO" }],
    children: [
      wireNode({ id: "10:21", type: "RECTANGLE", name: "A", width: 30, height: 30, relativeTransform: ident, absoluteTransform: ident }),
    ],
    exportAsync: async () => Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 5, 5, 5, 5]),
  });

  const singularParent = wireNode({
    id: "10:3",
    type: "FRAME",
    name: "SingularFrame",
    width: 100,
    height: 100,
    relativeTransform: ident,
    absoluteTransform: [[0, 0, 50], [0, 0, 60]],
    cornerRadius: 8,
    layoutMode: "HORIZONTAL",
    layoutWrap: "WRAP",
    counterAxisSpacing: 6,
    itemSpacing: 8,
    fills: [{ type: "SOLID", color: { r: 1, g: 1, b: 1, a: 1 }, visible: true }],
    strokes: [],
    constrainProportions: true,
    children: [
      wireNode({
        id: "10:31",
        type: "RECTANGLE",
        name: "ChildUnderSingular",
        width: 20,
        height: 20,
        relativeTransform: [[1, 0, 7], [0, 1, 9]],
        absoluteTransform: [[1, 0, 7], [0, 1, 9]],
        layoutPositioning: "ABSOLUTE",
        cornerSmoothing: 0.6,
        fills: [],
        strokes: [],
      }),
    ],
  });

  const instNode = wireNode({
    id: "10:4",
    type: "INSTANCE",
    name: "ChipInst",
    width: 24,
    height: 24,
    relativeTransform: ident,
    absoluteTransform: ident,
    getMainComponentAsync: async () => masterComp,
    children: [
      wireNode({
        id: "I10:4;90:1",
        type: "VECTOR",
        name: "Glyph",
        width: 16,
        height: 16,
        relativeTransform: [[1, 0, 2], [0, 1, 2]],
        absoluteTransform: [[1, 0, 2], [0, 1, 2]],
        fills: [{ type: "SOLID", color: { r: 0, g: 1, b: 0, a: 1 }, visible: true }],
        strokes: [],
        vectorPaths: [{ data: "M0 0L16 16Z", windingRule: "ODD" }],
      }),
    ],
  });

  const brokenInst = wireNode({
    id: "10:5",
    type: "INSTANCE",
    name: "MissingMasterInst",
    width: 20,
    height: 20,
    relativeTransform: ident,
    absoluteTransform: ident,
    getMainComponentAsync: async () => null,
    children: [],
  });

  const brokenVec = wireNode({
    id: "10:6",
    type: "VECTOR",
    name: "BrokenVec",
    width: 10,
    height: 10,
    relativeTransform: ident,
    absoluteTransform: ident,
    fills: [{ type: "IMAGE", imageHash: "img-missing", scaleMode: "FILL", visible: true }],
    strokes: [],
    get vectorPaths() {
      throw new Error("vectorPaths unavailable");
    },
    exportAsync: async () => {
      throw new Error("raster export failed");
    },
  });

  const page = wireNode({
    id: "0:1",
    type: "PAGE",
    name: "Page 1",
    children: [textNode, boolXor, singularParent, instNode, brokenInst, brokenVec],
    selection: [textNode, boolXor, singularParent, instNode, brokenInst, brokenVec],
  });

  const compPage = wireNode({
    id: "0:2",
    type: "PAGE",
    name: "Library",
    children: [compSet],
    loadAsync: async () => {},
  });

  images.set("img-ok", {
    getBytesAsync: async () => Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  });

  const figma = {
    fileKey: "plugin-fk-1",
    editorType: "figma",
    mixed,
    root: { name: "TestDoc", children: [page, compPage] },
    currentPage: page,
    getNodeByIdAsync: async (id) => nodesById.get(id) ?? null,
    getImageByHash: (h) => images.get(h) ?? null,
    base64Encode: (bytes) => Buffer.from(bytes).toString("base64"),
  };

  return { figma, singularParent };
}

test("plugin/src/export-doc.mjs exports canonical design.json without clone(), NaN, fabrication, or lose() crashes", async () => {
  const { figma } = createPluginEnv({ cloneShouldThrow: true });
  const sandbox = { globalThis: {} };
  sandbox.globalThis = sandbox;
  vm.runInNewContext(exportDocSource, sandbox);
  const doc = JSON.parse(JSON.stringify(await sandbox.globalThis.__rtJob(figma, {})));

  assert.equal(doc._origin.kind, "plugin");
  assert.equal(doc._origin.fileKey, "plugin-fk-1");

  const page = doc.document.children[0];
  const text = page.children.find((n) => n.id === "10:1");
  assert.deepEqual(text.textData, { characters: "Hello\nWorld" });
  assert.equal(text.textData.lines, undefined);
  assert.equal(text.fontName.postscript, undefined);
  assert.deepEqual(text.lineHeight, { units: "AUTO" });
  assert.equal(text.effects[0].type, "LAYER_BLUR");
  assert.equal(text.effects[0].blendMode, undefined);
  assert.equal(text.effects[0].showShadowBehindNode, undefined);
  assert.ok(Array.isArray(text.fillPaints[0].gradientStops));
  assert.ok(text.fillPaints[0].gradientTransform);

  const boolXor = page.children.find((n) => n.id === "10:2");
  assert.equal(boolXor.booleanOperation, "EXCLUDE");
  assert.equal(boolXor.fillGeometry[0].overrideID, undefined);
  assert.ok(doc.rasters["10:2"], "BOOLEAN_OPERATION rasterized read-only without cloning");

  const singular = page.children.find((n) => n.id === "10:3");
  const child = singular.children[0];
  assert.equal(child.layoutPositioning, "ABSOLUTE");
  assert.equal(child.cornerSmoothing, 0.6);
  assert.ok(Number.isFinite(child.transform.m02));
  assert.ok(doc.unsupported.some((u) => u.id === "10:31" && u.member === "transform"));
  assert.ok(doc.unsupported.some((u) => u.id === "10:3" && u.member === "raster"));
  assert.ok(doc.unsupported.some((u) => u.id === "10:3" && u.member === "constrainProportions"));

  const chipInst = page.children.find((n) => n.id === "10:4");
  assert.equal(chipInst.componentId, "20:1");

  const depCanvas = doc.document.children.find((c) => c.id === "0:dependencies");
  assert.ok(depCanvas);
  assert.equal(depCanvas.internalOnly, true);
  const depGlyph = depCanvas.children[0].children[0].children[0];
  assert.equal(depGlyph.strokeMiterAngle, 45);
  assert.deepEqual(depGlyph.overrideKey, { sessionID: 90, localID: 1 });

  assert.ok(doc.unsupported.some((u) => u.id === "10:5" && u.member === "mainComponent"));
  assert.ok(doc.unsupported.some((u) => u.id === "10:6" && u.member === "vectorPaths"));
  assert.ok(doc.unsupported.some((u) => u.id === "10:6" && u.member === "raster"));
  assert.ok(doc.unsupported.some((u) => u.id === "img-missing" && u.member === "image.bytes"));
});

test("plugin/src/zip.js builds valid ZIP archives readable by figma-format and rejects invalid inputs", async () => {
  const blob = zipStore([
    { name: "design.json", data: new TextEncoder().encode('{"ok":true}') },
    { name: "images/a.png", data: Uint8Array.from([137, 80, 78, 71]) },
  ]);
  const bytes = new Uint8Array(await blob.arrayBuffer());
  const parsed = parseFig(bytes);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.value.container, "zip");
  assert.equal(new TextDecoder().decode(extractFigZipEntry(bytes, "design.json")), '{"ok":true}');
  assert.deepEqual(Array.from(extractFigZipEntry(bytes, "images/a.png")), [137, 80, 78, 71]);

  assert.throws(() => zipStore([{ name: "a.txt", data: Uint8Array.of(1) }, { name: "a.txt", data: Uint8Array.of(2) }]), /duplicate/);
});

test("plugin/src/paste.js and plugin/src/panel.js handle paste payloads and UI state transitions", () => {
  const metaB64 = Buffer.from(JSON.stringify({ selectedNodeData: "1:2|a,1:3|b,1:2|a" })).toString("base64");
  const figB64 = Buffer.from([1, 2, 3, 4]).toString("base64");
  const html = `<span>(figma)${figB64}(/figma)(figmeta)${metaB64}(/figmeta)</span>`;

  const light = parsePaste(html);
  assert.equal(light.k, "copied");
  assert.equal(light.fig, undefined);
  assert.deepEqual(light.nodeIds, ["1:2", "1:3"]);

  const full = parsePaste(html, { includeFig: true });
  assert.deepEqual(Array.from(full.fig), [1, 2, 3, 4]);
  assert.equal(fileKeyOf("https://www.figma.com/design/AbCdEfGhIj1234/My-File"), "AbCdEfGhIj1234");
  assert.deepEqual(Array.from(b64ToBytes(figB64)), [1, 2, 3, 4]);

  assert.equal(chrome(initial, 0).label, "Export document");
  assert.equal(chrome(initial, 2).label, "Export 2 layers");
  const running = reduce(initial, { type: "start" });
  assert.equal(chrome(reduce(running, { type: "progress", done: 1, total: 2 }), 1).label, "Exporting 50%");
  assert.equal(percent(2, 2), 99);
  const saved = reduce(running, { type: "done" });
  assert.equal(chrome(saved, 1).tone, "saved");
  assert.equal(reduce(saved, { type: "settle" }).k, "idle");
});
