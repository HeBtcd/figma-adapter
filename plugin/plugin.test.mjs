import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { extractFigZipEntry, parseFig } from "figma-format/fig";
import { zipStore, b64ToBytes } from "./src/zip.js";
import { parsePaste, fileKeyOf } from "./src/paste.js";
import { initial, reduce, chrome, percent, workRatio, formatBytes, IMAGE_UNIT_WEIGHT, STAGE_HEIGHT } from "./src/panel.js";
import { resolveDesign } from "../translator/resolve.mjs";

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

  const sandbox = { globalThis: {} };
  sandbox.globalThis = sandbox;
  vm.runInNewContext(exportDocSource, sandbox);
  const doc = JSON.parse(JSON.stringify(await sandbox.globalThis.__rtJob(figma, { disableRaster: true })));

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

    const sandbox = { globalThis: {} };
    sandbox.globalThis = sandbox;
    vm.runInNewContext(exportDocSource, sandbox);
    const doc = JSON.parse(JSON.stringify(await sandbox.globalThis.__rtJob(figma, {})));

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
    const sandbox = { globalThis: {} };
    sandbox.globalThis = sandbox;
    vm.runInNewContext(exportDocSource, sandbox);
    const rawDoc = await sandbox.globalThis.__rtJob(figma, {});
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
    const sandbox = { globalThis: {}, __rtPayload: { scope: "document" } };
    sandbox.globalThis = sandbox;
    vm.runInNewContext(exportDocSource, sandbox);
    const doc = JSON.parse(JSON.stringify(await sandbox.globalThis.__rtJob(figma, {})));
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
    const sandbox = { globalThis: {}, __rtPayload: { nodeIds: ["60:1", "60:2", "60:1"] } };
    sandbox.globalThis = sandbox;
    vm.runInNewContext(exportDocSource, sandbox);
    const doc = JSON.parse(JSON.stringify(await sandbox.globalThis.__rtJob(figma, {})));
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
  assert.equal(STAGE_HEIGHT, 158);

  // 1. Scan reports null ratio (no fake percentage bar during discovery)
  assert.equal(workRatio("scan", 50, 100, 0), null);
  assert.equal(workRatio("pack", 0, 0, 0.4), 1);

  // 2. Phase machine produces clean GUI { verb, meta } with zero middot and monotonic locked weights
  let st = reduce(initial, { type: "start" });
  st = reduce(st, { type: "progress", phase: "scan", done: 50, total: 0 });
  let ch = chrome(st);
  assert.equal(ch.verb, "Scanning");
  assert.equal(ch.meta, "50");
  assert.equal(ch.ratio, null);
  assert.equal(ch.fill, "");
  assert.equal(ch.label.includes("·"), false);

  const totalW = IMAGE_UNIT_WEIGHT * 5 + 10 + 1;
  st = reduce(st, { type: "progress", phase: "images", done: 2, total: 5, weightDone: 0.4, weightTotal: totalW });
  ch = chrome(st);
  assert.equal(ch.verb, "Loading images");
  assert.equal(ch.meta, "2 / 5");
  assert.equal(ch.label.includes("·"), false);
  const w1 = st.highWater;
  assert.ok(w1 > 0 && w1 < 0.1);

  st = reduce(st, { type: "progress", phase: "rasters", done: 3, total: 10, weightDone: 4, weightTotal: totalW });
  ch = chrome(st);
  assert.equal(ch.verb, "Rendering");
  assert.equal(ch.meta, "3 / 10");
  assert.ok(st.highWater > w1);
  const w2 = st.highWater;

  st = reduce(st, { type: "progress", phase: "previews", done: 1, total: 1, weightDone: totalW, weightTotal: totalW });
  ch = chrome(st);
  assert.equal(ch.verb, "Previews");
  assert.equal(ch.meta, "1 / 1");
  assert.equal(st.highWater, 1);
  assert.ok(st.highWater >= w2);

  st = reduce(st, { type: "progress", phase: "pack", done: 0, total: 1, weightDone: 1, weightTotal: 1 });
  ch = chrome(st);
  assert.equal(ch.verb, "Packing");
  assert.equal(ch.meta, "");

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
  const sandbox = {
    globalThis: {},
    __rtOnProgress: (_done, _total, meta) => {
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
    __rtOnSnapshot: (b64, width, height) => {
      snapshots.push({ b64, width, height, scannedBefore: events.reduce((a, e) => a + (e.done ?? 0), 0) });
    },
  };
  sandbox.globalThis = sandbox;
  vm.runInNewContext(exportDocSource, sandbox);
  await sandbox.globalThis.__rtJob(figma, {});

  assert.equal(snapshots.length, 1, "early snapshot emitted once");
  assert.equal(snapshots[0].width, 320);
  assert.equal(snapshots[0].height, 240);
  assert.equal(snapshots[0].b64, Buffer.from(pngBytes(2)).toString("base64"));
  assert.equal(snapshots[0].scannedBefore, 0, "snapshot emitted BEFORE scanning any nodes");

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
  const sandbox = { globalThis: {} };
  sandbox.globalThis = sandbox;
  vm.runInNewContext(exportDocSource, sandbox);
  const doc = JSON.parse(JSON.stringify(await sandbox.globalThis.__rtJob(figma, { disableRaster: true })));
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
