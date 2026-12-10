import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { deflateRawSync } from "node:zlib";
import { encodeKiwiSchema, encodeKiwiMessage } from "figma-format/kiwi";
import { decodeSchemaChunk, geometryBlobToSVGPath, parseFigWithFormat } from "./fig-codec.mjs";
import { fig2design } from "./fig2design.mjs";
import { resolveDesign } from "./resolve.mjs";
import {
  propValueFromKiwi,
  decComponentPropRefs,
  styledSegmentsFromTextData,
  canonicalizeNode,
  buildFieldOfEnum,
} from "./document-library.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "..");
const figFixture = join(here, "fixtures", "example.fig");

function f32Bytes(...nums) {
  const buf = new ArrayBuffer(nums.length * 4);
  const view = new DataView(buf);
  nums.forEach((n, i) => view.setFloat32(i * 4, n, true));
  return new Uint8Array(buf);
}

function concatBytes(...parts) {
  const total = parts.reduce((a, p) => a + p.length, 0);
  const out = new Uint8Array(total);
  let off = 0;
  for (const p of parts) {
    out.set(p, off);
    off += p.length;
  }
  return out;
}

function buildFigArchive(schema, message) {
  const schemaBytes = encodeKiwiSchema(schema);
  const msgBytes = encodeKiwiMessage(schema, message, { rootType: "Message" });
  const c0 = deflateRawSync(schemaBytes);
  const c1 = deflateRawSync(msgBytes);
  const header = new Uint8Array(12);
  header.set(Buffer.from("fig-kiwi", "ascii"), 0);
  const hv = new DataView(header.buffer);
  hv.setUint32(8, 0, true);
  const lenBuf = (n) => {
    const b = new Uint8Array(4);
    new DataView(b.buffer).setUint32(0, n, true);
    return b;
  };
  return concatBytes(header, lenBuf(c0.length), c0, lenBuf(c1.length), c1);
}

function buildRichFigFixture() {
  const baseFig = parseFigWithFormat(readFileSync(figFixture));
  const schema = baseFig.schema;
  const cmdBlob = concatBytes(
    Uint8Array.of(1), f32Bytes(0, 0),
    Uint8Array.of(2), f32Bytes(10, 0),
    Uint8Array.of(3), f32Bytes(15, 5, 10, 10),
    Uint8Array.of(4), f32Bytes(8, 12, 2, 12, 0, 10),
    Uint8Array.of(0),
  );
  const overrideBlob = concatBytes(
    Uint8Array.of(1), f32Bytes(0, 0),
    Uint8Array.of(2), f32Bytes(24, 0),
    Uint8Array.of(2), f32Bytes(24, 24),
    Uint8Array.of(0),
  );
  const badBlob = Uint8Array.of(99);
  const g = (s, l) => ({ sessionID: s, localID: l });
  const ident = { m00: 1, m01: 0, m02: 0, m10: 0, m11: 1, m12: 0 };
  const nodeChanges = [
    { guid: g(0, 0), type: "DOCUMENT", name: "RichDoc" },
    { guid: g(0, 1), type: "CANVAS", name: "Page 1", parentIndex: { guid: g(0, 0), position: "a" } },
    { guid: g(0, 2), type: "CANVAS", name: "Internal Only Canvas", internalOnly: true, parentIndex: { guid: g(0, 0), position: "b" } },
    {
      guid: g(2, 1), type: "TEXT", name: "FillStyle", styleType: "FILL", key: "style-fill-k",
      parentIndex: { guid: g(0, 2), position: "a" }, internalOnly: true,
      fillPaints: [{ type: "SOLID", color: { r: 0.9, g: 0.2, b: 0.1, a: 1 }, opacity: 1, visible: true, blendMode: "NORMAL" }],
    },
    {
      guid: g(2, 2), type: "TEXT", name: "TextStyle", styleType: "TEXT", key: "style-text-k",
      parentIndex: { guid: g(0, 2), position: "b" }, internalOnly: true,
      fontSize: 18, fontName: { family: "Inter", style: "Bold", postscript: "Inter-Bold" },
    },
    {
      guid: g(3, 1), type: "FRAME", isStateGroup: true, name: "ChipSet",
      parentIndex: { guid: g(0, 2), position: "c" }, internalOnly: true,
      size: { x: 120, y: 80 }, transform: ident,
    },
    {
      guid: g(3, 2), type: "SYMBOL", name: "State=Default", componentKey: "chip-default-key",
      parentIndex: { guid: g(3, 1), position: "a" }, internalOnly: true,
      size: { x: 100, y: 40 }, transform: ident,
      stackMode: "HORIZONTAL", stackSpacing: 8, stackWrap: "WRAP", stackCounterSpacing: 4,
      componentPropDefs: [
        { id: g(9, 1), name: "Label", type: "TEXT", initialValue: { textValue: { characters: "Default" } }, sortPosition: "a", isDeleted: false },
        { id: g(9, 2), name: "ShowIcon", type: "BOOL", initialValue: { boolValue: true }, sortPosition: "b", isDeleted: false },
      ],
    },
    {
      guid: g(3, 3), type: "VECTOR", name: "Icon", overrideKey: g(90, 1),
      parentIndex: { guid: g(3, 2), position: "a" }, internalOnly: true,
      size: { x: 16, y: 16 }, transform: ident, miterLimit: 2,
      fillGeometry: [{ commandsBlob: 0, windingRule: "ODD", styleID: 0 }],
      fillPaints: [{
        type: "GRADIENT_LINEAR", opacity: 1, visible: true, blendMode: "NORMAL",
        stops: [{ position: 0, color: { r: 1, g: 0, b: 0, a: 1 } }, { position: 1, color: { r: 0, g: 0, b: 1, a: 1 } }],
        transform: ident,
      }],
      componentPropRefs: [{ nodeField: 0, componentPropNodeField: "VISIBLE", defID: g(9, 2), isDeleted: false }],
    },
    {
      guid: g(3, 4), type: "TEXT", name: "Title", overrideKey: g(90, 2),
      parentIndex: { guid: g(3, 2), position: "b" }, internalOnly: true,
      size: { x: 60, y: 20 }, transform: { ...ident, m02: 20 },
      textData: {
        characters: "Hello",
        characterStyleIDs: [0, 0, 1, 1, 1],
        styleOverrideTable: [{ styleID: 1, fontSize: 16, fontName: { family: "Inter", style: "Bold", postscript: "Inter-Bold" } }],
      },
      fontName: { family: "Inter", style: "Regular", postscript: "Inter-Regular" },
      fontSize: 14,
      lineHeight: { value: 0, units: "RAW" },
      letterSpacing: { value: 2, units: "PIXELS" },
      componentPropRefs: [{ nodeField: 0, componentPropNodeField: "TEXT_DATA", defID: g(9, 1), isDeleted: false }],
    },
    {
      guid: g(1, 10), type: "FRAME", name: "Screen",
      parentIndex: { guid: g(0, 1), position: "a" },
      size: { x: 320, y: 240 }, transform: ident,
      stackMode: "VERTICAL", stackSpacing: 12,
      effects: [{ type: "FOREGROUND_BLUR", radius: 6, visible: true, blendMode: "NORMAL" }],
    },
    {
      guid: g(1, 11), type: "BOOLEAN_OPERATION", name: "XorShape", booleanOperation: "XOR",
      parentIndex: { guid: g(1, 10), position: "a" },
      size: { x: 40, y: 40 }, transform: ident,
      stackPositioning: "ABSOLUTE", stackChildPrimaryGrow: 1, stackChildAlignSelf: "STRETCH",
      minSize: { value: { x: 10, y: 12 } }, maxSize: { value: { x: 200, y: 220 } },
      scrollDirection: "VERTICAL",
      fillGeometry: [{ commandsBlob: 0, windingRule: "NONZERO", styleID: 0 }],
    },
    {
      guid: g(1, 12), type: "VECTOR", name: "BadPathNode",
      parentIndex: { guid: g(1, 10), position: "b" },
      size: { x: 10, y: 10 }, transform: ident,
      fillGeometry: [{ commandsBlob: 2, windingRule: "NONZERO", styleID: 0 }],
    },
    {
      guid: g(1, 13), type: "TEXT", name: "StyledText",
      parentIndex: { guid: g(1, 10), position: "c" },
      size: { x: 80, y: 24 }, transform: ident,
      textData: { characters: "Styled" },
      styleIdForFill: { guid: g(2, 1) },
      styleIdForText: { guid: g(2, 2) },
    },
    {
      guid: g(1, 14), type: "INSTANCE", name: "Chip",
      parentIndex: { guid: g(1, 10), position: "d" },
      size: { x: 100, y: 40 }, transform: ident,
      symbolData: {
        symbolID: g(3, 2),
        symbolOverrides: [
          { guidPath: { guids: [g(90, 1)] }, fillGeometry: [{ commandsBlob: 1, windingRule: "NONZERO", styleID: 0 }] },
        ],
      },
      componentPropAssignments: [
        { defID: g(9, 1), value: { textValue: { characters: "Assigned" } } },
      ],
    },
    {
      guid: g(1, 15), type: "RECTANGLE", name: "BgImg",
      parentIndex: { guid: g(1, 10), position: "e" },
      size: { x: 32, y: 32 }, transform: ident,
      backgroundPaints: [{ type: "IMAGE", image: { hash: Uint8Array.from([0xaa, 0xbb]) }, imageScaleMode: "FILL", visible: true, blendMode: "NORMAL" }],
      pluginData: [{ key: "_carry.imageAliases", value: JSON.stringify({ aabb: "alias-img" }) }],
    },
    {
      guid: g(99, 1), type: "FRAME", name: "OrphanNoParent",
    },
  ];
  return buildFigArchive(schema, { type: "NODE_CHANGES", sessionID: 0, ackID: 0, nodeChanges, blobs: [{ bytes: cmdBlob }, { bytes: overrideBlob }, { bytes: badBlob }] });
}

test("plugin/build.mjs generates syntax-valid plugin output to --out", () => {
  const dir = mkdtempSync(join(tmpdir(), "figma-adapter-plugin-"));
  try {
    const outCode = join(dir, "code.js");
    execFileSync(process.execPath, [join(repoRoot, "plugin", "build.mjs"), "--out", outCode], {
      cwd: repoRoot,
      encoding: "utf8",
    });
    assert.equal(existsSync(outCode), true);
    execFileSync(process.execPath, ["--check", outCode], { encoding: "utf8" });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("CLI fig2design -> resolve -> bundle produces deterministic resolved design JSON", async () => {
  const dir = mkdtempSync(join(tmpdir(), "figma-adapter-e2e-"));
  try {
    const design1 = join(dir, "a.design.json");
    const design2 = join(dir, "b.design.json");
    const cov = join(dir, "a.coverage.json");
    const resolvedPath = join(dir, "a.resolved.json");

    execFileSync(process.execPath, [join(here, "fig2design.mjs"), figFixture, design1, "--coverage", cov], {
      cwd: repoRoot,
      encoding: "utf8",
    });
    execFileSync(process.execPath, [join(here, "fig2design.mjs"), figFixture, design2], {
      cwd: repoRoot,
      encoding: "utf8",
    });
    assert.equal(readFileSync(design1, "utf8"), readFileSync(design2, "utf8"));

    execFileSync(process.execPath, [join(here, "resolve.mjs"), design1, resolvedPath], {
      cwd: repoRoot,
      encoding: "utf8",
    });
    const cliResolved = JSON.parse(readFileSync(resolvedPath, "utf8"));
    assert.equal(cliResolved.document.type, "DOCUMENT");
    assert.ok(Array.isArray(cliResolved.document.children) && cliResolved.document.children.length > 0);
    assert.ok(existsSync(cov));

    const bundle = await import(new URL("./translator.bundle.mjs", import.meta.url).href);
    const bDesign = join(dir, "bundle.design.json");
    bundle.fig2design(figFixture, bDesign);
    const rawDesign = JSON.parse(readFileSync(bDesign, "utf8"));
    const beforeResolve = JSON.stringify(rawDesign);
    const bundleResolved = bundle.resolveDesign(rawDesign);
    assert.equal(JSON.stringify(rawDesign), beforeResolve);
    assert.deepEqual(bundleResolved, cliResolved);

    const standaloneDir = mkdtempSync(join(tmpdir(), "figma-adapter-bundle-reloc-"));
    try {
      const copiedBundle = join(standaloneDir, "translator.bundle.mjs");
      const copiedFig = join(standaloneDir, "sample.fig");
      copyFileSync(join(here, "translator.bundle.mjs"), copiedBundle);
      copyFileSync(figFixture, copiedFig);
      const relocated = await import(pathToFileURL(copiedBundle).href);
      const relocDesignPath = join(standaloneDir, "out.design.json");
      relocated.fig2design(copiedFig, relocDesignPath);
      const relocResolved = relocated.resolveDesign(JSON.parse(readFileSync(relocDesignPath, "utf8")));
      assert.deepEqual(relocResolved, cliResolved);
    } finally {
      rmSync(standaloneDir, { recursive: true, force: true });
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("fig-codec decodes QUAD_TO paths and throws on unknown or truncated commands", () => {
  const quadBlob = concatBytes(Uint8Array.of(1), f32Bytes(0, 0), Uint8Array.of(3), f32Bytes(10, 20, 30, 0), Uint8Array.of(0));
  assert.equal(geometryBlobToSVGPath(quadBlob), "M0 0Q10 20 30 0Z");

  assert.throws(() => geometryBlobToSVGPath(Uint8Array.of(99)), /unknown path command 99/);
  assert.throws(() => geometryBlobToSVGPath(concatBytes(Uint8Array.of(3), f32Bytes(1, 2))), /truncated QUAD_TO/);
});

test("rich Kiwi .fig translates to canonical design.json and resolveDesign preserves metadata and overrides", () => {
  const dir = mkdtempSync(join(tmpdir(), "figma-adapter-rich-"));
  try {
    const richFig = join(dir, "rich.fig");
    const outDesign = join(dir, "rich.design.json");
    writeFileSync(richFig, buildRichFigFixture());
    fig2design(richFig, outDesign);
    const raw = JSON.parse(readFileSync(outDesign, "utf8"));
    raw._origin = { kind: "kiwi", fileKey: "rich-fk" };
    raw.rasters = { "1:11": "rasters/1-11.png" };
    raw.unsupported = [{ id: "1:12", member: "fillGeometry", reason: "test-marker" }];

    const page = raw.document.children.find((c) => c.id === "0:1");
    const depCanvas = raw.document.children.find((c) => c.id === "0:dependencies");
    assert.ok(depCanvas, "internalOnly masters materialized in 0:dependencies");
    assert.equal(depCanvas.internalOnly, true);

    const screen = page.children.find((c) => c.id === "1:10");
    assert.equal(screen.effects[0].type, "LAYER_BLUR");

    const xorNode = screen.children.find((c) => c.id === "1:11");
    assert.equal(xorNode.booleanOperation, "EXCLUDE");
    assert.equal(xorNode.layoutPositioning, "ABSOLUTE");
    assert.equal(xorNode.layoutGrow, 1);
    assert.equal(xorNode.layoutAlign, "STRETCH");
    assert.equal(xorNode.minWidth, 10);
    assert.equal(xorNode.maxWidth, 200);
    assert.equal(xorNode.overflowDirection, "VERTICAL");
    assert.match(xorNode.fillGeometry[0].path, /^M0 0L10 0Q15 5 10 10C8 12 2 12 0 10Z$/);

    const badNodeUnc = raw._fig.uncovered["1:12"];
    assert.ok(badNodeUnc?.fillGeometry?.errors?.length > 0, "bad path blob recorded in uncovered");

    const chipSet = depCanvas.children.find((c) => c.id === "3:1");
    const chipMaster = chipSet.children.find((c) => c.id === "3:2");
    assert.equal(chipMaster.layoutWrap, "WRAP");
    assert.equal(chipMaster.counterAxisSpacing, 4);
    assert.equal(chipMaster.componentPropertyDefinitions["Label#9:1"].type, "TEXT");
    assert.equal(chipMaster.componentPropertyDefinitions["ShowIcon#9:2"].type, "BOOLEAN");

    const icon = chipMaster.children.find((c) => c.id === "3:3");
    assert.ok(Math.abs(icon.strokeMiterAngle - 60) < 1e-6);
    assert.equal(icon.fillPaints[0].gradientStops.length, 2);
    assert.deepEqual(icon.fillPaints[0].gradientTransform, { m00: 1, m01: 0, m02: 0, m10: 0, m11: 1, m12: 0 });
    assert.equal(icon.componentPropertyReferences.visible, "ShowIcon#9:2");

    const title = chipMaster.children.find((c) => c.id === "3:4");
    assert.deepEqual(title.lineHeight, { units: "AUTO" });
    assert.equal(title.componentPropertyReferences.characters, "Label#9:1");
    assert.equal(title.styledTextSegments[0].fontSize, 16);

    const chipInst = screen.children.find((c) => c.id === "1:14");
    assert.equal(chipInst.componentId, "3:2");
    assert.equal(chipInst.componentProperties["Label#9:1"].value, "Assigned");

    const resolved = resolveDesign(raw);
    assert.deepEqual(resolved._origin, raw._origin);
    assert.deepEqual(resolved.rasters, raw.rasters);
    assert.deepEqual(resolved.unsupported, raw.unsupported);

    const rScreen = resolved.document.children.find((c) => c.id === "0:1").children.find((c) => c.id === "1:10");
    const rStyled = rScreen.children.find((c) => c.id === "1:13");
    assert.ok(Math.abs(rStyled.fillPaints[0].color.r - 0.9) < 1e-6);
    assert.equal(rStyled.fontSize, 18);

    const rChip = rScreen.children.find((c) => c.id === "1:14");
    assert.ok(Array.isArray(rChip.symbolData?.symbolOverrides), "resolveDesign preserves symbolOverrides");
    const rIcon = rChip.children.find((c) => c.name === "Icon");
    assert.equal(rIcon.fillGeometry[0].path, "M0 0L24 0L24 24Z", "override fillGeometry decoded override blob instead of master");
    const rTitle = rChip.children.find((c) => c.name === "Title");
    assert.equal(rTitle.textData.characters, "Assigned", "componentPropAssignments applied in resolveDesign");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("scripts/tables/* scripts execute without ENOENT and clean temp dirs", () => {
  const dir = mkdtempSync(join(tmpdir(), "figma-adapter-tables-"));
  try {
    const designPath = join(dir, "sample.design.json");
    fig2design(figFixture, designPath);
    const wireOut = join(dir, "wire.json");
    execFileSync(process.execPath, [join(repoRoot, "scripts", "tables", "wire-table.mjs"), designPath, "--out", wireOut], {
      cwd: repoRoot,
      encoding: "utf8",
    });
    const wire = JSON.parse(readFileSync(wireOut, "utf8"));
    assert.ok(wire.wireType["Paint[]"].members.includes("fillPaints"));

    const nameOut = join(dir, "name.json");
    execFileSync(process.execPath, [join(repoRoot, "scripts", "tables", "name-table.mjs"), designPath, "--out", nameOut], {
      cwd: repoRoot,
      encoding: "utf8",
    });
    assert.equal(existsSync(nameOut), true);

    const figBytes = readFileSync(figFixture);
    const probeJson = join(dir, "probe.json");
    writeFileSync(probeJson, JSON.stringify({ value: { k: 2, pairs: [["1:2", "1:2"]], kiwi: figBytes.toString("base64"), truth: [] } }));
    const rescaleOut = join(dir, "rescale.json");
    execFileSync(process.execPath, [join(repoRoot, "scripts", "tables", "rescale-table.mjs"), probeJson, rescaleOut], {
      cwd: repoRoot,
      encoding: "utf8",
    });
    assert.equal(existsSync(rescaleOut), true);

    const styleDesign = join(dir, "style.design.json");
    writeFileSync(styleDesign, JSON.stringify({
      document: {
        id: "0:0", type: "DOCUMENT",
        children: [{ id: "0:1", type: "CANVAS", children: [{ id: "9:1", type: "TEXT", styleType: "TEXT", fontSize: 14 }] }],
      },
    }));
    const styleOut = join(dir, "style.json");
    execFileSync(process.execPath, [join(repoRoot, "scripts", "tables", "style-table.mjs"), styleDesign, "--copy", "fontSize", "--out", styleOut], {
      cwd: repoRoot,
      encoding: "utf8",
    });
    assert.deepEqual(JSON.parse(readFileSync(styleOut, "utf8")).copy, ["fontSize"]);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("translator CLIs reject missing inputs with nonzero exit", () => {
  const dir = mkdtempSync(join(tmpdir(), "figma-adapter-err-"));
  try {
    assert.throws(() =>
      execFileSync(process.execPath, [join(here, "fig2design.mjs"), join(dir, "missing.fig"), join(dir, "out.json")], {
        stdio: "pipe",
      }),
    );
    assert.throws(() =>
      execFileSync(process.execPath, [join(here, "resolve.mjs"), join(dir, "missing.design.json"), join(dir, "out.json")], {
        stdio: "pipe",
      }),
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("document-library lossless decoders: propValueFromKiwi, decComponentPropRefs, styledSegmentsFromTextData, and canonical AutoLayout sync", () => {
  // 1. propValueFromKiwi decodes COLOR, IMAGE, SLOT, and unknown passthrough
  assert.deepEqual(propValueFromKiwi({ colorValue: { r: 0.2, g: 0.4, b: 0.6 } }), { r: 0.2, g: 0.4, b: 0.6, a: 1 });
  assert.deepEqual(
    propValueFromKiwi({ imageValue: { hash: Uint8Array.from([0xde, 0xad]), scaleMode: "FIT" } }),
    { hash: "dead", scaleMode: "FIT" },
  );
  assert.equal(propValueFromKiwi({ slotValue: { sessionID: 5, localID: 7 } }), "5:7");
  assert.deepEqual(propValueFromKiwi({ futureWidgetValue: { code: 42 } }), { futureWidgetValue: { code: 42 } });

  // 2. decComponentPropRefs handles INHERIT_FILL_STYLE_ID, SLOT_CONTENT_ID, fieldOfEnum, and unknown enum passthrough
  const mockSchema = { definitions: [{ name: "NodeChange", fields: [{ name: "customPropField" }] }] };
  const fieldOfEnum = buildFieldOfEnum(mockSchema);
  const refs = decComponentPropRefs([
    { componentPropNodeField: "INHERIT_FILL_STYLE_ID", defID: { sessionID: 9, localID: 1 } },
    { componentPropNodeField: "SLOT_CONTENT_ID", defID: { sessionID: 9, localID: 2 } },
    { componentPropNodeField: "CUSTOM_PROP_FIELD", defID: { sessionID: 9, localID: 3 } },
    { componentPropNodeField: "BRAND_NEW_ENUM", defID: { sessionID: 9, localID: 4 } },
  ], new Map([["9:1", "Fill#9:1"]]), fieldOfEnum);
  assert.equal(refs.inheritFillStyleID, "Fill#9:1");
  assert.equal(refs.slotContentId, "9:2");
  assert.equal(refs.customPropField, "9:3");
  assert.equal(refs.BRAND_NEW_ENUM, "9:4");

  // 3. styledSegmentsFromTextData preserves all override keys (not just 7)
  const segs = styledSegmentsFromTextData({
    characters: "Hello",
    characterStyleIDs: [1, 1, 1, 1, 1],
    styleOverrideTable: [{
      styleID: 1,
      fontSize: 16,
      hyperlink: { type: "URL", value: "https://figma.com" },
      listOptions: { type: "UNORDERED" },
      indentationLevel: 1,
      fontVariations: [{ axisTag: 1, value: 700 }],
      openTypeFeatures: { SMCP: true },
      paragraphSpacing: 10,
      strokePaints: [{ type: "SOLID", color: { r: 0, g: 0, b: 0, a: 1 } }],
      effects: [{ type: "FOREGROUND_BLUR", radius: 2, visible: true }],
    }],
  });
  assert.equal(segs.length, 1);
  assert.deepEqual(segs[0].hyperlink, { type: "URL", value: "https://figma.com" });
  assert.deepEqual(segs[0].listOptions, { type: "UNORDERED" });
  assert.equal(segs[0].indentationLevel, 1);
  assert.deepEqual(segs[0].fontVariations, [{ axisTag: 1, value: 700 }]);
  assert.deepEqual(segs[0].openTypeFeatures, { SMCP: true });
  assert.equal(segs[0].paragraphSpacing, 10);
  assert.equal(segs[0].strokePaints[0].type, "SOLID");
  assert.equal(segs[0].effects[0].type, "LAYER_BLUR");

  // 4. canonicalizeNode maps Kiwi stack* <-> canonical layout* while preserving BOTH
  const kiwiFrame = canonicalizeNode({
    id: "1:1",
    type: "FRAME",
    stackMode: "VERTICAL",
    stackSpacing: 16,
    stackHorizontalPadding: 12,
    stackVerticalPadding: 8,
    stackPaddingRight: 14,
    stackPaddingBottom: 10,
    stackPrimaryAlignItems: "SPACE_BETWEEN",
    stackCounterAlignItems: "CENTER",
    stackPrimarySizing: "RESIZE_TO_FIT_WITH_IMPLICIT_SIZE",
    stackCounterSizing: "FIXED",
  });
  assert.equal(kiwiFrame.layoutMode, "VERTICAL");
  assert.equal(kiwiFrame.stackMode, "VERTICAL");
  assert.equal(kiwiFrame.itemSpacing, 16);
  assert.equal(kiwiFrame.stackSpacing, 16);
  assert.equal(kiwiFrame.paddingLeft, 12);
  assert.equal(kiwiFrame.paddingTop, 8);
  assert.equal(kiwiFrame.paddingRight, 14);
  assert.equal(kiwiFrame.paddingBottom, 10);
  assert.equal(kiwiFrame.primaryAxisAlignItems, "SPACE_BETWEEN");
  assert.equal(kiwiFrame.counterAxisAlignItems, "CENTER");
  assert.equal(kiwiFrame.primaryAxisSizingMode, "AUTO");
  assert.equal(kiwiFrame.counterAxisSizingMode, "FIXED");
});

test("resolveDesign exposes lossless provenance (ovByAddr, componentPropAssignments + propsAreBubbled, derivedOf, swappedTo with wasComp, superseded with fields, uniformScaleFactor, styles, structuralDiffs)", () => {
  const ident = { m00: 1, m01: 0, m02: 0, m10: 0, m11: 1, m12: 0 };
  const g = (s, l) => ({ sessionID: s, localID: l });
  const designDoc = {
    name: "ProvenanceTest",
    document: {
      id: "0:0",
      type: "DOCUMENT",
      children: [
        {
          id: "0:2",
          type: "CANVAS",
          name: "Internal Only Canvas",
          internalOnly: true,
          children: [
            {
              id: "2:1",
              type: "TEXT",
              name: "HeadingStyle",
              styleType: "TEXT",
              key: "style-heading",
              fontSize: 20,
              textDecorationSkipInk: false,
              textAlignHorizontal: "CENTER",
            },
            {
              id: "10:1",
              type: "SYMBOL",
              name: "InnerA",
              size: { x: 40, y: 20 },
              transform: ident,
              componentPropDefs: [
                { id: g(9, 10), name: "InnerLabel", type: "TEXT", initialValue: { textValue: { characters: "DefaultInner" } } },
              ],
              children: [
                {
                  id: "10:2",
                  type: "TEXT",
                  name: "InnerText",
                  size: { x: 40, y: 20 },
                  transform: ident,
                  textData: { characters: "DefaultInner" },
                  fontSize: 12,
                  componentPropRefs: [{ componentPropNodeField: "TEXT_DATA", defID: g(9, 10) }],
                },
              ],
            },
            {
              id: "10:3",
              type: "SYMBOL",
              name: "InnerB",
              size: { x: 60, y: 24 },
              transform: ident,
              children: [
                {
                  id: "10:4",
                  type: "RECTANGLE",
                  name: "InnerBBox",
                  size: { x: 60, y: 24 },
                  transform: ident,
                },
              ],
            },
            {
              id: "20:1",
              type: "SYMBOL",
              name: "OuterMaster",
              size: { x: 200, y: 100 },
              transform: ident,
              children: [
                {
                  id: "20:2",
                  type: "INSTANCE",
                  name: "BubbledChild",
                  componentId: "10:1",
                  propsAreBubbled: true,
                  size: { x: 40, y: 20 },
                  transform: ident,
                },
                {
                  id: "20:3",
                  type: "INSTANCE",
                  name: "NonBubbledChild",
                  componentId: "10:1",
                  propsAreBubbled: false,
                  size: { x: 40, y: 20 },
                  transform: ident,
                },
                {
                  id: "20:4",
                  type: "INSTANCE",
                  name: "SwappableChild",
                  componentId: "10:1",
                  size: { x: 40, y: 20 },
                  transform: ident,
                },
                {
                  id: "20:5",
                  type: "TEXT",
                  name: "StyledTitle",
                  size: { x: 100, y: 24 },
                  transform: ident,
                  textData: { characters: "Title" },
                  styleIdForText: { guid: g(2, 1) },
                },
              ],
            },
          ],
        },
        {
          id: "0:1",
          type: "CANVAS",
          name: "Page 1",
          children: [
            {
              id: "1:1",
              type: "INSTANCE",
              name: "OuterInst",
              componentId: "20:1",
              size: { x: 400, y: 200 },
              transform: ident,
              overrides: [
                { id: "I1:1;20:5", overriddenFields: ["opacity"] },
              ],
              symbolData: {
                symbolID: g(20, 1),
                uniformScaleFactor: 2,
                symbolOverrides: [
                  { guidPath: { guids: [g(20, 5)] }, opacity: 0.5 },
                  { guidPath: { guids: [g(20, 4)] }, overriddenSymbolID: g(10, 3) },
                  { guidPath: { guids: [g(20, 4), g(10, 2)] }, textData: { characters: "OldBeforeSwap" }, opacity: 0.7 },
                ],
              },
              componentPropAssignments: [
                { defID: g(9, 10), value: { textValue: { characters: "BubbledValue" } } },
              ],
              derivedSymbolData: [
                { guidPath: { guids: [g(20, 5)] }, size: { x: 180, y: 30 } },
              ],
              children: [
                { id: "1:999", type: "FRAME", name: "ExtraSlotContent", size: { x: 30, y: 30 }, transform: ident },
              ],
            },
          ],
        },
      ],
    },
    images: {},
  };

  const resolved = resolveDesign(designDoc);
  assert.equal(resolved._resolve.version, 2);
  const prov = resolved._resolve.provenance;

  const page = resolved.document.children.find((c) => c.id === "0:1");
  const outer = page.children.find((c) => c.id === "1:1");

  // 1. propsAreBubbled propagates into BubbledChild (20:2) ONLY, NOT NonBubbledChild (20:3)
  const bubbledText = outer.children.find((c) => c.id === "I1:1;20:2").children[0];
  assert.equal(bubbledText.id, "I1:1;I20:2;10:2");
  assert.equal(bubbledText.textData.characters, "BubbledValue");
  assert.ok(prov.componentPropAssignments["I1:1;I20:2;10:2"]);
  assert.equal(prov.componentPropAssignments["I1:1;I20:2;10:2"].assignments[0].bubbled, true);
  assert.equal(prov.componentPropAssignments["I1:1;I20:2;10:2"].assignments[0].value, "BubbledValue");
  assert.equal(prov.ovByAddr["I1:1;I20:2;10:2"], undefined, "componentPropAssignments kept distinct from ovByAddr");

  const nonBubbledText = outer.children.find((c) => c.id === "I1:1;20:3").children[0];
  assert.equal(nonBubbledText.textData.characters, "DefaultInner");
  assert.equal(prov.componentPropAssignments["I1:1;I20:3;10:2"], undefined);

  // 2. ovByAddr tracks manual override + raw overriddenFields, separate from derivedOf
  const titleNode = outer.children.find((c) => c.id === "I1:1;20:5");
  assert.equal(titleNode.opacity, 0.5);
  assert.deepEqual(prov.ovByAddr["I1:1;20:5"].fields, ["opacity"]);
  assert.equal(prov.ovByAddr["I1:1;20:5"].values.opacity, 0.5);
  assert.deepEqual(prov.ovByAddr["I1:1;20:5"].sources[0].overriddenFields, ["opacity"]);

  // 3. derivedOf tracked separately from ovByAddr
  assert.deepEqual(titleNode.size, { x: 180, y: 30 });
  assert.deepEqual(prov.derivedOf["I1:1;20:5"].fields, ["size"]);
  assert.deepEqual(prov.derivedOf["I1:1;20:5"].values.size, { x: 180, y: 30 });
  assert.equal(prov.derivedOf["I1:1;20:5"].instanceId, "1:1");

  // 4. swappedTo preserves wasComp -> toComp
  assert.deepEqual(prov.swappedTo["I1:1;20:4"], {
    wasComp: "10:1",
    toComp: "10:3",
    byInstanceId: "1:1",
    via: "symbolOverride",
  });

  // 5. superseded preserves old override field values AND swappedFrom/swappedTo, and is excluded from materialized ovByAddr
  assert.equal(resolved._resolve.superseded.length, 1);
  const sup = resolved._resolve.superseded[0];
  assert.equal(sup.addr, "I1:1;I20:4;10:2");
  assert.deepEqual(sup.fields, { textData: { characters: "OldBeforeSwap" }, opacity: 0.7 });
  assert.equal(sup.swappedFrom, "10:1");
  assert.equal(sup.swappedTo, "10:3");
  assert.equal(prov.ovByAddr["I1:1;I20:4;10:2"], undefined, "superseded unmaterialized addr not duplicated in ovByAddr");

  // 6. uniformScaleFactor provenance
  assert.equal(prov.uniformScaleFactor["1:1"].scale, 2);
  assert.equal(prov.uniformScaleFactor["1:1"].ownScale, 2);
  assert.equal(prov.uniformScaleFactor["I1:1;I20:2;10:2"].scale, 2);
  assert.ok(prov.uniformScaleFactor["I1:1;I20:2;10:2"].scaledFields.includes("fontSize"));
  assert.equal(bubbledText.fontSize, 24);

  // 7. styles provenance + textDecorationSkipInk/textAlignHorizontal
  assert.equal(titleNode.fontSize, 20);
  assert.equal(titleNode.textDecorationSkipInk, false);
  assert.equal(titleNode.textAlignHorizontal, "CENTER");
  assert.equal(prov.styles["I1:1;20:5"][0].styleId, "2:1");
  assert.equal(prov.styles["I1:1;20:5"][0].styleKey, "style-heading");
  assert.ok(prov.styles["I1:1;20:5"][0].copiedFields.includes("fontSize"));
  assert.ok(prov.styles["I1:1;20:5"][0].copiedFields.includes("textDecorationSkipInk"));

  // 8. structuralDiffs preserves extra/Slot child
  assert.ok(outer.children.some((c) => c.id === "1:999"));
  assert.deepEqual(prov.structuralDiffs["1:1"], {
    instanceId: "1:1",
    masterId: "20:1",
    extraChildIds: ["1:999"],
  });
});

test("resolveDesign applies derivedSymbolData geometry cleanly separate from symbolOverrides provenance", () => {
  const g = (sessionID, localID) => ({ sessionID, localID });
  const ident = { m00: 1, m01: 0, m02: 0, m10: 0, m11: 1, m12: 0 };
  const designDoc = {
    name: "DerivedLayoutTest",
    document: {
      id: "0:0",
      type: "DOCUMENT",
      name: "DerivedLayoutTest",
      children: [
        {
          id: "0:2",
          type: "CANVAS",
          name: "Internal Only Canvas",
          internalOnly: true,
          children: [
            {
              id: "10:1",
              type: "SYMBOL",
              name: "Key",
              size: { x: 100, y: 100 },
              transform: ident,
              children: [
                {
                  id: "10:2",
                  type: "FRAME",
                  name: "KeyInner",
                  size: { x: 100, y: 100 },
                  transform: { m00: 1, m01: 0, m02: 10, m10: 0, m11: 1, m12: 20 },
                },
              ],
            },
            {
              id: "20:1",
              type: "SYMBOL",
              name: "Bar",
              size: { x: 300, y: 64 },
              transform: ident,
              children: [
                { id: "20:2", type: "INSTANCE", name: "Left", componentId: "10:1", visible: true, size: { x: 44, y: 44 }, transform: { m00: 1, m01: 0, m02: 0, m10: 0, m11: 1, m12: 10 } },
                { id: "20:3", type: "FRAME", name: "Mid", visible: true, size: { x: 120, y: 64 }, transform: { m00: 1, m01: 0, m02: 60, m10: 0, m11: 1, m12: 0 } },
                { id: "20:4", type: "FRAME", name: "Right", visible: true, size: { x: 80, y: 64 }, transform: { m00: 1, m01: 0, m02: 196, m10: 0, m11: 1, m12: 0 } },
              ],
            },
          ],
        },
        {
          id: "0:1",
          type: "CANVAS",
          name: "Page 1",
          children: [
            {
              id: "1:1",
              type: "INSTANCE",
              name: "BarInst",
              componentId: "20:1",
              size: { x: 140, y: 64 },
              transform: ident,
              symbolData: {
                symbolID: g(20, 1),
                symbolOverrides: [
                  { guidPath: { guids: [g(20, 3)] }, visible: false },
                ],
              },
              derivedSymbolData: [
                { guidPath: { guids: [g(20, 2), g(10, 2)] }, size: { x: 44, y: 44 }, transform: { m00: 1, m01: 0, m02: 4.4, m10: 0, m11: 1, m12: 8.8 } },
                { guidPath: { guids: [g(20, 4)] }, transform: { m00: 1, m01: 0, m02: 60, m10: 0, m11: 1, m12: 0 } },
              ],
            },
          ],
        },
      ],
    },
    images: {},
  };

  const resolved = resolveDesign(designDoc);
  const prov = resolved._resolve.provenance;
  const bar = resolved.document.children.find((c) => c.id === "0:1").children.find((c) => c.id === "1:1");
  const left = bar.children.find((c) => c.id === "I1:1;20:2");
  const right = bar.children.find((c) => c.id === "I1:1;20:4");
  const keyInner = left.children.find((c) => c.id === "I1:1;I20:2;10:2");

  // 1. Derived geometry applied from derivedSymbolData without polluting symbolOverrides provenance
  assert.deepEqual(keyInner.size, { x: 44, y: 44 });
  assert.equal(keyInner.transform.m02, 4.4);
  assert.equal(keyInner.transform.m12, 8.8);
  assert.equal(right.transform.m02, 60);
  assert.ok(prov.derivedOf["I1:1;I20:2;10:2"]?.fields.includes("size"));
  assert.ok(prov.derivedOf["I1:1;20:4"]?.fields.includes("transform"));
  assert.equal(prov.ovByAddr["I1:1;I20:2;10:2"], undefined);
  assert.equal(prov.ovByAddr["I1:1;20:4"], undefined);
  assert.ok(prov.ovByAddr["I1:1;20:3"]?.fields.includes("visible"));
});
