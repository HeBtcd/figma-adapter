import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { extractFigZipEntry, parseFig } from "figma-format/fig";
import { zipStore, b64ToBytes } from "./src/zip.js";
import { parsePaste, fileKeyOf } from "./src/paste.js";
import { exportDocument } from "./src/export-doc.mjs";
import {
  FRAME,
  HEIGHT,
  ICON_SIZE,
  MAX_H,
  ROW_HEIGHT,
  ROW_INSET,
  MAX_VISIBLE_ROWS,
  HALF_ROW,
  LIST_MAX_HEIGHT,
  WELL_PAD,
  GAP,
  RADIUS_OUTER,
  RADIUS_INNER,
  RADIUS_KEYCAP,
  TEXT_INSET,
  STAGE_WIDTH,
  STAGE_HEIGHT,
  computeBodyHeight,
  computePanelHeight,
  initial,
  reduce,
  chrome,
  percent,
  workRatio,
  formatBytes,
  IMAGE_UNIT_WEIGHT,
} from "./src/panel.js";
import {
  MOTION_MS,
  EXPO_DECAY,
  easeOutExpo,
  poseOf,
  createTransition,
  sampleTransition,
  frameToPose,
} from "./src/motion.js";
import { FINISH_DURATION_MS, hashSeed, computeLoaderUniforms, computeMaxFront, computeCollageRects } from "./src/dot-field.js";
import { resolveDesign } from "../translator/resolve.mjs";

const here = dirname(fileURLToPath(import.meta.url));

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

  return { figma, singularParent, wireNode };
}

test("exports assigned and empty slot children with their owning instance identities", async () => {
  const { figma, wireNode } = createPluginEnv();
  const node = (id, type, children = [], props = {}) => ({
    id, type, name: type, width: 100, height: 50, children, ...props,
  });
  const slotMaster = wireNode(node("50:1", "COMPONENT", [
    node("50:2", "SLOT", [node("50:3", "TEXT", [], { characters: "Default" })]),
  ], { key: "slot-component" }));
  const instance = (id, children) => node(id, "INSTANCE", children, {
    getMainComponentAsync: async () => slotMaster, overrides: [],
  });
  const hostMaster = wireNode(node("51:1", "COMPONENT", [
    instance("51:2", [node("I51:2;50:2", "SLOT")]),
  ], { key: "host-component" }));
  const nested = instance("I52:1;51:2", [node("I52:1;51:2;50:2", "SLOT", [
    node("I52:1;51:2;50:2;52:5", "TEXT", [], { characters: "Assigned" }),
  ])]);
  const host = wireNode(node("52:1", "INSTANCE", [nested], {
    getMainComponentAsync: async () => hostMaster, overrides: [],
  }));
  figma.currentPage.selection = [host];
  const capture = async () => {
    const design = await exportDocument(figma, { payload: { scope: "selection", disableRaster: true } });
    return design.document.children[0].children[0];
  };
  const result = await capture();
  assert.equal(result._childrenExpanded, true);
  assert.equal(result.componentId, "51:1");
  assert.equal(result.children[0]._childrenExpanded, true);
  assert.equal(result.children[0].componentId, "50:1");
  assert.equal(result.children[0].children[0].children[0].textData.characters, "Assigned");

  nested.children[0].children = [];
  const empty = await capture();
  assert.equal(empty.children[0]._childrenExpanded, true);
  assert.equal(empty.children[0].children[0].children?.length ?? 0, 0);
});

test("plugin/src/export-doc.mjs exports canonical design.json without clone(), NaN, fabrication, or lose() crashes", async () => {
  const { figma } = createPluginEnv({ cloneShouldThrow: true });
  const doc = JSON.parse(JSON.stringify(await exportDocument(figma, {})));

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
  assert.equal(chrome(running, 1).verb, "Exporting");
  assert.equal(chrome(reduce(running, { type: "progress", done: 1, total: 2 }), 1).label, "Exporting 50%");
  assert.equal(percent(2, 2), 99);
  const saved = reduce(running, { type: "done", bytes: 2048 });
  assert.equal(chrome(saved, 1).tone, "saved");
  assert.equal(chrome(saved, 1).disabled, false);
  assert.equal(reduce(saved, { type: "start" }).k, "running");
  assert.equal(reduce(running, { type: "cancel" }).k, "idle");
  const failed = reduce(running, { type: "fail", error: "boom" });
  assert.equal(failed.k, "failed");
  assert.equal(reduce(failed, { type: "dismissError" }).k, "idle");
  assert.equal(reduce(saved, { type: "settle" }).k, "idle");

  // Discrete panel & body height math
  assert.equal(computeBodyHeight({ k: "idle", queueCount: 0 }), 0);
  assert.equal(computeBodyHeight({ k: "idle", queueCount: 1 }), 48);
  assert.equal(computeBodyHeight({ k: "idle", queueCount: 5 }), 176);
  assert.equal(computeBodyHeight({ k: "idle", queueCount: 6 }), 192);
  assert.equal(computeBodyHeight({ k: "running", queueCount: 3 }), STAGE_HEIGHT + GAP);
  assert.equal(computePanelHeight({ k: "idle", queueCount: 0 }), 52);
  assert.equal(computePanelHeight({ k: "idle", queueCount: 1 }), 52 + 48);
  assert.equal(computePanelHeight({ k: "running", queueCount: 10 }), HEIGHT + STAGE_HEIGHT + GAP);
  assert.equal(computePanelHeight({ k: "saved", queueCount: 10 }), HEIGHT + STAGE_HEIGHT + GAP);
  assert.ok(computePanelHeight({ k: "idle", queueCount: 20, hasError: true }) <= MAX_H);
});

test("plugin/src/export-doc.mjs preserves real inst.overrides, canonical AutoLayout, instance metadata, structural diffs, rich text segments, and mixedFields", async () => {
  const mixed = Symbol("figma.mixed");
  const ident = [[1, 0, 0], [0, 1, 0]];
  const wire = (n) => {
    n.findAll = (pred) => (n.children ?? []).flatMap((c) => (pred(c) ? [c, ...c.findAll(pred)] : c.findAll(pred)));
    n.findOne = (pred) => {
      for (const c of n.children ?? []) {
        if (pred(c)) return c;
        const h = c.findOne(pred);
        if (h) return h;
      }
      return null;
    };
    for (const c of n.children ?? []) { c.parent = n; wire(c); }
    return n;
  };

  const iconMasterA = wire({
    id: "30:1", type: "COMPONENT", name: "IconA", key: "k-icon-a",
    width: 16, height: 16, relativeTransform: ident, absoluteTransform: ident,
    fills: [], strokes: [], children: [],
  });
  const iconMasterB = wire({
    id: "30:2", type: "COMPONENT", name: "IconB", key: "k-icon-b",
    width: 16, height: 16, relativeTransform: ident, absoluteTransform: ident,
    fills: [], strokes: [], children: [],
  });
  const cardMaster = wire({
    id: "31:0", type: "COMPONENT", name: "Card", key: "k-card",
    width: 200, height: 80, relativeTransform: ident, absoluteTransform: ident,
    layoutMode: "HORIZONTAL", itemSpacing: 12,
    paddingLeft: 8, paddingRight: 10, paddingTop: 4, paddingBottom: 6,
    primaryAxisAlignItems: "CENTER", counterAxisAlignItems: "MAX",
    primaryAxisSizingMode: "AUTO", counterAxisSizingMode: "FIXED",
    fills: [], strokes: [],
    children: [
      {
        id: "31:1", type: "INSTANCE", name: "UnswappedIcon",
        width: 16, height: 16, relativeTransform: ident, absoluteTransform: ident,
        getMainComponentAsync: async () => iconMasterA, children: [],
      },
      {
        id: "31:2", type: "INSTANCE", name: "SwappedIcon",
        width: 16, height: 16, relativeTransform: ident, absoluteTransform: ident,
        getMainComponentAsync: async () => iconMasterA, children: [],
      },
      {
        id: "31:3", type: "BOOLEAN_OPERATION", name: "ShapeOp", booleanOperation: "UNION",
        width: 20, height: 20, relativeTransform: ident, absoluteTransform: ident,
        fills: [{ type: "SOLID", color: { r: 0, g: 0, b: 0, a: 1 }, visible: true }],
        strokes: [], children: [],
      },
    ],
  });

  const cardInst = wire({
    id: "40:1", type: "INSTANCE", name: "CardInst",
    width: 300, height: 120, relativeTransform: ident, absoluteTransform: ident,
    scaleFactor: 1.5,
    overrideStash: [{ id: "old:1" }],
    detachedSymbolId: "31:99",
    propsAreBubbled: true,
    nestedInstanceResizeEnabled: true,
    getMainComponentAsync: async () => cardMaster,
    overrides: [
      { id: "I40:1;31:2", overriddenFields: ["mainComponent"] },
      { id: "I40:1;31:3", overriddenFields: ["booleanOperation", "fills"] },
    ],
    children: [
      {
        id: "I40:1;31:1", type: "INSTANCE", name: "UnswappedIcon",
        width: 16, height: 16, relativeTransform: ident, absoluteTransform: ident,
        getMainComponentAsync: async () => iconMasterA, children: [],
      },
      {
        id: "I40:1;31:2", type: "INSTANCE", name: "SwappedIcon",
        width: 16, height: 16, relativeTransform: ident, absoluteTransform: ident,
        getMainComponentAsync: async () => iconMasterB, children: [],
      },
      {
        id: "I40:1;31:3", type: "BOOLEAN_OPERATION", name: "ShapeOp", booleanOperation: "SUBTRACT",
        width: 20, height: 20, relativeTransform: ident, absoluteTransform: ident,
        fills: [{ type: "SOLID", color: { r: 1, g: 0, b: 0, a: 1 }, visible: true }],
        strokes: [], children: [],
      },
      {
        id: "40:99", type: "FRAME", name: "SlotExtraChild",
        layoutMode: "NONE",
        width: 40, height: 20, relativeTransform: ident, absoluteTransform: ident,
        fills: mixed, strokes: mixed, fillStyleId: mixed,
        children: [],
      },
    ],
  });

  const richText = wire({
    id: "40:2", type: "TEXT", name: "RichSegs",
    width: 150, height: 30, relativeTransform: ident, absoluteTransform: ident,
    characters: "LinkItem",
    textDecoration: mixed,
    hyperlink: mixed,
    listOptions: mixed,
    indentationLevel: mixed,
    paragraphSpacing: mixed,
    openTypeFeatures: mixed,
    fontName: { family: "Inter", style: "Regular" },
    fontSize: 14,
    fills: [], strokes: [],
    getStyledTextSegments: () => [
      {
        start: 0, end: 8,
        textDecoration: "UNDERLINE",
        hyperlink: { type: "URL", value: "https://example.com" },
        listOptions: { type: "ORDERED" },
        indentationLevel: 2,
        paragraphSpacing: 8,
        openTypeFeatures: { LIGA: true },
      },
    ],
  });

  const page = wire({
    id: "0:1", type: "PAGE", name: "Page 1",
    children: [cardInst, richText], selection: [cardInst, richText],
  });
  const figma = {
    fileKey: "fk-lossless",
    editorType: "figma",
    mixed,
    root: { name: "LosslessDoc", children: [page] },
    currentPage: page,
    getNodeByIdAsync: async () => null,
    getImageByHash: () => null,
    base64Encode: (b) => Buffer.from(b).toString("base64"),
  };

  const doc = JSON.parse(JSON.stringify(await exportDocument(figma, { disableRaster: true })));

  const expPage = doc.document.children[0];
  const expInst = expPage.children.find((n) => n.id === "40:1");

  // 1. Real inst.overrides preserved, no fake dump, no unconditional overriddenSymbolID, no booleanOperation strip
  assert.deepEqual(expInst.overrides, [
    { id: "I40:1;31:2", overriddenFields: ["mainComponent"] },
    { id: "I40:1;31:3", overriddenFields: ["booleanOperation", "fills"] },
  ]);
  const symOvs = expInst.symbolData.symbolOverrides;
  assert.equal(symOvs.length, 2, "only truly overridden nodes emitted (unswapped nested instance skipped)");
  const swapOv = symOvs.find((o) => o.guidPath.guids[0].localID === 2);
  assert.deepEqual(swapOv.overriddenSymbolID, { sessionID: 30, localID: 2 });
  assert.equal(swapOv.name, undefined, "non-overridden fields not dumped into symbolOverrides");
  const boolOv = symOvs.find((o) => o.guidPath.guids[0].localID === 3);
  assert.equal(boolOv.booleanOperation, "SUBTRACT", "booleanOperation override not stripped");
  assert.equal(boolOv.fillPaints[0].color.r, 1);
  assert.equal(boolOv.size, undefined, "unchanged size not dumped");

  // 2. Instance metadata exported
  assert.equal(expInst.uniformScaleFactor, 1.5);
  assert.equal(expInst.symbolData.uniformScaleFactor, 1.5);
  assert.deepEqual(expInst.overrideStash, [{ id: "old:1" }]);
  assert.equal(expInst.detachedSymbolId, "31:99");
  assert.equal(expInst.propsAreBubbled, true);
  assert.equal(expInst.nestedInstanceResizeEnabled, true);

  // 3. Structural diff preserved (d.children exported with SlotExtraChild) + layoutMode: "NONE" + mixedFields
  assert.ok(Array.isArray(expInst.children) && expInst.children.length === 4);
  const slotChild = expInst.children.find((c) => c.id === "40:99");
  assert.equal(slotChild.layoutMode, "NONE");
  assert.equal(slotChild.stackMode, undefined);
  assert.ok(slotChild.mixedFields.includes("fills"));
  assert.ok(slotChild.mixedFields.includes("strokes"));
  assert.ok(slotChild.mixedFields.includes("fillStyleId"));

  // 4. Canonical AutoLayout fields + Kiwi stack* preserved together on master
  const depCanvas = doc.document.children.find((c) => c.id === "0:dependencies");
  const expMaster = depCanvas.children.find((c) => c.id === "31:0");
  assert.equal(expMaster.layoutMode, "HORIZONTAL");
  assert.equal(expMaster.stackMode, "HORIZONTAL");
  assert.equal(expMaster.itemSpacing, 12);
  assert.equal(expMaster.stackSpacing, 12);
  assert.equal(expMaster.paddingLeft, 8);
  assert.equal(expMaster.stackHorizontalPadding, 8);
  assert.equal(expMaster.paddingRight, 10);
  assert.equal(expMaster.stackPaddingRight, 10);
  assert.equal(expMaster.paddingTop, 4);
  assert.equal(expMaster.stackVerticalPadding, 4);
  assert.equal(expMaster.paddingBottom, 6);
  assert.equal(expMaster.stackPaddingBottom, 6);
  assert.equal(expMaster.primaryAxisAlignItems, "CENTER");
  assert.equal(expMaster.counterAxisAlignItems, "MAX");
  assert.equal(expMaster.primaryAxisSizingMode, "AUTO");
  assert.equal(expMaster.stackPrimarySizing, "RESIZE_TO_FIT_WITH_IMPLICIT_SIZE");
  assert.equal(expMaster.counterAxisSizingMode, "FIXED");
  assert.equal(expMaster.stackCounterSizing, "FIXED");

  // 5. Expanded styledTextSegments keys
  const expText = expPage.children.find((n) => n.id === "40:2");
  assert.equal(expText.styledTextSegments[0].textDecoration, "UNDERLINE");
  assert.deepEqual(expText.styledTextSegments[0].hyperlink, { type: "URL", value: "https://example.com" });
  assert.deepEqual(expText.styledTextSegments[0].listOptions, { type: "ORDERED" });
  assert.equal(expText.styledTextSegments[0].indentationLevel, 2);
  assert.equal(expText.styledTextSegments[0].paragraphSpacing, 8);
  assert.deepEqual(expText.styledTextSegments[0].openTypeFeatures, { LIGA: true });
});

test("plugin/src/export-doc.mjs enforces DAG/raster state-space invariants across zipStore and Figma 126.12.8 API quirks", async () => {
  const mixed = Symbol("figma.mixed");
  const ident = [[1, 0, 0], [0, 1, 0]];
  const pngBytes = (tag) => Uint8Array.from([0x89, 0x50, 0x4e, 0x47, tag & 0xff, 1, 2, 3]);

  const toZipAndVerify = (doc) => {
    const files = [{ name: "design.json", data: new TextEncoder().encode(JSON.stringify(doc)) }];
    for (const im of doc._imageFiles ?? []) {
      files.push({ name: im.path, data: b64ToBytes(im.b64) });
    }
    const blobPromise = zipStore(files);
    return blobPromise.arrayBuffer().then((ab) => {
      const bytes = new Uint8Array(ab);
      const parsed = parseFig(bytes);
      assert.equal(parsed.ok, true);
      return { bytes, design: JSON.parse(new TextDecoder().decode(extractFigZipEntry(bytes, "design.json"))) };
    });
  };

  const makeWire = () => {
    const byId = new Map();
    const wire = (n) => {
      byId.set(n.id, n);
      n.findAll = (pred) => (n.children ?? []).flatMap((c) => (pred(c) ? [c, ...c.findAll(pred)] : c.findAll(pred)));
      n.findOne = (pred) => {
        for (const c of n.children ?? []) {
          if (pred(c)) return c;
          const h = c.findOne(pred);
          if (h) return h;
        }
        return null;
      };
      for (const c of n.children ?? []) { c.parent = n; wire(c); }
      return n;
    };
    return { wire, byId };
  };

  // --- Cells 1, 3, 4, 5, 7 in selection/nodeIds export with rasters enabled ---
  {
    const { wire, byId } = makeWire();
    const calls = new Map();
    const countExport = (id, tag) => async () => {
      calls.set(id, (calls.get(id) ?? 0) + 1);
      return pngBytes(tag);
    };

    const leafMasterVec = wire({
      id: "1362:1934", type: "VECTOR", name: "Pencil", width: 16, height: 16,
      relativeTransform: ident, absoluteTransform: ident,
      fills: [{ type: "SOLID", color: { r: 0, g: 0, b: 0, a: 1 }, visible: true }],
      strokes: [], opacity: 1, effects: [],
      exportAsync: countExport("master:1362:1934", 1),
      children: [],
    });
    const iconA = wire({
      id: "20:1", type: "COMPONENT", name: "IconA", key: "k-icon-a",
      width: 16, height: 16, relativeTransform: ident, absoluteTransform: ident,
      fills: [], strokes: [],
      exportAsync: countExport("master:20:1", 2),
      children: [leafMasterVec],
    });
    const iconBVec = wire({
      id: "1362:1934", type: "VECTOR", name: "PencilB", width: 16, height: 16,
      relativeTransform: ident, absoluteTransform: ident,
      fills: [{ type: "SOLID", color: { r: 0, g: 1, b: 0, a: 1 }, visible: true }],
      strokes: [], opacity: 1, effects: [],
      exportAsync: countExport("master:iconB:vec", 3),
      children: [],
    });
    const iconB = wire({
      id: "20:2", type: "COMPONENT", name: "IconB", key: "k-icon-b",
      width: 16, height: 16, relativeTransform: ident, absoluteTransform: ident,
      fills: [], strokes: [],
      exportAsync: countExport("master:20:2", 4),
      children: [iconBVec],
    });

    // Cell 1: Exact repro of I55:8566;1362:1934 inside structurally diffed instance (extra slot child)
    const structDiffInst = wire({
      id: "55:8566", type: "INSTANCE", name: "StructDiffInst",
      width: 40, height: 24, relativeTransform: ident, absoluteTransform: ident,
      getMainComponentAsync: async () => iconA,
      exportAsync: countExport("55:8566", 10),
      children: [
        {
          id: "I55:8566;1362:1934", type: "VECTOR", name: "Pencil", width: 16, height: 16,
          relativeTransform: ident, absoluteTransform: ident,
          fills: [{ type: "SOLID", color: { r: 0.9, g: 0.1, b: 0.1, a: 1 }, visible: true }],
          strokes: [], opacity: 1, effects: [],
          exportAsync: countExport("I55:8566;1362:1934", 11),
          children: [],
        },
        {
          id: "55:9999", type: "FRAME", name: "SlotExtra", layoutMode: "NONE",
          width: 16, height: 16, relativeTransform: ident, absoluteTransform: ident,
          fills: [], strokes: [], children: [],
        },
      ],
    });

    // Cell 3: Sibling nested instances sharing leaf ID 1362:1934 (red vs blue), plus Cell 4 swapped nested instances
    const outerMaster = wire({
      id: "30:1", type: "COMPONENT", name: "Outer", key: "k-outer",
      width: 80, height: 40, relativeTransform: ident, absoluteTransform: ident,
      fills: [], strokes: [],
      exportAsync: countExport("master:30:1", 20),
      children: [
        {
          id: "20:10", type: "INSTANCE", name: "SlotLeft", width: 16, height: 16,
          relativeTransform: ident, absoluteTransform: ident,
          getMainComponentAsync: async () => iconA,
          children: [{ id: "I20:10;1362:1934", type: "VECTOR", name: "Pencil", width: 16, height: 16, relativeTransform: ident, absoluteTransform: ident, fills: [{ type: "SOLID", color: { r: 0, g: 0, b: 0, a: 1 }, visible: true }], strokes: [], children: [] }],
        },
        {
          id: "20:20", type: "INSTANCE", name: "SlotRight", width: 16, height: 16,
          relativeTransform: ident, absoluteTransform: ident,
          getMainComponentAsync: async () => iconA,
          children: [{ id: "I20:20;1362:1934", type: "VECTOR", name: "Pencil", width: 16, height: 16, relativeTransform: ident, absoluteTransform: ident, fills: [{ type: "SOLID", color: { r: 0, g: 0, b: 0, a: 1 }, visible: true }], strokes: [], children: [] }],
        },
      ],
    });
    const siblingAndSwapInst = wire({
      id: "10:1", type: "INSTANCE", name: "OuterInst",
      width: 80, height: 40, relativeTransform: ident, absoluteTransform: ident,
      getMainComponentAsync: async () => outerMaster,
      exportAsync: countExport("10:1", 21),
      overrides: [
        { id: "I10:1;20:20", overriddenFields: ["mainComponent"] },
      ],
      children: [
        {
          id: "I10:1;20:10", type: "INSTANCE", name: "SlotLeft", width: 16, height: 16,
          relativeTransform: ident, absoluteTransform: ident,
          getMainComponentAsync: async () => iconA,
          children: [
            {
              id: "I10:1;20:10;1362:1934", type: "VECTOR", name: "RedPencil", width: 16, height: 16,
              relativeTransform: ident, absoluteTransform: ident,
              fills: [{ type: "SOLID", color: { r: 1, g: 0, b: 0, a: 1 }, visible: true }],
              strokes: [], exportAsync: countExport("I10:1;20:10;1362:1934", 22), children: [],
            },
          ],
        },
        {
          id: "I10:1;20:20", type: "INSTANCE", name: "SlotRight", width: 16, height: 16,
          relativeTransform: ident, absoluteTransform: ident,
          getMainComponentAsync: async () => iconB,
          children: [
            {
              id: "I10:1;20:20;1362:1934", type: "VECTOR", name: "BluePencilOverriddenFromIconB", width: 16, height: 16,
              relativeTransform: ident, absoluteTransform: ident,
              fills: [{ type: "SOLID", color: { r: 0, g: 0, b: 1, a: 1 }, visible: true }],
              strokes: [], exportAsync: countExport("I10:1;20:20;1362:1934", 23), children: [],
            },
          ],
        },
      ],
    });

    // Cell 4 clean swap check: swapped nested instance matching IconB (green) must NOT falsely rasterize against IconA
    const cleanSwapInst = wire({
      id: "10:2", type: "INSTANCE", name: "CleanSwapOuter",
      width: 80, height: 40, relativeTransform: ident, absoluteTransform: ident,
      getMainComponentAsync: async () => outerMaster,
      exportAsync: countExport("10:2", 24),
      overrides: [{ id: "I10:2;20:10", overriddenFields: ["mainComponent"] }],
      children: [
        {
          id: "I10:2;20:10", type: "INSTANCE", name: "SlotLeft", width: 16, height: 16,
          relativeTransform: ident, absoluteTransform: ident,
          getMainComponentAsync: async () => iconB,
          children: [
            {
              id: "I10:2;20:10;1362:1934", type: "VECTOR", name: "ExactIconBMatch", width: 16, height: 16,
              relativeTransform: ident, absoluteTransform: ident,
              fills: [{ type: "SOLID", color: { r: 0, g: 1, b: 0, a: 1 }, visible: true }],
              strokes: [], opacity: 1, effects: [],
              exportAsync: countExport("I10:2;20:10;1362:1934", 25), children: [],
            },
          ],
        },
        {
          id: "I10:2;20:20", type: "INSTANCE", name: "SlotRight", width: 16, height: 16,
          relativeTransform: ident, absoluteTransform: ident,
          getMainComponentAsync: async () => iconA,
          children: [
            {
              id: "I10:2;20:20;1362:1934", type: "VECTOR", name: "ExactIconAMatch", width: 16, height: 16,
              relativeTransform: ident, absoluteTransform: ident,
              fills: [{ type: "SOLID", color: { r: 0, g: 0, b: 0, a: 1 }, visible: true }],
              strokes: [], opacity: 1, effects: [],
              exportAsync: countExport("I10:2;20:20;1362:1934", 26), children: [],
            },
          ],
        },
      ],
    });

    // Cell 5: opacity/effects override on instance vector (identical fills/size to master)
    const opacityMaster = wire({
      id: "30:3", type: "COMPONENT", name: "OpComp", key: "k-op",
      width: 24, height: 24, relativeTransform: ident, absoluteTransform: ident,
      fills: [], strokes: [], exportAsync: countExport("master:30:3", 30),
      children: [
        {
          id: "30:31", type: "VECTOR", name: "OpVec", width: 16, height: 16,
          relativeTransform: ident, absoluteTransform: ident,
          fills: [{ type: "SOLID", color: { r: 0, g: 0, b: 0, a: 1 }, visible: true }],
          strokes: [], opacity: 1, effects: [],
          children: [],
        },
      ],
    });
    const opacityInst = wire({
      id: "10:3", type: "INSTANCE", name: "OpInst",
      width: 24, height: 24, relativeTransform: ident, absoluteTransform: ident,
      getMainComponentAsync: async () => opacityMaster,
      exportAsync: countExport("10:3", 31),
      children: [
        {
          id: "I10:3;30:31", type: "VECTOR", name: "OpVec", width: 16, height: 16,
          relativeTransform: ident, absoluteTransform: ident,
          fills: [{ type: "SOLID", color: { r: 0, g: 0, b: 0, a: 1 }, visible: true }],
          strokes: [], opacity: 0.4, effects: [{ type: "DROP_SHADOW", visible: true, radius: 4 }],
          exportAsync: countExport("I10:3;30:31", 32), children: [],
        },
      ],
    });

    // Cell 7: stokeTopWeight typo + mixed strokeJoin/strokeCap + SLOT/TEXT_PATH/TRANSFORM_GROUP types
    const boxMaster = wire({
      id: "30:4", type: "COMPONENT", name: "BoxComp", key: "k-box",
      width: 60, height: 40, relativeTransform: ident, absoluteTransform: ident,
      fills: [], strokes: [], exportAsync: countExport("master:30:4", 40),
      children: [
        {
          id: "30:41", type: "RECTANGLE", name: "Bordered", width: 60, height: 40,
          relativeTransform: ident, absoluteTransform: ident,
          fills: [], strokes: [], strokeWeight: 1, strokeTopWeight: 1,
          children: [],
        },
        {
          id: "30:42", type: "SLOT", name: "BodySlot", width: 40, height: 20,
          relativeTransform: ident, absoluteTransform: ident, fills: [], strokes: [], children: [],
        },
      ],
    });
    const typoAndMixedInst = wire({
      id: "10:4", type: "INSTANCE", name: "TypoInst",
      width: 60, height: 40, relativeTransform: ident, absoluteTransform: ident,
      getMainComponentAsync: async () => boxMaster,
      exportAsync: countExport("10:4", 41),
      overrides: [{ id: "I10:4;30:41", overriddenFields: ["stokeTopWeight"] }],
      children: [
        {
          id: "I10:4;30:41", type: "RECTANGLE", name: "Bordered", width: 60, height: 40,
          relativeTransform: ident, absoluteTransform: ident,
          fills: [], strokes: [], strokeWeight: mixed, strokeTopWeight: 5,
          strokeJoin: mixed, strokeCap: mixed,
          children: [],
        },
        {
          id: "I10:4;30:42", type: "SLOT", name: "BodySlot", width: 40, height: 20,
          relativeTransform: ident, absoluteTransform: ident, fills: [], strokes: [], children: [],
        },
      ],
    });
    const newTypesContainer = wire({
      id: "70:1", type: "TRANSFORM_GROUP", name: "TGroup",
      width: 40, height: 40, relativeTransform: ident, absoluteTransform: ident,
      exportAsync: countExport("70:1", 42),
      children: [
        {
          id: "70:2", type: "TEXT_PATH", name: "CurvedText", width: 30, height: 10,
          relativeTransform: ident, absoluteTransform: ident,
          fills: [], strokes: [], children: [],
        },
      ],
    });

    const page = wire({
      id: "0:1", type: "PAGE", name: "Page 1",
      children: [structDiffInst, siblingAndSwapInst, cleanSwapInst, opacityInst, typoAndMixedInst, newTypesContainer],
      selection: [structDiffInst, siblingAndSwapInst, cleanSwapInst, opacityInst, typoAndMixedInst, newTypesContainer],
    });
    const figma = {
      fileKey: "fk-invariants", editorType: "figma", mixed,
      root: { name: "InvDoc", children: [page] },
      currentPage: page,
      getNodeByIdAsync: async (id) => byId.get(id) ?? null,
      getImageByHash: () => null,
      base64Encode: (b) => Buffer.from(b).toString("base64"),
    };

    const doc = JSON.parse(JSON.stringify(await exportDocument(figma, {})));

    // Verify ZIP roundtrip passes with zero duplicates
    const { design } = await toZipAndVerify(doc);

    // Cell 1
    assert.equal(calls.get("I55:8566;1362:1934"), 1, "structurally diffed instance child must be rasterized exactly once");
    assert.equal(design.rasters["I55:8566;1362:1934"], "rasters/I55-8566-1362-1934.png");

    // Cell 3
    assert.equal(calls.get("I10:1;20:10;1362:1934"), 1);
    assert.equal(calls.get("I10:1;20:20;1362:1934"), 1);
    assert.equal(design.rasters["I10:1;20:10;1362:1934"], "rasters/I10-1-20-10-1362-1934.png");
    assert.equal(design.rasters["I10:1;20:20;1362:1934"], "rasters/I10-1-20-20-1362-1934.png");

    // Cell 4
    assert.equal(calls.get("I10:2;20:10;1362:1934") ?? 0, 0, "unmodified swapped nested instance matching IconB should not rasterize");
    assert.equal(calls.get("I10:2;20:20;1362:1934") ?? 0, 0);

    // Cell 5
    assert.equal(calls.get("I10:3;30:31"), 1, "opacity/effects override must trigger raster");
    assert.equal(design.rasters["I10:3;30:31"], "rasters/I10-3-30-31.png");

    // Cell 7
    const expPage = design.document.children[0];
    const typoExp = expPage.children.find((n) => n.id === "10:4");
    const typoOv = typoExp.symbolData.symbolOverrides.find((o) => o.guidPath.guids[0].localID === 41);
    assert.equal(typoOv.borderTopWeight, 5, "stokeTopWeight typo mapped to borderTopWeight");
    const resolved = resolveDesign(design);
    const prov = resolved._resolve.provenance.ovByAddr["I10:4;30:41"];
    assert.ok(prov.sources[0].overriddenFields.includes("strokeTopWeight"));
    assert.ok(!prov.sources[0].overriddenFields.includes("stokeTopWeight"));

    const tg = expPage.children.find((n) => n.id === "70:1");
    assert.equal(tg.type, "TRANSFORM");
    assert.equal(tg.children[0].type, "TEXT_PATH");
    assert.ok(!(design.unsupported ?? []).some((u) => u.member === "type" && (u.detail === "SLOT" || u.detail === "TEXT_PATH" || u.detail === "TRANSFORM_GROUP")));

    // Check raw mixed on a standalone vector
    assert.ok(!typoExp.symbolData.symbolOverrides.some((o) => typeof o.strokeJoin === "symbol"));
  }

  // --- Cell 7b: strokeJoin/strokeCap mixed on direct node ---
  {
    const { wire, byId } = makeWire();
    const mixedVec = wire({
      id: "80:1", type: "VECTOR", name: "MixedStrokeVec", width: 20, height: 20,
      relativeTransform: ident, absoluteTransform: ident,
      fills: [], strokes: [], strokeJoin: mixed, strokeCap: mixed, strokeAlign: mixed,
      exportAsync: async () => pngBytes(80),
      children: [],
    });
    const page = wire({ id: "0:1", type: "PAGE", name: "P", children: [mixedVec], selection: [mixedVec] });
    const figma = {
      fileKey: "fk-mixed", editorType: "figma", mixed,
      root: { name: "MixedDoc", children: [page] }, currentPage: page,
      getNodeByIdAsync: async (id) => byId.get(id) ?? null,
      getImageByHash: () => null, base64Encode: (b) => Buffer.from(b).toString("base64"),
    };
    const rawDoc = await exportDocument(figma, {});
    const expVec = rawDoc.document.children[0].children[0];
    assert.equal(expVec.strokeJoin, undefined);
    assert.equal(expVec.strokeCap, undefined);
    assert.equal(expVec.strokeAlign, undefined);
    assert.ok(expVec.mixedFields.includes("strokeJoin"));
    assert.ok(expVec.mixedFields.includes("strokeCap"));
    assert.ok(expVec.mixedFields.includes("strokeAlign"));
  }

  // --- Cell 2: scope: "document" Component + Instance in BOTH traversal orders ---
  for (const order of ["comp-first", "inst-first"]) {
    const { wire, byId } = makeWire();
    const calls = new Map();
    const countExport = (id, tag) => async () => {
      calls.set(id, (calls.get(id) ?? 0) + 1);
      return pngBytes(tag);
    };

    const innerMaster = wire({
      id: "90:1", type: "COMPONENT", name: "InnerIcon", key: "k-inner",
      width: 16, height: 16, relativeTransform: ident, absoluteTransform: ident,
      fills: [], strokes: [], exportAsync: countExport("90:1", 1),
      children: [
        {
          id: "1362:1934", type: "VECTOR", name: "InnerGlyph", width: 12, height: 12,
          relativeTransform: ident, absoluteTransform: ident,
          fills: [{ type: "SOLID", color: { r: 0, g: 0, b: 0, a: 1 }, visible: true }],
          strokes: [], exportAsync: countExport("1362:1934", 2), children: [],
        },
      ],
    });
    const compWithInst = wire({
      id: "91:1", type: "COMPONENT", name: "Header", key: "k-header",
      width: 100, height: 40, relativeTransform: ident, absoluteTransform: ident,
      fills: [], strokes: [], exportAsync: countExport("91:1", 3),
      children: [
        {
          id: "55:8566", type: "INSTANCE", name: "NestedInComp", width: 16, height: 16,
          relativeTransform: ident, absoluteTransform: ident,
          getMainComponentAsync: async () => innerMaster,
          children: [
            {
              id: "I55:8566;1362:1934", type: "VECTOR", name: "InnerGlyph", width: 12, height: 12,
              relativeTransform: ident, absoluteTransform: ident,
              fills: [{ type: "SOLID", color: { r: 0.2, g: 0.3, b: 0.4, a: 1 }, visible: true }],
              strokes: [], exportAsync: countExport("I55:8566;1362:1934", 4), children: [],
            },
          ],
        },
      ],
    });
    const instOfComp = wire({
      id: "92:1", type: "INSTANCE", name: "HeaderInst",
      width: 100, height: 40, relativeTransform: ident, absoluteTransform: ident,
      getMainComponentAsync: async () => compWithInst,
      children: [
        {
          id: "I92:1;55:8566", type: "INSTANCE", name: "NestedInComp", width: 16, height: 16,
          relativeTransform: ident, absoluteTransform: ident,
          getMainComponentAsync: async () => innerMaster,
          children: [
            {
              id: "I92:1;55:8566;1362:1934", type: "VECTOR", name: "InnerGlyph", width: 12, height: 12,
              relativeTransform: ident, absoluteTransform: ident,
              fills: [{ type: "SOLID", color: { r: 0.2, g: 0.3, b: 0.4, a: 1 }, visible: true }],
              strokes: [], exportAsync: countExport("I92:1;55:8566;1362:1934", 5), children: [],
            },
          ],
        },
      ],
    });

    const compPage = wire({ id: "0:2", type: "PAGE", name: "Comps", children: [innerMaster, compWithInst], loadAsync: async () => {} });
    const instPage = wire({ id: "0:1", type: "PAGE", name: "Main", children: [instOfComp], loadAsync: async () => {} });
    const pages = order === "comp-first" ? [compPage, instPage] : [instPage, compPage];

    const figma = {
      fileKey: "fk-doc-" + order, editorType: "figma", mixed,
      root: { name: "DocScope", children: pages },
      currentPage: instPage,
      getNodeByIdAsync: async (id) => byId.get(id) ?? null,
      getImageByHash: () => null, base64Encode: (b) => Buffer.from(b).toString("base64"),
    };
    const doc = JSON.parse(JSON.stringify(await exportDocument(figma, { payload: { scope: "document" } })));
    const { design } = await toZipAndVerify(doc);

    assert.equal(calls.get("1362:1934"), 1, `${order}: master vector rasterized once`);
    assert.equal(calls.get("I55:8566;1362:1934"), 1, `${order}: nested instance vector inside component rasterized once`);
    const depCanvas = design.document.children.find((c) => c.id === "0:dependencies");
    assert.equal(depCanvas, undefined, `${order}: emitted components must not duplicate into 0:dependencies`);
  }

  // --- Cell 6: Overlapping basket roots (parent Frame + child Vector both passed in nodeIds) ---
  {
    const { wire, byId } = makeWire();
    const calls = new Map();
    const childVec = wire({
      id: "60:2", type: "VECTOR", name: "ChildVec", width: 20, height: 20,
      relativeTransform: ident, absoluteTransform: ident,
      fills: [{ type: "SOLID", color: { r: 0, g: 0, b: 0, a: 1 }, visible: true }],
      strokes: [],
      exportAsync: async () => { calls.set("60:2", (calls.get("60:2") ?? 0) + 1); return pngBytes(62); },
      children: [],
    });
    const parentFrame = wire({
      id: "60:1", type: "FRAME", name: "ParentFrame", width: 50, height: 50,
      relativeTransform: ident, absoluteTransform: ident,
      fills: [], strokes: [],
      exportAsync: async () => { calls.set("60:1", (calls.get("60:1") ?? 0) + 1); return pngBytes(61); },
      children: [childVec],
    });
    const page = wire({ id: "0:1", type: "PAGE", name: "Page 1", children: [parentFrame], selection: [] });
    const figma = {
      fileKey: "fk-overlap", editorType: "figma", mixed,
      root: { name: "OverlapDoc", children: [page] },
      currentPage: page,
      getNodeByIdAsync: async (id) => byId.get(id) ?? null,
      getImageByHash: () => null, base64Encode: (b) => Buffer.from(b).toString("base64"),
    };
    const doc = JSON.parse(JSON.stringify(await exportDocument(figma, { payload: { nodeIds: ["60:1", "60:2", "60:1"] } })));
    const { design } = await toZipAndVerify(doc);
    assert.equal(calls.get("60:2"), 1, "child vector under overlapping parent root must be rasterized once");
    assert.equal(calls.get("60:1"), 1, "parent frame preview must run once");
    assert.equal(design.document.children[0].children.length, 1, "pruned child root must not duplicate at top level");
  }
});

test("plugin/src/panel.js enforces locked-weight monotonicity, STAGE_HEIGHT bounds, and zero-middot GUI chrome", () => {
  assert.equal(formatBytes(512), "512 B");
  assert.equal(formatBytes(2048), "2 KB");
  assert.equal(formatBytes(1572864), "1.5 MB");
  assert.equal(IMAGE_UNIT_WEIGHT, 0.2);
  assert.equal(STAGE_HEIGHT, 160);

  // 1. Scan reports null ratio (no fake percentage bar during discovery)
  assert.equal(workRatio("scan", 50, 100, 0), null);
  assert.equal(workRatio("pack", 0, 0, 0.4), 1);

  // 2. Single user-mental-model verb ("Exporting") + monotonic highWater % meta (zero implementation-model leakage)
  const panelJs = readFileSync(join(here, "src", "panel.js"), "utf8");
  for (const leaked of ["Scanning", "Loading images", "Rendering", "Previewing", "Packing"]) {
    assert.equal(panelJs.includes(leaked), false, `implementation-model verb leaked in panel.js: ${leaked}`);
  }

  let st = reduce(initial, { type: "start" });
  st = reduce(st, { type: "progress", phase: "scan", done: 0, total: 0 });
  let ch = chrome(st);
  assert.equal(ch.verb, "Exporting");
  assert.equal(ch.meta, "");
  assert.equal(ch.ratio, null);

  // Scan liveness: the layer counter is the honest no-denominator progress signal during discovery
  st = reduce(st, { type: "progress", phase: "scan", done: 1, total: 0 });
  assert.equal(chrome(st).meta, "1 node");
  st = reduce(st, { type: "progress", phase: "scan", done: 50, total: 0 });
  ch = chrome(st);
  assert.equal(ch.meta, "50 nodes");
  assert.equal(ch.label, "Exporting 50 nodes");
  assert.equal("fill" in ch, false);
  assert.equal("sweep" in ch, false);
  assert.equal(ch.label.includes("·"), false);

  const totalW = IMAGE_UNIT_WEIGHT * 5 + 10 + 1;
  st = reduce(st, { type: "progress", phase: "images", done: 2, total: 5, weightDone: 0.4, weightTotal: totalW });
  ch = chrome(st);
  assert.equal(ch.verb, "Exporting");
  assert.equal(ch.meta, "3%");
  assert.equal(ch.label.includes("·"), false);
  const w1 = st.highWater;
  assert.ok(w1 > 0 && w1 < 0.1);

  st = reduce(st, { type: "progress", phase: "rasters", done: 3, total: 10, weightDone: 4, weightTotal: totalW });
  ch = chrome(st);
  assert.equal(ch.verb, "Exporting");
  assert.equal(ch.meta, "33%");
  assert.ok(st.highWater > w1);
  const w2 = st.highWater;

  st = reduce(st, { type: "progress", phase: "previews", done: 1, total: 1, weightDone: totalW, weightTotal: totalW });
  ch = chrome(st);
  assert.equal(ch.verb, "Exporting");
  assert.equal(ch.meta, "99%");
  assert.equal(st.highWater, 1);
  assert.ok(st.highWater >= w2);

  st = reduce(st, { type: "progress", phase: "pack", done: 0, total: 1, weightDone: 1, weightTotal: 1 });
  ch = chrome(st);
  assert.equal(ch.verb, "Exporting");
  assert.equal(ch.meta, "99%");

  st = reduce(st, { type: "done", bytes: 1572864 });
  ch = chrome(st);
  assert.equal(ch.verb, "Saved");
  assert.equal(ch.meta, "1.5 MB");
  assert.equal(ch.label.includes("·"), false);
});

test("plugin/src/export-doc.mjs emits early real snapshot and monotonic locked-weight progress (0.2*images + rasters + previews)", async () => {
  const mixed = Symbol("figma.mixed");
  const ident = [[1, 0, 0], [0, 1, 0]];
  const pngBytes = (tag) => Uint8Array.from([0x89, 0x50, 0x4e, 0x47, tag & 0xff, 1, 2, 3]);
  const wire = (n) => {
    n.findAll = (pred) => (n.children ?? []).flatMap((c) => (pred(c) ? [c, ...c.findAll(pred)] : c.findAll(pred)));
    n.findOne = (pred) => {
      for (const c of n.children ?? []) {
        if (pred(c)) return c;
        const h = c.findOne(pred);
        if (h) return h;
      }
      return null;
    };
    for (const c of n.children ?? []) { c.parent = n; wire(c); }
    return n;
  };

  const remoteMaster = wire({
    id: "500:1", type: "COMPONENT", name: "RemoteIcon", key: "k-remote",
    width: 16, height: 16, relativeTransform: ident, absoluteTransform: ident,
    absoluteBoundingBox: { x: 9999, y: 9999, width: 16, height: 16 },
    fills: [], strokes: [], exportAsync: async () => pngBytes(1),
    children: [
      {
        id: "500:2", type: "VECTOR", name: "RemoteVec", width: 16, height: 16,
        relativeTransform: ident, absoluteTransform: ident,
        absoluteBoundingBox: { x: 9999, y: 9999, width: 16, height: 16 },
        fills: [{ type: "SOLID", color: { r: 0, g: 0, b: 0, a: 1 }, visible: true }], strokes: [], children: [],
      },
    ],
  });

  const heroFrame = wire({
    id: "600:1", type: "FRAME", name: "LoginCard", width: 320, height: 240,
    relativeTransform: ident, absoluteTransform: ident,
    absoluteBoundingBox: { x: 0, y: 0, width: 320, height: 240 },
    fills: [{ type: "SOLID", color: { r: 0.1, g: 0.1, b: 0.2, a: 1 }, visible: true }],
    strokes: [],
    exportAsync: async () => pngBytes(2),
    children: [
      {
        id: "600:2", type: "RECTANGLE", name: "Photo", width: 80, height: 80,
        relativeTransform: ident, absoluteTransform: ident,
        absoluteBoundingBox: { x: 20, y: 20, width: 80, height: 80 },
        fills: [{ type: "IMAGE", imageHash: "img-a", visible: true }], strokes: [], children: [],
      },
      {
        id: "600:3", type: "VECTOR", name: "LogoMark", width: 24, height: 24,
        relativeTransform: ident, absoluteTransform: ident,
        absoluteBoundingBox: { x: 120, y: 20, width: 24, height: 24 },
        fills: [{ type: "SOLID", color: { r: 1, g: 0, b: 0, a: 1 }, visible: true }], strokes: [],
        exportAsync: async () => pngBytes(3),
        children: [],
      },
      {
        id: "600:4", type: "INSTANCE", name: "IconUse", width: 16, height: 16,
        relativeTransform: ident, absoluteTransform: ident,
        absoluteBoundingBox: { x: 200, y: 20, width: 16, height: 16 },
        getMainComponentAsync: async () => remoteMaster,
        children: [
          {
            id: "I600:4;500:2", type: "VECTOR", name: "RemoteVec", width: 16, height: 16,
            relativeTransform: ident, absoluteTransform: ident,
            absoluteBoundingBox: { x: 200, y: 20, width: 16, height: 16 },
            fills: [{ type: "SOLID", color: { r: 0, g: 0, b: 0, a: 1 }, visible: true }], strokes: [], children: [],
          },
        ],
      },
    ],
  });

  const page = wire({ id: "0:1", type: "PAGE", name: "Main", children: [heroFrame], selection: [heroFrame] });
  const figma = {
    fileKey: "fk-bp", editorType: "figma", mixed,
    root: { name: "BpDoc", children: [page] },
    currentPage: page,
    getNodeByIdAsync: async () => null,
    getImageByHash: (h) => (h === "img-a" ? { getBytesAsync: async () => pngBytes(9) } : null),
    base64Encode: (b) => Buffer.from(b).toString("base64"),
  };

  let state = reduce(initial, { type: "start" });
  const events = [];
  const snapshots = [];
  await exportDocument(figma, {
    onProgress: (meta) => {
      state = reduce(state, {
        type: "progress",
        phase: meta.phase,
        done: meta.done,
        total: meta.total,
        weightDone: meta.weightDone,
        weightTotal: meta.weightTotal,
      });
      events.push({ phase: meta.phase, done: meta.done, hw: state.highWater, weightTotal: meta.weightTotal });
    },
    onSnapshot: (b64, width, height) => {
      snapshots.push({ b64, width, height });
    },
  });

  assert.equal(snapshots.length, 1, "early snapshot emitted once");
  assert.equal(snapshots[0].width, 320);
  assert.equal(snapshots[0].height, 240);
  assert.equal(snapshots[0].b64, Buffer.from(pngBytes(2)).toString("base64"));

  assert.ok(events.length >= 4);
  for (let i = 1; i < events.length; i += 1) {
    assert.ok(events[i].hw >= events[i - 1].hw, `highWater regressed from ${JSON.stringify(events[i - 1])} to ${JSON.stringify(events[i])}`);
  }
  assert.equal(events[events.length - 1].hw, 1, "final locked work ratio reaches 1.0");
  assert.ok(events.some((e) => Math.abs(e.weightTotal - 4.2) < 1e-9), "locked weightTotal = 0.2*1 + 2 rasters + 2 previews");
});

test("plugin/src/export-doc.mjs exports full derivedSymbolData without polluting symbolOverrides", async () => {
  const mixed = Symbol("mixed");
  const ident = [[1, 0, 0], [0, 1, 0]];
  const shift = (x, y) => [[1, 0, x], [0, 1, y]];
  const wire = (n) => {
    n.findAll = (pred) => (n.children ?? []).flatMap((c) => (pred(c) ? [c, ...c.findAll(pred)] : c.findAll(pred)));
    n.findOne = (pred) => {
      for (const c of n.children ?? []) {
        if (pred(c)) return c;
        const h = c.findOne(pred);
        if (h) return h;
      }
      return null;
    };
    for (const c of n.children ?? []) {
      c.parent = n;
      wire(c);
    }
    return n;
  };
  const iconA = wire({
    id: "60:1", type: "COMPONENT", name: "IconA", key: "k-ia",
    width: 100, height: 100, relativeTransform: ident, absoluteTransform: ident,
    fills: [], strokes: [], children: [],
  });
  const iconB = wire({
    id: "60:2", type: "COMPONENT", name: "IconB", key: "k-ib",
    width: 100, height: 100, relativeTransform: ident, absoluteTransform: ident,
    fills: [{ type: "SOLID", color: { r: 0, g: 1, b: 0, a: 1 }, visible: true }],
    strokes: [], children: [],
  });
  const barMaster = wire({
    id: "61:0", type: "COMPONENT", name: "Bar", key: "k-bar",
    width: 300, height: 64, relativeTransform: ident, absoluteTransform: ident,
    fills: [], strokes: [],
    children: [
      {
        id: "61:1", type: "INSTANCE", name: "LeftIcon",
        width: 44, height: 44, relativeTransform: shift(0, 10), absoluteTransform: shift(0, 10),
        getMainComponentAsync: async () => iconA, children: [],
      },
      {
        id: "61:2", type: "FRAME", name: "RightBox",
        width: 80, height: 64, relativeTransform: shift(196, 0), absoluteTransform: shift(196, 0),
        fills: [], strokes: [], children: [],
      },
    ],
  });
  const barInst = wire({
    id: "70:1", type: "INSTANCE", name: "BarInst",
    width: 200, height: 64, relativeTransform: ident, absoluteTransform: ident,
    getMainComponentAsync: async () => barMaster,
    overrides: [
      { id: "I70:1;61:1", overriddenFields: ["mainComponent"] },
    ],
    children: [
      {
        id: "I70:1;61:1", type: "INSTANCE", name: "LeftIcon",
        width: 44, height: 44, relativeTransform: shift(0, 10), absoluteTransform: shift(0, 10),
        fills: [{ type: "SOLID", color: { r: 0, g: 1, b: 0, a: 1 }, visible: true }],
        strokes: [],
        getMainComponentAsync: async () => iconB, children: [],
      },
      {
        id: "I70:1;61:2", type: "FRAME", name: "RightBox",
        width: 80, height: 64, relativeTransform: shift(60, 0), absoluteTransform: shift(60, 0),
        fills: [], strokes: [], children: [],
      },
      {
        id: "70:99", type: "FRAME", name: "SlotExtra",
        width: 10, height: 10, relativeTransform: ident, absoluteTransform: ident,
        fills: [], strokes: [], children: [],
      },
    ],
  });
  const page = wire({
    id: "0:1", type: "PAGE", name: "Page 1",
    children: [barInst], selection: [barInst],
  });
  const figma = {
    fileKey: "fk-derived",
    editorType: "figma",
    mixed,
    root: { name: "DerivedDoc", children: [page] },
    currentPage: page,
    getNodeByIdAsync: async () => null,
    getImageByHash: () => null,
    base64Encode: (b) => Buffer.from(b).toString("base64"),
  };
  const doc = JSON.parse(JSON.stringify(await exportDocument(figma, { disableRaster: true })));
  const expBar = doc.document.children[0].children.find((n) => n.id === "70:1");

  // Author overrides contain ONLY the swap on 61:1
  assert.equal(expBar.symbolData.symbolOverrides.length, 1);
  assert.deepEqual(expBar.symbolData.symbolOverrides[0].overriddenSymbolID, { sessionID: 60, localID: 2 });

  // Derived diffs contain computed geometry for 61:1 (vs swapped iconB 100->44 & transform) and 61:2 (shifted m02 196->60),
  // WITHOUT duplicating fillPaints from iconB and WITHOUT bogus guids:[] for SlotExtra 70:99.
  assert.ok(Array.isArray(expBar.derivedSymbolData));
  assert.ok(!expBar.derivedSymbolData.some((d) => !d.guidPath?.guids?.length));
  const dLeft = expBar.derivedSymbolData.find((d) => d.guidPath.guids[0].localID === 1);
  assert.deepEqual(dLeft.size, { x: 44, y: 44 });
  assert.equal(dLeft.transform.m12, 10);
  assert.equal(dLeft.fillPaints, undefined);
  const dRight = expBar.derivedSymbolData.find((d) => d.guidPath.guids[0].localID === 2);
  assert.equal(dRight.transform.m02, 60);
});

test("plugin/src/dot-field.js fuses export progress monotonically and ui.html removes curtain/bar elements", () => {
  const maxFront = computeMaxFront(STAGE_WIDTH, STAGE_HEIGHT);
  assert.ok(maxFront > 1.5);

  // 1. Scan phase: indeterminate wavefront uFront === -1, uLoad fades in, uPre rises only with hasTex
  const scan0 = computeLoaderUniforms({ phase: "scan", ratio: null, elapsedMs: 0, hasTex: false, texElapsedMs: 500, maxFront });
  const scanMid = computeLoaderUniforms({ phase: "scan", ratio: null, elapsedMs: 225, hasTex: false, texElapsedMs: 500, maxFront });
  const scan1NoTex = computeLoaderUniforms({ phase: "scan", ratio: null, elapsedMs: 500, hasTex: false, texElapsedMs: 500, maxFront });
  const scan1WithTex = computeLoaderUniforms({ phase: "scan", ratio: null, elapsedMs: 500, hasTex: true, texElapsedMs: 700, maxFront });
  assert.equal(scan0.uFront, -1);
  assert.equal(scan0.uLoad, 0);
  assert.ok(scanMid.uLoad > 0 && scanMid.uLoad < 1);
  assert.equal(scan1NoTex.uLoad, 1);
  assert.equal(scan1NoTex.uPre, 0);
  assert.ok(scan1WithTex.uPre > 0.3);

  // 2. Determinate export: uFront strictly monotonic non-decreasing and stays < maxFront until completion
  let prevFront = -Infinity;
  for (let i = 0; i <= 10; i += 1) {
    const r = i / 10;
    const u = computeLoaderUniforms({ phase: i === 10 ? "pack" : "rasters", ratio: r, elapsedMs: 1000, hasTex: true, texElapsedMs: 800, maxFront });
    assert.ok(u.uFront >= prevFront, `uFront regressed at ratio=${r}`);
    assert.ok(u.uFront < maxFront, `uFront must stay < maxFront during active export (got ${u.uFront} vs ${maxFront})`);
    prevFront = u.uFront;
  }

  // 3. Completion sweep: uFront sweeps past maxFront, uLoad -> 0, uPre === 0, uK -> 0
  const fin0 = computeLoaderUniforms({ phase: "pack", ratio: 1, elapsedMs: 2000, hasTex: true, texElapsedMs: 1500, finishMs: 0, startFront: prevFront, maxFront });
  const finMid = computeLoaderUniforms({ phase: "pack", ratio: 1, elapsedMs: 2300, hasTex: true, texElapsedMs: 1800, finishMs: 325, startFront: prevFront, maxFront });
  const finEnd = computeLoaderUniforms({ phase: "pack", ratio: 1, elapsedMs: 2650, hasTex: true, texElapsedMs: 2150, finishMs: 650, startFront: prevFront, maxFront });
  assert.ok(fin0.uFront < finMid.uFront && finMid.uFront < finEnd.uFront);
  assert.ok(finEnd.uFront > maxFront);
  assert.equal(finEnd.uLoad, 0);
  assert.equal(finEnd.uPre, 0);
  assert.equal(finEnd.uK, 0);

  // 4. Structural architecture invariants (zero globalThis.__rt* slots, zero silent catches, single-source constants, zero Unity domain terms)
  assert.equal(FRAME.btn, 28);
  assert.equal(HEIGHT, 52);
  assert.equal(ICON_SIZE, 14);
  assert.equal(ROW_HEIGHT, 32);
  assert.equal(ROW_INSET, 2);
  assert.equal(MAX_VISIBLE_ROWS, 5);
  assert.equal(HALF_ROW, 16);
  assert.equal(LIST_MAX_HEIGHT, 176);
  assert.equal(WELL_PAD, 4);
  assert.equal(GAP, 8);
  assert.equal(RADIUS_OUTER, 12);
  assert.equal(RADIUS_INNER, 8);
  assert.equal(RADIUS_KEYCAP, 4);
  assert.equal(RADIUS_INNER, RADIUS_OUTER - WELL_PAD);
  assert.equal(TEXT_INSET, 12);
  assert.equal(STAGE_WIDTH, 256);
  assert.equal(STAGE_HEIGHT, 160);
  assert.equal(MAX_H, 284);
  assert.equal(MOTION_MS, 200);
  assert.equal(EXPO_DECAY, 10);
  assert.equal(FINISH_DURATION_MS, 650);

  const exportDocSrc = readFileSync(join(here, "src", "export-doc.mjs"), "utf8");
  const controllerSrc = readFileSync(join(here, "src", "controller.js"), "utf8");
  const panelSrc = readFileSync(join(here, "src", "panel.js"), "utf8");
  const motionSrc = readFileSync(join(here, "src", "motion.js"), "utf8");
  const dotFieldSrc = readFileSync(join(here, "src", "dot-field.js"), "utf8");
  const appSrc = readFileSync(join(here, "src", "app.js"), "utf8");
  const pasteSrc = readFileSync(join(here, "src", "paste.js"), "utf8");
  const zipSrc = readFileSync(join(here, "src", "zip.js"), "utf8");
  const protocolSrc = readFileSync(join(here, "src", "protocol.js"), "utf8");

  assert.equal(/globalThis\.__rt/.test(exportDocSrc), false);
  assert.equal(/globalThis\.__rt/.test(controllerSrc), false);

  for (const [name, src] of [
    ["export-doc.mjs", exportDocSrc],
    ["controller.js", controllerSrc],
    ["panel.js", panelSrc],
    ["motion.js", motionSrc],
    ["dot-field.js", dotFieldSrc],
    ["app.js", appSrc],
    ["paste.js", pasteSrc],
    ["zip.js", zipSrc],
    ["protocol.js", protocolSrc],
  ]) {
    assert.equal(/catch\s*(\([^)]*\))?\s*\{\s*\}/.test(src), false, `empty catch block forbidden in ${name}`);
    const cleaned = src.replace('"Figma Unity Roundtrip"', "");
    assert.equal(/\b(unity|prefab|recttransform|ugui|canvasgroup|csharp)\b/i.test(cleaned), false, `Unity term leaked into Figma endpoint file ${name}`);
  }

  assert.equal(protocolSrc.includes("export const IMAGE_UNIT_WEIGHT = 0.2"), true);
  assert.equal(/IMAGE_UNIT_WEIGHT\s*=/.test(exportDocSrc), false);
  assert.equal(/IMAGE_UNIT_WEIGHT\s*=/.test(panelSrc), false);

  assert.equal(dotFieldSrc.includes("STAGE_WIDTH") && dotFieldSrc.includes("STAGE_HEIGHT") && dotFieldSrc.includes("RADIUS_OUTER"), true);
  assert.equal(dotFieldSrc.includes("Math.random"), false);
  assert.equal(hashSeed("1:2,1:3"), hashSeed("1:2,1:3"));
  assert.notEqual(hashSeed("1:2"), hashSeed("1:3"));
  const docSeed = hashSeed("document");
  assert.ok(docSeed >= 0 && docSeed < 1000);

  const uiHtml = readFileSync(join(here, "ui.html"), "utf8");
  for (const btnId of ["errcopy", "errclose", "pin", "qclear", "go", "cancelbtn"]) {
    const tagMatch = uiHtml.match(new RegExp(`<button[^>]*id="${btnId}"[^>]*>`));
    assert.ok(tagMatch, `button #${btnId} present`);
    assert.equal(tagMatch[0].includes("title="), false, `native title= forbidden on #${btnId}`);
  }
});

test("plugin/src/motion.js enforces algebraic height conservation, zero 1-item scrollbar flash, and collapse stageKeepAlive invariants", () => {
  const idle0 = poseOf({ k: "idle", queueCount: 0 });
  const idleSel = poseOf({ k: "idle", queueCount: 0, hasFreshSel: true });
  const q1 = poseOf({ k: "idle", queueCount: 1 });
  const q3 = poseOf({ k: "idle", queueCount: 3 });
  const q4 = poseOf({ k: "idle", queueCount: 4 });
  const q7 = poseOf({ k: "idle", queueCount: 7 });
  const q6Err = poseOf({ k: "failed", queueCount: 6, hasError: true });
  const run = poseOf({ k: "running", queueCount: 4 });
  const saved = poseOf({ k: "saved", queueCount: 4 });

  const cases = [
    ["idle->running", idle0, run],
    ["running->saved", run, saved],
    ["saved->idle", saved, idle0],
    ["idle->q1", idleSel, q1],
    ["q4->q3", q4, q3],
    ["q1->q7", q1, q7],
    ["q6Err->run", q6Err, run],
    ["run->q6Err", run, q6Err],
  ];
  const samples = [0, 0.1, 0.25, 0.5, 0.75, 0.9, 1.0];

  for (const [name, from, to] of cases) {
    const tr = createTransition(from, to, MOTION_MS);
    let prevH = from.hostH;
    const increasing = to.hostH >= from.hostH;
    for (const u of samples) {
      const f = sampleTransition(tr, u * MOTION_MS);
      assert.equal(f.bodyH + f.errH + HEIGHT, f.hostH, `${name} u=${u} broke algebraic height conservation`);
      assert.ok(f.hostH >= HEIGHT && f.hostH <= MAX_H, `${name} u=${u} out of bounds: ${f.hostH}`);
      if (increasing) assert.ok(f.hostH >= prevH, `${name} u=${u} height regressed`);
      else assert.ok(f.hostH <= prevH, `${name} u=${u} height increased during shrink`);
      prevH = f.hostH;

      // Scrollbar must NEVER enable when target <= 5 or while u < 1
      if (to.queueCount <= MAX_VISIBLE_ROWS || to.k === "running" || to.k === "saved" || u < 1) {
        assert.equal(f.scrollable, false, `${name} u=${u} flashed scrollbar unexpectedly`);
      } else {
        assert.equal(f.scrollable, true, `${name} u=1 should allow scrollbar`);
      }

      // Stage canvas stays alive throughout collapse until u === 1
      if (name === "saved->idle") {
        assert.equal(f.stageKeepAlive, u < 1, `saved->idle u=${u} stageKeepAlive mismatch`);
      }
    }
  }

  // Interrupted mid-flight transition continuity
  const midTr = createTransition(idle0, run, MOTION_MS);
  const midFrame = sampleTransition(midTr, MOTION_MS * 0.4);
  const interruptedPose = frameToPose(midFrame, saved);
  assert.equal(interruptedPose.hostH, midFrame.hostH);
  assert.equal(interruptedPose.bodyH, midFrame.bodyH);
  assert.equal(interruptedPose.stageAlive, true);

  // Tail decay convergence: EXPO_DECAY = 10 leaves < 0.25px residual at u = 0.99 (zero 1px final-frame jump).
  const tailResidual = (1 - easeOutExpo(0.99)) * (q7.hostH - idle0.hostH);
  assert.ok(tailResidual < 0.25, `tail residual too large: ${tailResidual}`);
  const nearEnd = sampleTransition(createTransition(idle0, q7, MOTION_MS), MOTION_MS * 0.99);
  assert.ok(Math.abs(q7.hostH - nearEnd.hostH) <= 1);
  assert.equal(easeOutExpo(1), 1);
});

test("plugin/src/export-doc.mjs supports cooperative cancellation via options.isCancelled", async () => {
  const { figma } = createPluginEnv({ cloneShouldThrow: true });
  await assert.rejects(
    () => exportDocument(figma, { isCancelled: () => true }),
    (err) => Boolean(err && err.cancelled === true),
  );
});

test("plugin/src/dot-field.js and export-doc.mjs compute multi-snapshot collage rects and emit up to 4 pruned early snapshots", async () => {
  const insideAndDisjoint = (rects, W = 256, H = 160, pad = 10) => {
    for (let i = 0; i < rects.length; i += 1) {
      const a = rects[i];
      assert.ok(a.w > 0 && a.h > 0);
      assert.ok(a.x >= pad && a.y >= pad && a.x + a.w <= W - pad + 1e-6 && a.y + a.h <= H - pad + 1e-6);
      for (let j = i + 1; j < rects.length; j += 1) {
        const b = rects[j];
        const sep = a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y;
        assert.ok(sep, `rects ${i} and ${j} overlap`);
      }
    }
  };

  // 2 portrait/modal layers -> 2x1 side-by-side
  const r2Port = computeCollageRects([{ w: 375, h: 812 }, { w: 320, h: 240 }], 256, 160);
  assert.equal(r2Port.length, 2);
  assert.equal(r2Port[0].y, r2Port[1].y);
  assert.ok(r2Port[1].x > r2Port[0].x);
  insideAndDisjoint(r2Port);

  // 2 wide banners -> 1x2 stacked
  const r2Wide = computeCollageRects([{ w: 800, h: 200 }, { w: 800, h: 200 }], 256, 160);
  assert.equal(r2Wide.length, 2);
  assert.equal(r2Wide[0].x, r2Wide[1].x);
  assert.ok(r2Wide[1].y > r2Wide[0].y);
  insideAndDisjoint(r2Wide);

  // 3 layers -> 2x2 with centered 3rd tile
  const r3 = computeCollageRects([{ w: 200, h: 300 }, { w: 200, h: 300 }, { w: 200, h: 300 }], 256, 160);
  assert.equal(r3.length, 3);
  assert.equal(r3[2].x, (256 - r3[2].w) / 2);
  insideAndDisjoint(r3);

  // export-doc multi-snapshot emission vs overlapping-root pruning
  const mixed = Symbol("figma.mixed");
  const ident = [[1, 0, 0], [0, 1, 0]];
  const pngBytes = (tag) => Uint8Array.from([0x89, 0x50, 0x4e, 0x47, tag & 0xff, 1, 2, 3]);
  const wire = (n, byId) => {
    byId.set(n.id, n);
    n.findAll = (pred) => (n.children ?? []).flatMap((c) => (pred(c) ? [c, ...c.findAll(pred)] : c.findAll(pred)));
    n.findOne = (pred) => {
      for (const c of n.children ?? []) {
        if (pred(c)) return c;
        const h = c.findOne(pred);
        if (h) return h;
      }
      return null;
    };
    for (const c of n.children ?? []) { c.parent = n; wire(c, byId); }
    return n;
  };

  const byId = new Map();
  const childNested = {
    id: "700:2", type: "FRAME", name: "ChildModal", width: 200, height: 150,
    relativeTransform: ident, absoluteTransform: ident, fills: [], strokes: [],
    exportAsync: async () => pngBytes(2), children: [],
  };
  const modalA = wire({
    id: "700:1", type: "FRAME", name: "BindPhone", width: 375, height: 812,
    relativeTransform: ident, absoluteTransform: ident, fills: [], strokes: [],
    exportAsync: async () => pngBytes(1), children: [childNested],
  }, byId);
  const modalB = wire({
    id: "700:3", type: "FRAME", name: "UnbindPhone", width: 375, height: 812,
    relativeTransform: ident, absoluteTransform: ident, fills: [], strokes: [],
    exportAsync: async () => pngBytes(3), children: [],
  }, byId);
  const page = wire({ id: "0:1", type: "PAGE", name: "Page 1", children: [modalA, modalB], selection: [modalA, modalB] }, byId);
  const figma = {
    fileKey: "fk-snap", editorType: "figma", mixed,
    root: { name: "SnapDoc", children: [page] },
    currentPage: page,
    getNodeByIdAsync: async (id) => byId.get(id) ?? null,
    getImageByHash: () => null,
    base64Encode: (b) => Buffer.from(b).toString("base64"),
  };

  // Case 1: 2 disjoint selected layers -> 2 early snapshots with index/total, overlapping scan
  const snaps1 = [];
  await exportDocument(figma, {
    disableRaster: true,
    onSnapshot: (b64, w, h, meta) => { snaps1.push({ b64, w, h, meta: { index: meta.index, total: meta.total } }); },
  });
  assert.equal(snaps1.length, 2);
  assert.deepEqual(snaps1.map((s) => s.meta), [{ index: 0, total: 2 }, { index: 1, total: 2 }]);
  
  // Case 2: parent + nested child selected -> pruned to 1 snapshot
  const snaps2 = [];
  await exportDocument(figma, {
    payload: { nodeIds: ["700:1", "700:2"] },
    disableRaster: true,
    onSnapshot: (b64, w, h, meta) => { snaps2.push({ b64, w, h, meta: { index: meta.index, total: meta.total } }); },
  });
  assert.equal(snaps2.length, 1);
  assert.deepEqual(snaps2[0].meta, { index: 0, total: 1 });
});

test("plugin/src/export-doc.mjs exports CONNECTOR, annotations, overlay*, sharedPluginData, and fast structural options with zero unsupported noise", async () => {
  const ident = [[1, 0, 0], [0, 1, 0]];
  const wire = (n, byId) => {
    byId.set(n.id, n);
    n.findAll = (pred) => (n.children ?? []).flatMap((c) => (pred(c) ? [c, ...c.findAll(pred)] : c.findAll(pred)));
    for (const c of n.children ?? []) { c.parent = n; wire(c, byId); }
    return n;
  };
  const byId = new Map();
  const masterChild = {
    id: "10:2", type: "TEXT", name: "Num", width: 20, height: 20,
    relativeTransform: [[1, 0, 5], [0, 1, 5]], absoluteTransform: [[1, 0, 5], [0, 1, 5]],
    absoluteBoundingBox: { x: 5, y: 5, width: 20, height: 20 },
    characters: "0", fontName: { family: "Inter", style: "Regular" }, fontSize: 16,
    children: [],
  };
  const master = wire({
    id: "10:0", type: "COMPONENT", name: "Pin", width: 68, height: 68,
    relativeTransform: ident, absoluteTransform: ident,
    absoluteBoundingBox: { x: 0, y: 0, width: 68, height: 68 },
    children: [masterChild],
  }, byId);
  const subTxt = {
    id: "I20:1;10:2", type: "TEXT", name: "Num", width: 20, height: 20,
    relativeTransform: [[1, 0, 5], [0, 1, 5]], absoluteTransform: [[1, 0, 105], [0, 1, 205]],
    absoluteBoundingBox: { x: 105, y: 205, width: 20, height: 20 },
    characters: "1", fontName: { family: "Inter", style: "Regular" }, fontSize: 16,
    getSharedPluginDataKeys: (ns) => (ns === "testns" ? ["r:ct:pin"] : []),
    getSharedPluginData: (_ns, k) => (k === "r:ct:pin" ? "I20:1;10:2" : ""),
    children: [],
  };
  const pinInst = {
    id: "20:1", type: "INSTANCE", name: "Pin 1", width: 68, height: 68,
    relativeTransform: [[1, 0, 100], [0, 1, 200]], absoluteTransform: [[1, 0, 100], [0, 1, 200]],
    absoluteBoundingBox: { x: 100, y: 200, width: 68, height: 68 },
    componentProperties: { "Code#1:0": { type: "TEXT", value: "1" } },
    async getMainComponentAsync() { return master; },
    getSharedPluginDataKeys: (ns) => (ns === "testns" ? ["r:p:btn"] : []),
    getSharedPluginData: (_ns, k) => (k === "r:p:btn" ? "20:1" : ""),
    children: [subTxt],
  };
  const modal = {
    id: "30:1", type: "FRAME", name: "ConfirmModal", width: 800, height: 600,
    relativeTransform: [[1, 0, 500], [0, 1, 200]], absoluteTransform: [[1, 0, 500], [0, 1, 200]],
    absoluteBoundingBox: { x: 500, y: 200, width: 800, height: 600 },
    overlayPositionType: "CENTER",
    overlayBackground: { type: "SOLID_COLOR", color: { r: 0, g: 0, b: 0, a: 0.6 } },
    overlayBackgroundInteraction: "CLOSE_ON_CLICK_OUTSIDE",
    annotations: [{ label: "Confirm dialog", labelMarkdown: "**Confirm** dialog", categoryId: "cat-1" }],
    fills: [{ type: "IMAGE", imageHash: "img-skip-me", visible: true }],
    children: [],
  };
  const conn = {
    id: "40:1", type: "CONNECTOR", name: "[1] Open modal", width: 300, height: 20,
    relativeTransform: [[1, 0, 168], [0, 1, 234]], absoluteTransform: [[1, 0, 168], [0, 1, 234]],
    absoluteBoundingBox: { x: 168, y: 234, width: 300, height: 20 },
    connectorStart: { endpointNodeId: "20:1", magnet: "RIGHT" },
    connectorEnd: { endpointNodeId: "30:1", position: { x: 0, y: 300 } },
    connectorLineType: "ELBOWED",
    connectorStartStrokeCap: "NONE",
    connectorEndStrokeCap: "ARROW_LINES",
    text: { characters: "[1] Open modal", fontSize: 40, fontName: { family: "Inter", style: "Regular" } },
    getSharedPluginDataKeys: (ns) => (ns === "testns" ? ["r:j:abc:10:0"] : []),
    getSharedPluginData: (_ns, k) => (k === "r:j:abc:10:0" ? "40:1" : ""),
    children: [],
  };
  const page = wire({
    id: "0:1", type: "PAGE", name: "Page 1", children: [master, pinInst, modal, conn], selection: [],
    getSharedPluginDataKeys: (ns) => (ns === "testns" ? ["k:page"] : []),
    getSharedPluginData: (_ns, k) => (k === "k:page" ? "0:1" : ""),
  }, byId);
  let imageBytesFetched = 0;
  const figma = {
    fileKey: "fk-full", editorType: "figma", mixed: Symbol("mixed"),
    __sceneGraph: { get: (id) => (id === "40:1" ? { connectorControlPoints: [{ position: { x: 300, y: 234 }, axis: { x: 1, y: 0 } }] } : null) },
    root: { name: "FullDoc", children: [page] },
    currentPage: page,
    async loadAllPagesAsync() {},
    getNodeByIdAsync: async (id) => byId.get(id) ?? null,
    getImageByHash: () => ({ async getBytesAsync() { imageBytesFetched += 1; return Uint8Array.from([1]); } }),
    base64Encode: (b) => Buffer.from(b).toString("base64"),
  };

  // Mode 1: Fast structural read with pluginNamespaces + absolute bounds + expanded instances + disableImages/Raster
  const res = JSON.parse(JSON.stringify(await exportDocument(figma, {
    payload: { scope: "document", disableRaster: true, disableImages: true, includeAbsoluteBounds: true, expandInstances: true, pluginNamespaces: ["testns"] },
  })));
  assert.equal(imageBytesFetched, 0);
  assert.equal(res.unsupported ?? undefined, undefined, `unexpected unsupported: ${JSON.stringify(res.unsupported)}`);
  const outPage = res.document.children.find((p) => p.id === "0:1");
  assert.deepEqual(outPage.sharedPluginData, { testns: { "k:page": "0:1" } });

  const outPin = outPage.children.find((n) => n.id === "20:1");
  assert.equal(outPin.componentId, "10:0");
  assert.deepEqual(outPin.absoluteBoundingBox, { x: 100, y: 200, width: 68, height: 68 });
  assert.deepEqual(outPin.sharedPluginData, { testns: { "r:p:btn": "20:1" } });
  assert.equal(outPin.children[0].id, "I20:1;10:2");
  assert.deepEqual(outPin.children[0].sharedPluginData, { testns: { "r:ct:pin": "I20:1;10:2" } });

  const outModal = outPage.children.find((n) => n.id === "30:1");
  assert.equal(outModal.overlayPositionType, "CENTER");
  assert.equal(outModal.overlayBackgroundInteraction, "CLOSE_ON_CLICK_OUTSIDE");
  assert.equal(outModal.annotations[0].label, "Confirm dialog");

  const outConn = outPage.children.find((n) => n.id === "40:1");
  assert.equal(outConn.type, "CONNECTOR");
  assert.deepEqual(outConn.connectorStart, { mode: "node-magnet", endpointNodeId: "20:1", magnet: "RIGHT" });
  assert.deepEqual(outConn.connectorEnd, { mode: "node-position", endpointNodeId: "30:1", position: { x: 0, y: 300 } });
  assert.equal(outConn.connectorLineType, "ELBOWED");
  assert.equal(outConn.connectorEndStrokeCap, "ARROW_LINES");
  assert.deepEqual(outConn.textData, { characters: "[1] Open modal" });
  assert.equal(outConn.fontSize, 40);
  assert.deepEqual(outConn.connectorControlPoints, [{ position: { x: 300, y: 234 }, axis: { x: 1, y: 0 } }]);
  assert.deepEqual(outConn.sharedPluginData, { testns: { "r:j:abc:10:0": "40:1" } });

  // Mode 2: Default options (no pluginNamespaces) keep zero sharedPluginData
  const resDef = await exportDocument(figma, { disableRaster: true });
  const defPin = resDef.document.children[0].children.find((n) => n.id === "20:1");
  assert.equal(defPin.sharedPluginData, undefined);
  assert.equal(defPin.absoluteBoundingBox, undefined);
  assert.equal(resDef.unsupported ?? undefined, undefined, `default unsupported: ${JSON.stringify(resDef.unsupported)}`);
});

test("plugin download hardening transitions directly running -> saved and attaches <a download> without timer hops", () => {
  const running = reduce(initial, { type: "start" });
  assert.equal(running.k, "running");

  const saved = reduce(running, { type: "done", bytes: 4096 });
  assert.equal(saved.k, "saved");
  assert.equal(saved.bytes, 4096);
  const chSaved = chrome(saved, 2);
  assert.equal(chSaved.tone, "saved");
  assert.equal(chSaved.verb, "Saved");
  assert.equal(chSaved.meta, "4 KB");
  assert.equal(chSaved.label, "Saved 4 KB");
  assert.equal(chSaved.disabled, false);
  assert.equal(reduce(saved, { type: "settle" }).k, "idle");

  const appJs = readFileSync(join(here, "src", "app.js"), "utf8");
  assert.equal(appJs.includes("PACK_PAINT_YIELD_MS"), false);
  assert.equal(appJs.includes("BLOB_REVOKE_DELAY_MS"), false);
  assert.equal(appJs.includes("packTimer"), false);
  assert.equal(appJs.includes("hasTransientActivation"), false);
  const docHandlerSlice = appJs.slice(appJs.indexOf("if (m.type !== 'doc')"), appJs.indexOf("function start(nodeIds)"));
  assert.equal(docHandlerSlice.includes("setTimeout"), false);
  const triggerSlice = appJs.slice(appJs.indexOf("function triggerDownload"), appJs.indexOf("window.onmessage"));
  assert.equal(triggerSlice.includes("setTimeout"), false);
  assert.equal(triggerSlice.includes("document.body.appendChild"), true);
});
