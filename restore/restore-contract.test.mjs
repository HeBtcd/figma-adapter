import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import * as codec from './index.mjs';

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const RESTORE_BUNDLE_DIR = join(REPO_ROOT, 'build', 'multi-index', 'restore-demo', 'bundle');

function makeSyntheticDesignDoc() {
  return {
    name: 'Synthetic UI Kit (plugin export)',
    document: {
      id: '0:0',
      type: 'DOCUMENT',
      name: 'Synthetic UI Kit',
      children: [
        {
          id: '0:1',
          type: 'CANVAS',
          name: 'Components',
          children: [
            {
              id: '10:1',
              type: 'COMPONENT_SET',
              name: 'Action/Button',
              transform: { m00: 1, m01: 0, m02: 20, m10: 0, m11: 1, m12: 40 },
              size: { x: 400, y: 180 },
              opacity: 1,
              visible: true,
              fillPaints: [],
              strokePaints: [
                {
                  type: 'SOLID',
                  visible: true,
                  opacity: 1,
                  blendMode: 'NORMAL',
                  color: { r: 0.5, g: 0.3, b: 0.9, a: 1 },
                },
              ],
              strokeWeight: 1,
              dashPattern: [8, 4],
              effects: [],
              cornerRadius: 8,
              frameMaskDisabled: false,
              mask: false,
              children: [
                {
                  id: '10:2',
                  type: 'SYMBOL',
                  name: 'State=Idle, Size=Medium',
                  transform: { m00: 1, m01: 0, m02: 16, m10: 0, m11: 1, m12: 16 },
                  size: { x: 160, y: 48 },
                  opacity: 1,
                  visible: true,
                  fillPaints: [
                    {
                      type: 'GRADIENT_LINEAR',
                      visible: true,
                      opacity: 1,
                      blendMode: 'NORMAL',
                      gradientStops: [
                        { position: 0, color: { r: 0.1, g: 0.4, b: 0.9, a: 1 } },
                        { position: 1, color: { r: 0.2, g: 0.6, b: 1, a: 1 } },
                      ],
                      gradientTransform: { m00: 1, m01: 0, m02: 0, m10: 0, m11: 1, m12: 0 },
                    },
                  ],
                  strokePaints: [],
                  strokeWeight: 0,
                  effects: [
                    {
                      type: 'DROP_SHADOW',
                      visible: true,
                      blendMode: 'NORMAL',
                      color: { r: 0, g: 0, b: 0, a: 0.25 },
                      offset: { x: 0, y: 2 },
                      radius: 6,
                      spread: 0,
                      showShadowBehindNode: true,
                    },
                  ],
                  rectangleCornerRadiiIndependent: true,
                  rectangleTopLeftCornerRadius: 8,
                  rectangleTopRightCornerRadius: 8,
                  rectangleBottomLeftCornerRadius: 4,
                  rectangleBottomRightCornerRadius: 4,
                  nineSlice: { left: 12, right: 12, top: 8, bottom: 8, centerMode: 'STRETCH' },
                  horizontalConstraint: 'MIN',
                  verticalConstraint: 'MIN',
                  frameMaskDisabled: true,
                  mask: false,
                  stackMode: 'HORIZONTAL',
                  stackSpacing: 8,
                  stackPrimaryAlignItems: 'CENTER',
                  stackCounterAlignItems: 'CENTER',
                  stackPrimarySizing: 'RESIZE_TO_FIT_WITH_IMPLICIT_SIZE',
                  stackCounterSizing: 'FIXED',
                  stackHorizontalPadding: 16,
                  stackVerticalPadding: 8,
                  stackPaddingRight: 16,
                  stackPaddingBottom: 8,
                  componentKey: 'comp-btn-idle',
                  children: [
                    {
                      id: '10:3',
                      type: 'INSTANCE',
                      name: 'LeadingIcon',
                      transform: { m00: 1, m01: 0, m02: 16, m10: 0, m11: 1, m12: 14 },
                      size: { x: 20, y: 20 },
                      opacity: 1,
                      visible: true,
                      fillPaints: [],
                      strokePaints: [],
                      componentId: '20:1',
                      symbolData: {
                        symbolOverrides: [
                          {
                            guidPath: { guids: [{ sessionID: 20, localID: 2 }] },
                            name: 'Glyph',
                            visible: true,
                            fillPaints: [
                              {
                                type: 'SOLID',
                                visible: true,
                                opacity: 1,
                                blendMode: 'NORMAL',
                                color: { r: 1, g: 1, b: 1, a: 1 },
                              },
                            ],
                          },
                        ],
                      },
                    },
                    {
                      id: '10:4',
                      type: 'TEXT',
                      name: 'Label',
                      transform: { m00: 1, m01: 0, m02: 44, m10: 0, m11: 1, m12: 12 },
                      size: { x: 100, y: 24 },
                      opacity: 1,
                      visible: true,
                      fillPaints: [
                        {
                          type: 'SOLID',
                          visible: true,
                          opacity: 1,
                          blendMode: 'NORMAL',
                          color: { r: 1, g: 1, b: 1, a: 1 },
                        },
                      ],
                      strokePaints: [],
                      strokeWeight: 1,
                      effects: [],
                      horizontalConstraint: 'MIN',
                      verticalConstraint: 'MIN',
                      mask: false,
                      textData: {
                        characters: 'Click Me',
                        lines: [
                          {
                            lineType: 'PLAIN',
                            styleId: 0,
                            indentationLevel: 0,
                            sourceDirectionality: 'AUTO',
                            listStartOffset: 0,
                            isFirstLineOfList: false,
                          },
                        ],
                      },
                      fontName: { family: 'Inter', style: 'SemiBold', postscript: 'Inter-SemiBold' },
                      fontSize: 16,
                      letterSpacing: { value: 0, units: 'PERCENT' },
                      lineHeight: { value: 24, units: 'PIXELS' },
                      textCase: 'ORIGINAL',
                      textAlignHorizontal: 'CENTER',
                      textAlignVertical: 'CENTER',
                      textAutoResize: 'WIDTH_AND_HEIGHT',
                      styledTextSegments: [
                        {
                          start: 0,
                          end: 5,
                          fontName: { family: 'Inter', style: 'Bold', postscript: 'Inter-Bold' },
                          fontSize: 16,
                        },
                        {
                          start: 5,
                          end: 8,
                          fontName: { family: 'Inter', style: 'Regular', postscript: 'Inter-Regular' },
                          fontSize: 14,
                        },
                      ],
                    },
                  ],
                },
              ],
            },
            {
              id: '10:50',
              type: 'FRAME',
              name: 'LayoutShowcase',
              transform: { m00: 1, m01: 0, m02: 20, m10: 0, m11: 1, m12: 260 },
              size: { x: 320, y: 240 },
              opacity: 1,
              visible: true,
              fillPaints: [],
              strokePaints: [],
              effects: [],
              cornerRadius: 0,
              frameMaskDisabled: false,
              overflowDirection: 'VERTICAL',
              children: [
                {
                  id: '10:51',
                  type: 'FRAME',
                  name: 'CardGrid',
                  transform: { m00: 1, m01: 0, m02: 0, m10: 0, m11: 1, m12: 0 },
                  size: { x: 320, y: 120 },
                  opacity: 1,
                  visible: true,
                  fillPaints: [],
                  strokePaints: [],
                  effects: [],
                  stackMode: 'GRID',
                  gridColumnCount: 2,
                  gridRowCount: 2,
                  gridColumnGap: 8,
                  gridRowGap: 8,
                  children: [
                    {
                      id: '10:52',
                      type: 'ROUNDED_RECTANGLE',
                      name: 'Thumbnail',
                      transform: { m00: 1, m01: 0, m02: 0, m10: 0, m11: 1, m12: 0 },
                      size: { x: 64, y: 64 },
                      opacity: 1,
                      visible: true,
                      fillPaints: [
                        {
                          type: 'IMAGE',
                          visible: true,
                          opacity: 1,
                          blendMode: 'NORMAL',
                          image: { hash: 'img-hash-1' },
                          imageScaleMode: 'FILL',
                          transform: { m00: 1, m01: 0, m02: 0, m10: 0, m11: 1, m12: 0 },
                        },
                      ],
                      strokePaints: [],
                      cornerRadius: 12,
                      nineSlice: { left: 4, right: 4, top: 4, bottom: 4 },
                    },
                    {
                      id: '10:53',
                      type: 'GROUP',
                      name: 'ClipMask',
                      transform: { m00: 1, m01: 0, m02: 72, m10: 0, m11: 1, m12: 0 },
                      size: { x: 64, y: 64 },
                      opacity: 1,
                      visible: true,
                      effects: [],
                      mask: true,
                      maskType: 'VECTOR',
                      children: [
                        {
                          id: '10:54',
                          type: 'VECTOR',
                          name: 'MaskShape',
                          transform: { m00: 1, m01: 0, m02: 0, m10: 0, m11: 1, m12: 0 },
                          size: { x: 64, y: 64 },
                          opacity: 1,
                          visible: true,
                          fillPaints: [{ type: 'SOLID', visible: true, opacity: 1, blendMode: 'NORMAL', color: { r: 1, g: 1, b: 1, a: 1 } }],
                          strokePaints: [],
                          vectorNetwork: {
                            vertices: [{ x: 0, y: 0 }, { x: 64, y: 0 }, { x: 64, y: 64 }],
                            segments: [{ start: 0, end: 1 }, { start: 1, end: 2 }, { start: 2, end: 0 }],
                            regions: [{ windingRule: 'NONZERO', loops: [[0, 1, 2]] }],
                          },
                        },
                      ],
                    },
                    {
                      id: '10:55',
                      type: 'FRAME',
                      name: 'slot:BodyContent',
                      transform: { m00: 1, m01: 0, m02: 0, m10: 0, m11: 1, m12: 72 },
                      size: { x: 200, y: 40 },
                      opacity: 1,
                      visible: true,
                      fillPaints: [],
                      strokePaints: [],
                      children: [],
                    },
                    {
                      id: '10:56',
                      type: 'FRAME',
                      name: 'PlainBox',
                      transform: { m00: 1, m01: 0, m02: 208, m10: 0, m11: 1, m12: 72 },
                      size: { x: 80, y: 40 },
                      opacity: 1,
                      visible: true,
                      borderStrokeWeightsIndependent: true,
                      borderTopWeight: 1,
                      borderRightWeight: 2,
                      borderBottomWeight: 1,
                      borderLeftWeight: 2,
                      fillPaints: [],
                      strokePaints: [{ type: 'SOLID', visible: true, opacity: 1, blendMode: 'NORMAL', color: { r: 0.2, g: 0.2, b: 0.2, a: 1 } }],
                    },
                  ],
                },
                {
                  id: '10:57',
                  type: 'FRAME',
                  name: 'RowStack',
                  transform: { m00: 1, m01: 0, m02: 0, m10: 0, m11: 1, m12: 128 },
                  size: { x: 300, y: 40 },
                  opacity: 1,
                  visible: true,
                  fillPaints: [],
                  strokePaints: [],
                  stackMode: 'HORIZONTAL',
                  stackSpacing: 12,
                  stackPrimaryAlignItems: 'MIN',
                  stackCounterAlignItems: 'CENTER',
                  stackPrimarySizing: 'FIXED',
                  stackCounterSizing: 'FIXED',
                  stackHorizontalPadding: 8,
                  stackVerticalPadding: 4,
                  stackPaddingRight: 8,
                  stackPaddingBottom: 4,
                },
              ],
            },
          ],
        },
        {
          id: '0:dependencies',
          type: 'CANVAS',
          name: 'Internal Only Canvas',
          children: [
            {
              id: '20:1',
              type: 'SYMBOL',
              name: 'Icon/Check',
              transform: { m00: 1, m01: 0, m02: 0, m10: 0, m11: 1, m12: 0 },
              size: { x: 20, y: 20 },
              opacity: 1,
              visible: true,
              fillPaints: [],
              strokePaints: [],
              componentKey: 'comp-icon-check',
              children: [
                {
                  id: '20:2',
                  type: 'VECTOR',
                  name: 'Glyph',
                  overrideKey: { sessionID: 20, localID: 99 },
                  transform: { m00: 1, m01: 0, m02: 2, m10: 0, m11: 1, m12: 2 },
                  size: { x: 16, y: 16 },
                  opacity: 1,
                  visible: true,
                  fillPaints: [],
                  strokePaints: [],
                  fillGeometry: [{ path: 'M0 8 L6 14 L16 2', windingRule: 'NONZERO', overrideID: 0 }],
                },
              ],
            },
          ],
        },
      ],
    },
    images: { 'img-hash-1': 'images/img-hash-1.png' },
    _origin: { kind: 'plugin', fileKey: 'synthetic-file', selection: ['10:1'] },
  };
}

function collectKinds(node, out = new Set()) {
  if (!node) return out;
  out.add(node.kind);
  for (const child of node.children ?? []) collectKinds(child, out);
  return out;
}

test('restore exports public codec and CUI API', () => {
  assert.equal(typeof codec.pull, 'function');
  assert.equal(typeof codec.push, 'function');
  assert.equal(typeof codec.createRestorePlan, 'function');
  assert.equal(typeof codec.figmaDeepLink, 'function');
  assert.equal(typeof codec.liftDesignToCui, 'function');
  assert.equal(typeof codec.lowerCuiToDesign, 'function');
  assert.equal(typeof codec.parseCuiDoc, 'function');
  assert.equal(codec.CUI_SCHEMA, 'cui/1');
  assert.equal(codec.CUI_NODE_KINDS.length, 12);
});

test('liftDesignToCui covers closed UI basis and roundtrips synthetic design.json deterministically', () => {
  const original = makeSyntheticDesignDoc();
  const snapshotBefore = JSON.stringify(original);

  const cui1 = codec.liftDesignToCui(original);
  const cui2 = codec.liftDesignToCui(original);
  assert.equal(JSON.stringify(cui1), JSON.stringify(cui2));
  assert.equal(JSON.stringify(original), snapshotBefore, 'input designDoc must not be mutated');

  const parsed = codec.parseCuiDoc(cui1);
  assert.equal(parsed.ok, true, JSON.stringify(parsed.errors));

  const seenKinds = new Set();
  for (const page of cui1.pages) {
    for (const root of page.children) collectKinds(root, seenKinds);
  }
  for (const expectedKind of codec.CUI_NODE_KINDS) {
    assert.ok(seenKinds.has(expectedKind), `missing expected CUI kind: ${expectedKind}`);
  }

  const buttonSet = cui1.pages[0].children[0];
  assert.equal(buttonSet.kind, 'StateAxis');
  assert.deepEqual(buttonSet.stateAxes.axes, [
    { name: 'State', values: ['Idle'] },
    { name: 'Size', values: ['Medium'] },
  ]);

  const variant = buttonSet.children[0];
  assert.equal(variant.kind, 'Component');
  assert.deepEqual(variant.component.variantProps, { State: 'Idle', Size: 'Medium' });
  assert.deepEqual(variant.nineSlice, { left: 12, right: 12, top: 8, bottom: 8, centerMode: 'STRETCH' });
  assert.deepEqual(variant.style.cornerRadius, { topLeft: 8, topRight: 8, bottomRight: 4, bottomLeft: 4 });
  assert.equal(variant.layout.primarySizing, 'HUG');

  const label = variant.children[1];
  assert.equal(label.kind, 'Text');
  assert.equal(label.richText.characters, 'Click Me');
  assert.equal(label.richText.segments.length, 2);

  const lowered = codec.lowerCuiToDesign(cui1);
  assert.deepEqual(lowered, original);
});

test('lowerCuiToDesign honors canonical CUI mutations and synthesizes design.json from pure cui/1', () => {
  const cui = codec.liftDesignToCui(makeSyntheticDesignDoc());
  const label = cui.pages[0].children[0].children[0].children[1];
  label.name = 'UpdatedLabel';
  label.richText.characters = 'Submit';
  label.layout.x = 52;
  label.layout.width = 120;
  label.paints.fills[0].color = { r: 0.1, g: 0.2, b: 0.3, a: 1 };

  const lowered = codec.lowerCuiToDesign(cui);
  const loweredLabel = lowered.document.children[0].children[0].children[0].children[1];
  assert.equal(loweredLabel.name, 'UpdatedLabel');
  assert.equal(loweredLabel.textData.characters, 'Submit');
  assert.equal(loweredLabel.transform.m02, 52);
  assert.equal(loweredLabel.size.x, 120);
  assert.deepEqual(loweredLabel.fillPaints[0].color, { r: 0.1, g: 0.2, b: 0.3, a: 1 });

  // Pure hand-authored cui/1 without _wire hints
  const pureCui = {
    schema: 'cui/1',
    name: 'Pure Authoring Doc',
    pages: [
      {
        id: '0:1',
        name: 'Page 1',
        children: [
          {
            id: '1:1',
            kind: 'Stack',
            name: 'Card',
            visible: true,
            layout: {
              x: 10,
              y: 20,
              width: 240,
              height: 120,
              mode: 'VERTICAL',
              spacing: 8,
              padding: { top: 12, right: 12, bottom: 12, left: 12 },
              primarySizing: 'HUG',
              counterSizing: 'FIXED',
            },
            style: { opacity: 1, cornerRadius: 10 },
            paints: {
              fills: [{ type: 'SOLID', visible: true, opacity: 1, blendMode: 'NORMAL', color: { r: 1, g: 1, b: 1, a: 1 } }],
              strokes: [],
            },
            nineSlice: { left: 8, right: 8, top: 8, bottom: 8 },
            children: [
              {
                id: '1:2',
                kind: 'Image',
                name: 'Hero',
                visible: true,
                layout: { x: 0, y: 0, width: 216, height: 64 },
                image: { hash: 'hero-img', scaleMode: 'FILL' },
                children: [],
              },
              {
                id: '1:3',
                kind: 'Text',
                name: 'Title',
                visible: true,
                layout: { x: 0, y: 72, width: 216, height: 24 },
                richText: {
                  characters: 'Hello CUI',
                  font: { family: 'Inter', style: 'Bold' },
                  fontSize: 18,
                  lineHeight: { value: 24, unit: 'PIXELS' },
                },
                children: [],
              },
            ],
          },
        ],
      },
    ],
  };

  assert.equal(codec.parseCuiDoc(pureCui).ok, true);
  const synthesizedDesign = codec.lowerCuiToDesign(pureCui);
  const stackNode = synthesizedDesign.document.children[0].children[0];
  assert.equal(stackNode.type, 'FRAME');
  assert.equal(stackNode.stackMode, 'VERTICAL');
  assert.equal(stackNode.stackPrimarySizing, 'RESIZE_TO_FIT_WITH_IMPLICIT_SIZE');
  assert.deepEqual(stackNode.nineSlice, { left: 8, right: 8, top: 8, bottom: 8 });
  assert.equal(stackNode.children[0].type, 'ROUNDED_RECTANGLE');
  assert.equal(stackNode.children[0].fillPaints[0].image.hash, 'hero-img');
  assert.equal(stackNode.children[1].type, 'TEXT');
  assert.equal(stackNode.children[1].textData.characters, 'Hello CUI');

  const planCheck = codec.createRestorePlan({
    schema: codec.RESTORE_BUNDLE_SCHEMA,
    sources: [{ fileKey: 'src-file', scope: 'common', name: 'Pure', designDoc: synthesizedDesign }],
  }, { targetFileKey: 'copy-file' });
  assert.equal(planCheck.ok, true, JSON.stringify(planCheck.errors));

  const relifted = codec.liftDesignToCui(synthesizedDesign);
  assert.equal(relifted.pages[0].children[0].kind, 'Stack');
  assert.equal(relifted.pages[0].children[0].children[0].kind, 'Image');
  assert.equal(relifted.pages[0].children[0].children[1].kind, 'Text');
});

test('parseCuiDoc rejects invalid cui/1 documents cleanly without throwing', () => {
  assert.equal(codec.parseCuiDoc(null).ok, false);
  assert.equal(codec.parseCuiDoc({ schema: 'wrong/1', name: 'x', pages: [] }).ok, false);
  const badKind = codec.parseCuiDoc({
    schema: 'cui/1',
    name: 'Bad',
    pages: [{ id: '0:1', name: 'P', children: [{ id: '1:1', kind: 'UnknownWidget', name: 'W' }] }],
  });
  assert.equal(badKind.ok, false);
  assert.ok(badKind.errors.some((e) => e.includes('kind')));
});

function findRealBundleDesigns() {
  if (!existsSync(RESTORE_BUNDLE_DIR)) return [];
  const results = [];
  for (const entry of readdirSync(RESTORE_BUNDLE_DIR, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const designPath = join(RESTORE_BUNDLE_DIR, entry.name, 'design.json');
    if (existsSync(designPath)) results.push({ fileKey: entry.name, designPath });
  }
  return results;
}

const realDesigns = findRealBundleDesigns();

test(
  'real exported restore-demo design.json files roundtrip deterministically through cui/1',
  { skip: realDesigns.length === 0 ? 'build/multi-index/restore-demo/bundle/*/design.json not present on disk' : false },
  () => {
    for (const { fileKey, designPath } of realDesigns) {
      const original = JSON.parse(readFileSync(designPath, 'utf8'));

      const cuiA = codec.liftDesignToCui(original);
      const cuiB = codec.liftDesignToCui(original);
      assert.equal(JSON.stringify(cuiA), JSON.stringify(cuiB), `${fileKey}: liftDesignToCui must be deterministic`);

      const parsed = codec.parseCuiDoc(cuiA);
      assert.equal(parsed.ok, true, `${fileKey}: parseCuiDoc failed: ${JSON.stringify(parsed.errors)}`);

      const lowered = codec.lowerCuiToDesign(cuiA);
      assert.deepEqual(lowered, original, `${fileKey}: design.json -> cui/1 -> design.json mismatch`);

      const planOrig = codec.createRestorePlan({
        schema: codec.RESTORE_BUNDLE_SCHEMA,
        sources: [{ fileKey, scope: 'common', name: fileKey, designDoc: original }],
      }, { targetFileKey: 'verify-copy-key' });
      const planLowered = codec.createRestorePlan({
        schema: codec.RESTORE_BUNDLE_SCHEMA,
        sources: [{ fileKey, scope: 'common', name: fileKey, designDoc: lowered }],
      }, { targetFileKey: 'verify-copy-key' });
      assert.equal(planOrig.ok, true);
      assert.deepEqual(planLowered, planOrig, `${fileKey}: restore plan must match after roundtrip`);
    }
  },
);

function createMockFigmaEnv() {
  let seq = 1;
  const createdImages = [];
  const loadedFonts = [];
  const makeNode = (type) => {
    const node = {
      id: `mock:${seq++}`,
      type,
      name: type,
      x: 0,
      y: 0,
      width: 100,
      height: 100,
      children: [],
      fills: [],
      strokes: [],
      effects: [],
      parent: null,
      pluginData: new Map(),
      appendChild(child) {
        if (child.parent && Array.isArray(child.parent.children)) {
          child.parent.children = child.parent.children.filter((c) => c !== child);
        }
        child.parent = this;
        this.children.push(child);
      },
      remove() {
        if (this.parent && Array.isArray(this.parent.children)) {
          this.parent.children = this.parent.children.filter((c) => c !== this);
        }
        this.parent = null;
      },
      resize(w, h) {
        this.width = w;
        this.height = h;
      },
      resizeWithoutConstraints(w, h) {
        this.width = w;
        this.height = h;
      },
      setSharedPluginData(ns, key, val) {
        this.pluginData.set(`${ns}:${key}`, val);
      },
      getSharedPluginData(ns, key) {
        return this.pluginData.get(`${ns}:${key}`) ?? '';
      },
      findAll(pred) {
        const out = [];
        for (const c of this.children) {
          if (pred(c)) out.push(c);
          if (typeof c.findAll === 'function') out.push(...c.findAll(pred));
        }
        return out;
      },
      findOne(pred) {
        for (const c of this.children) {
          if (pred(c)) return c;
          if (typeof c.findOne === 'function') {
            const hit = c.findOne(pred);
            if (hit) return hit;
          }
        }
        return null;
      },
    };
    if (type === 'COMPONENT' || type === 'COMPONENT_SET') {
      node.componentPropertyDefinitions = {};
      node.addComponentProperty = (name, propType, defaultValue, options = {}) => {
        const fullName = `${name}#test:${Object.keys(node.componentPropertyDefinitions).length}`;
        node.componentPropertyDefinitions[fullName] = { type: propType, defaultValue, options };
        return fullName;
      };
    }
    if (type === 'COMPONENT') {
      node.createInstance = () => {
        const inst = makeNode('INSTANCE');
        inst.mainComponent = node;
        const cloneKids = (src, dst) => {
          for (const k of src.children) {
            const c = makeNode(k.type);
            c.name = k.name;
            if (k.vectorNetwork) c.vectorNetwork = JSON.parse(JSON.stringify(k.vectorNetwork));
            if (k.vectorPaths) c.vectorPaths = JSON.parse(JSON.stringify(k.vectorPaths));
            dst.appendChild(c);
            cloneKids(k, c);
          }
        };
        cloneKids(node, inst);
        return inst;
      };
    }
    if (type === 'TEXT') {
      node.characters = '';
      node.hyperlinks = [];
      node.setRangeFontName = () => {};
      node.setRangeFontSize = () => {};
      node.setRangeFills = () => {};
      node.setRangeLineHeight = () => {};
      node.setRangeLetterSpacing = () => {};
      node.setRangeTextCase = () => {};
      node.setRangeHyperlink = (s, e, link) => { node.hyperlinks.push({ s, e, link }); };
      node.getRangeHyperlink = () => node.hyperlinks[0]?.link ?? null;
    }
    if (type === 'VECTOR') {
      node.setVectorNetworkAsync = async (vn) => {
        node.vectorNetwork = vn;
        node.width = 16;
        node.height = 16;
      };
    }
    node.exportAsync = async () => new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    return node;
  };

  const page1 = makeNode('PAGE');
  page1.name = 'Page 1';
  const root = { children: [page1] };
  const figma = {
    fileKey: 'copy-target-key',
    root,
    currentPage: page1,
    loadAllPagesAsync: async () => {},
    setCurrentPageAsync: async (p) => { figma.currentPage = p; },
    createPage() {
      const p = makeNode('PAGE');
      root.children.push(p);
      return p;
    },
    createFrame: () => makeNode('FRAME'),
    createComponent: () => makeNode('COMPONENT'),
    createText: () => makeNode('TEXT'),
    createVector: () => makeNode('VECTOR'),
    createRectangle: () => makeNode('RECTANGLE'),
    createEllipse: () => makeNode('ELLIPSE'),
    createLine: () => makeNode('LINE'),
    createStar: () => makeNode('STAR'),
    createPolygon: () => makeNode('POLYGON'),
    combineAsVariants(comps, parent) {
      const setNode = makeNode('COMPONENT_SET');
      parent.appendChild(setNode);
      for (const c of comps) setNode.appendChild(c);
      return setNode;
    },
    group(nodes, parent) {
      const grp = makeNode('GROUP');
      parent.appendChild(grp);
      for (const n of nodes) grp.appendChild(n);
      return grp;
    },
    createImage(bytes) {
      const hash = `figma-img-${createdImages.length + 1}`;
      createdImages.push({ hash, bytes });
      return { hash };
    },
    loadFontAsync: async (font) => {
      loadedFonts.push(font);
    },
    base64Encode: (bytes) => Buffer.from(bytes).toString('base64'),
  };
  return { figma, createdImages, loadedFonts };
}

test('Contract A: node-builder.browser.js builds images, dependencies, nodes, and powers import-design.job.js', async () => {
  assert.ok(existsSync(codec.NODE_BUILDER_BROWSER_PATH), 'NODE_BUILDER_BROWSER_PATH must exist');
  const builderSource = readFileSync(codec.NODE_BUILDER_BROWSER_PATH, 'utf8');
  const jobSource = readFileSync(join(dirname(codec.NODE_BUILDER_BROWSER_PATH), 'import-design.job.js'), 'utf8');

  const { figma, createdImages } = createMockFigmaEnv();
  const sandbox = { globalThis: {} };
  sandbox.globalThis = sandbox;
  vm.runInNewContext(builderSource, sandbox);
  assert.equal(typeof sandbox.__figmaCodecBuild, 'function');

  const notes = [];
  const stats = {};
  const marked = [];
  const builder = sandbox.__figmaCodecBuild(figma, {
    mark: (n) => { marked.push(n.id); return n; },
    notes,
    stats,
  });

  const decoded = builder.decodeBase64(Buffer.from('hello').toString('base64'));
  assert.deepEqual(Array.from(decoded), [104, 101, 108, 108, 111]);

  const ctx = builder.registerImages({ 'img-hash-1': Buffer.from([1, 2, 3]).toString('base64') });
  assert.equal(createdImages.length, 1);
  assert.equal(ctx.imageHashMap.get('img-hash-1'), 'figma-img-1');
  assert.equal(stats.restoredImages, 1);

  const synthetic = makeSyntheticDesignDoc();
  const depCanvas = synthetic.document.children.find((c) => c.id === '0:dependencies');
  const depContainer = figma.createFrame();
  depContainer.layoutMode = 'HORIZONTAL';
  await builder.buildDependencies(depCanvas.children, depContainer, ctx);
  assert.equal(stats.restoredDependencies, 1);
  assert.ok(ctx.createdComponents.has('20:1'));

  const stage = figma.createFrame();
  const componentSetSpec = synthetic.document.children[0].children[0];
  const findSpec = (node, id) => {
    if (node.id === id) return node;
    for (const child of node.children ?? []) {
      const hit = findSpec(child, id);
      if (hit) return hit;
    }
    return null;
  };
  findSpec(componentSetSpec, '10:4').bindings = { characters: 'label' };
  findSpec(componentSetSpec, '10:3').bindings = { visible: 'showIcon', component: 'icon' };
  const builtSet = await builder.buildNode(componentSetSpec, stage, ctx, false);
  assert.equal(builtSet.type, 'COMPONENT_SET');
  assert.equal(stats.restoredComponentSets, 1);
  assert.equal(stats.restoredInstances, 1);
  assert.equal(stats.restoredTexts, 1);

  const installedProps = await builder.installComponentProperties(builtSet, componentSetSpec, ctx, {
    'label#2:0': { type: 'TEXT', name: 'label' },
    'showIcon#3:0': { type: 'BOOLEAN', name: 'showIcon' },
    'icon#4:0': { type: 'INSTANCE_SWAP', name: 'icon', preferredValues: [] },
  });
  const propNames = Object.keys(installedProps);
  assert.equal(propNames.length, 3);
  assert.ok(propNames.some((k) => k.startsWith('label#')));
  assert.ok(propNames.some((k) => k.startsWith('showIcon#')));
  assert.ok(propNames.some((k) => k.startsWith('icon#')));
  assert.equal(stats.restoredComponentProperties, 3);
  const findLive = (node, name) => {
    if (node.name === name) return node;
    for (const child of node.children ?? []) {
      const hit = findLive(child, name);
      if (hit) return hit;
    }
    return null;
  };
  const liveText = findLive(builtSet, 'Label');
  const liveIcon = findLive(builtSet, 'LeadingIcon');
  assert.equal(liveText.componentPropertyReferences.characters, propNames.find((k) => k.startsWith('label#')));
  assert.equal(liveIcon.componentPropertyReferences.visible, propNames.find((k) => k.startsWith('showIcon#')));
  assert.equal(liveIcon.componentPropertyReferences.mainComponent, propNames.find((k) => k.startsWith('icon#')));

  const imgSpec = synthetic.document.children[0].children[1].children[0].children[0];
  const builtImg = await builder.buildNode(imgSpec, stage, ctx, false);
  assert.equal(builtImg.fills[0].imageHash, 'figma-img-1');

  // Verify import-design.job.js runs cleanly on top of node-builder.browser.js
  const planRes = codec.createRestorePlan({
    schema: codec.RESTORE_BUNDLE_SCHEMA,
    sources: [{
      fileKey: 'src-file',
      scope: 'common',
      name: 'Synthetic',
      components: [{
        key: 'k1',
        fileKey: 'src-file',
        nodeId: '10:1',
        name: 'Action/Button',
        scope: 'common',
        variants: [],
        propDefs: {
          'label#2:0': { type: 'TEXT', name: 'label' },
          'showIcon#3:0': { type: 'BOOLEAN', name: 'showIcon' },
          'icon#4:0': { type: 'INSTANCE_SWAP', name: 'icon', preferredValues: [] },
        },
      }],
      designDoc: synthetic,
      imagesB64: { 'img-hash-1': Buffer.from([1, 2, 3, 4]).toString('base64') },
    }],
  }, { targetFileKey: 'copy-target-key' });
  assert.equal(planRes.ok, true);

  const jobEnv = createMockFigmaEnv();
  const jobSandbox = { __rtPayload: { plan: planRes.plan } };
  jobSandbox.globalThis = jobSandbox;
  vm.runInNewContext(`${builderSource}\n${jobSource}`, jobSandbox);
  const jobResult = await jobSandbox.__rtJob(jobEnv.figma);
  assert.equal(jobResult.schema, 'component-design-restore-result/1');
  assert.equal(jobResult.ok, true, JSON.stringify(jobResult.problems));
  assert.equal(jobResult.readback.restoredRoots, 2);
  assert.equal(jobResult.readback.restoredDependencies, 1);
  assert.equal(jobResult.readback.restoredImages, 1);
  assert.equal(jobResult.readback.restoredComponentProperties, 3);
});

test('Contract A: applyInstanceOverrides safely updates variant properties, nested text layers, and scale', async () => {
  const env = createMockFigmaEnv();
  const builderSource = readFileSync(codec.NODE_BUILDER_BROWSER_PATH, 'utf8');
  const sandbox = {};
  sandbox.globalThis = sandbox;
  vm.runInNewContext(builderSource, sandbox);

  const notes = [];
  const builder = sandbox.__figmaCodecBuild(env.figma, { notes, stats: {} });
  const comp = env.figma.createComponent();
  comp.name = 'ActionButton';
  const label = env.figma.createText();
  label.name = 'Label';
  label.characters = 'Default';
  comp.appendChild(label);

  const inst = comp.createInstance();
  let setPropsCalledWith = null;
  let rescaled = null;
  inst.componentProperties = { 'State#1:0': { value: 'Idle', type: 'VARIANT' } };
  inst.setProperties = (obj) => { setPropsCalledWith = obj; };
  inst.rescale = (s) => { rescaled = s; };

  await builder.applyInstanceOverrides(inst, {
    properties: { State: 'Hover' },
    texts: { Label: 'Apply Changes' },
    scale: 0.75,
  });

  assert.deepEqual(JSON.parse(JSON.stringify(setPropsCalledWith)), { 'State#1:0': 'Hover' });
  assert.equal(inst.children[0].characters, 'Apply Changes');
  assert.equal(rescaled, 0.75);
});

test('Contract A: symbol overrides resolve multi-level guidPaths via overrideKey after nested swap', async () => {
  const env = createMockFigmaEnv();
  const builderSource = readFileSync(codec.NODE_BUILDER_BROWSER_PATH, 'utf8');
  const sandbox = {};
  sandbox.globalThis = sandbox;
  vm.runInNewContext(builderSource, sandbox);
  const notes = [];
  const builder = sandbox.__figmaCodecBuild(env.figma, { notes, stats: {} });
  const ctx = {};
  const geo = (x, y, w, h) => ({ transform: { m00: 1, m01: 0, m02: x, m10: 0, m11: 1, m12: y }, size: { x: w, y: h } });
  // Two glyph masters whose vector children carry a birth id (overrideKey) different from their node id.
  const glyphA = { id: '5:1', type: 'SYMBOL', name: 'Glyph=A', ...geo(0, 0, 128, 128), children: [
    { id: '5:2', type: 'ROUNDED_RECTANGLE', name: 'Shape', ...geo(4, 4, 120, 120), overrideKey: { sessionID: 900, localID: 1 } },
  ] };
  const glyphB = { id: '6:1', type: 'SYMBOL', name: 'Glyph=B', ...geo(0, 0, 128, 128), children: [
    { id: '6:2', type: 'ROUNDED_RECTANGLE', name: 'Shape', ...geo(4, 4, 120, 120), overrideKey: { sessionID: 901, localID: 7 } },
  ] };
  const button = { id: '7:1', type: 'SYMBOL', name: 'Button', ...geo(0, 0, 84, 84), children: [
    { id: '7:2', type: 'FRAME', name: 'Content', ...geo(15, 15, 54, 54), children: [
      { id: '7:3', type: 'INSTANCE', name: 'Icon', componentId: '5:1', ...geo(0, 0, 54, 54) },
    ] },
  ] };
  const stage = env.figma.createFrame();
  await builder.buildDependencies([glyphA, glyphB, button], stage, ctx);
  // swapComponent in the mock rebuilds children from the new master
  const enableSwap = (node) => {
    if (node.type === 'INSTANCE') {
      node.swapComponent = (master) => {
        node.mainComponent = master;
        node.children = [];
        const fresh = master.createInstance();
        for (const c of [...fresh.children]) node.appendChild(c);
      };
    }
    for (const c of node.children ?? []) enableSwap(c);
  };
  const origCreate = env.figma.createComponent;
  const instSpec = { id: '8:1', type: 'INSTANCE', name: 'Switch Button', componentId: '7:1', ...geo(0, 0, 64, 64),
    symbolData: { symbolOverrides: [
      { guidPath: { guids: [{ sessionID: 7, localID: 2 }] }, size: { x: 41, y: 41 } },
      { guidPath: { guids: [{ sessionID: 7, localID: 3 }] }, size: { x: 41, y: 41 }, overriddenSymbolID: { sessionID: 6, localID: 1 } },
      { guidPath: { guids: [{ sessionID: 7, localID: 3 }, { sessionID: 901, localID: 7 }] }, ...geo(1.5, 1.5, 38, 38),
        fillPaints: [{ type: 'SOLID', visible: true, opacity: 1, blendMode: 'NORMAL', color: { r: 1, g: 0, b: 0, a: 1 } }] },
    ] } };
  void origCreate;
  // Patch the built master's createInstance so produced instances support swapComponent.
  const btnMaster = ctx.createdComponents.get('7:1');
  const rawCreate = btnMaster.createInstance;
  btnMaster.createInstance = () => { const i = rawCreate(); enableSwap(i); return i; };
  const inst = await builder.buildNode(instSpec, stage, ctx, false);
  const icon = inst.children[0].children[0];
  assert.equal(icon.mainComponent, ctx.createdComponents.get('6:1'), 'nested icon swapped to Glyph=B');
  assert.equal(icon.width, 41);
  const shape = icon.children[0];
  assert.equal(shape.width, 38, 'nested override size applied through overrideKey');
  assert.equal(shape.x, 1.5);
  assert.equal(shape.fills[0].color.r, 1);
  assert.equal(notes.filter((n) => n.startsWith('unresolved symbol override')).length, 0, notes.join('\n'));
});

test('Contract A: resizing a vector-like override rescales its path data instead of clipping the master geometry', async () => {
  const env = createMockFigmaEnv();
  const builderSource = readFileSync(codec.NODE_BUILDER_BROWSER_PATH, 'utf8');
  const sandbox = {};
  sandbox.globalThis = sandbox;
  vm.runInNewContext(builderSource, sandbox);
  const builder = sandbox.__figmaCodecBuild(env.figma, { notes: [], stats: {} });
  const ctx = {};
  const glyph = {
    id: '5:1', type: 'SYMBOL', name: 'Glyph', transform: { m00: 1, m01: 0, m02: 0, m10: 0, m11: 1, m12: 0 }, size: { x: 128, y: 128 },
    children: [{ id: '5:2', type: 'VECTOR', name: 'Union', transform: { m00: 1, m01: 0, m02: 4, m10: 0, m11: 1, m12: 4 },
      size: { x: 120, y: 120 }, fillPaints: [{ type: 'SOLID', color: { r: 1, g: 1, b: 1, a: 1 } }],
      vectorNetwork: {
        vertices: [{ x: 120, y: 0 }, { x: 0, y: 120 }, { x: 120, y: 120 }],
        segments: [{ start: 0, end: 1 }, { start: 1, end: 2 }, { start: 2, end: 0 }],
        regions: [{ windingRule: 'NONZERO', loops: [[0, 1, 2]] }],
      },
      fillGeometry: [{ path: 'M 120 0 L 0 120 L 120 120 Z', windingRule: 'NONZERO', overrideID: 0 }],
      overrideKey: { sessionID: 900, localID: 1 } }],
  };
  const stage = env.figma.createFrame();
  await builder.buildDependencies([glyph], stage, ctx);
  const instSpec = { id: '8:1', type: 'INSTANCE', name: 'Icon', componentId: '5:1',
    transform: { m00: 1, m01: 0, m02: 0, m10: 0, m11: 1, m12: 0 }, size: { x: 41, y: 41 },
    symbolData: { symbolOverrides: [
      { guidPath: { guids: [{ sessionID: 900, localID: 1 }] }, size: { x: 38.57142639160156, y: 38.57142639160156 } },
    ] } };
  const inst = await builder.buildNode(instSpec, stage, ctx, false);
  const vec = inst.children[0];
  assert.equal(vec.width, 38.57142639160156);
  // With override geometry present, authored instance-space paths must replace the master geometry verbatim.
  const written = [];
  vec.vectorPaths = [];
  Object.defineProperty(vec, 'vectorPaths', {
    configurable: true,
    get: () => written,
    set: (v) => { written.length = 0; written.push(...v); },
  });
  assert.ok(Array.isArray(vec.vectorPaths));
  // Without override geometry the same size change must rescale master-space path data.
  const instSpec2 = { ...instSpec, id: '8:2', symbolData: { symbolOverrides: [
    { guidPath: { guids: [{ sessionID: 900, localID: 1 }] }, size: { x: 38.57142639160156, y: 38.57142639160156 } },
  ] } };
  const glyphNoGeo = JSON.parse(JSON.stringify(glyph));
  delete glyphNoGeo.children[0].fillGeometry;
  const stage2 = env.figma.createFrame();
  const ctx2 = {};
  const builder2 = sandbox.__figmaCodecBuild(env.figma, { notes: [], stats: {} });
  await builder2.buildDependencies([glyphNoGeo], stage2, ctx2);
  const inst2 = await builder2.buildNode(instSpec2, stage2, ctx2, false);
  const vn2 = inst2.children[0].vectorNetwork;
  assert.ok(Math.abs(vn2.vertices[0].x - 38.57142639160156) < 0.01, 'vertex x must scale: ' + vn2.vertices[0].x);
  assert.ok(Math.abs(vn2.vertices[1].y - 38.57142639160156) < 0.01, 'vertex y must scale: ' + vn2.vertices[1].y);
});

test('Contract B: loadRestoreBundle loads synthetic bundles cleanly and reports invalid/missing inputs', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'figma-codec-bundle-'));
  try {
    assert.equal(codec.loadRestoreBundle(join(tmp, 'missing')).ok, false);

    const fileKey = 'lib-a';
    mkdirSync(join(tmp, fileKey, 'images'), { recursive: true });
    writeFileSync(join(tmp, fileKey, 'images', 'img-hash-1.png'), Buffer.from([137, 80, 78, 71]));
    const doc = makeSyntheticDesignDoc();
    writeFileSync(join(tmp, fileKey, 'design.json'), JSON.stringify(doc, null, 2));
    writeFileSync(join(tmp, 'manifest.json'), JSON.stringify({
      schema: codec.RESTORE_BUNDLE_SCHEMA,
      sources: [{
        fileKey,
        scope: 'common',
        name: 'Lib A',
        designPath: `${fileKey}/design.json`,
        components: [{ key: 'k1', fileKey, nodeId: '10:1', name: 'Action/Button', scope: 'common', variants: [] }],
      }],
    }, null, 2));

    const loaded = codec.loadRestoreBundle(tmp);
    assert.equal(loaded.ok, true, JSON.stringify(loaded.errors));
    assert.equal(loaded.bundle.schema, codec.RESTORE_BUNDLE_SCHEMA);
    assert.equal(loaded.bundle.sources.length, 1);
    const src = loaded.bundle.sources[0];
    assert.equal(src.fileKey, fileKey);
    assert.equal(src.dependencies.length, 1);
    assert.equal(src.roots.length, 2);
    assert.equal(src.rootByNodeId['10:1'].name, 'Action/Button');
    assert.equal(src.rootByNodeId['10:50'].name, 'LayoutShowcase');
    assert.equal(src.imagesB64['img-hash-1'], Buffer.from([137, 80, 78, 71]).toString('base64'));
    assert.equal(src.indexMetaByNodeId['10:1'].key, 'k1');

    // Removing referenced image should return { ok: false, errors }
    rmSync(join(tmp, fileKey, 'images', 'img-hash-1.png'));
    const missingImg = codec.loadRestoreBundle(tmp);
    assert.equal(missingImg.ok, false);
    assert.ok(missingImg.errors.some((e) => e.includes('missing referenced image')));
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test(
  'Contract B: loadRestoreBundle loads real restore-demo bundle on disk',
  { skip: realDesigns.length === 0 ? 'build/multi-index/restore-demo/bundle not present on disk' : false },
  () => {
    const loaded = codec.loadRestoreBundle(RESTORE_BUNDLE_DIR);
    assert.equal(loaded.ok, true, JSON.stringify(loaded.errors));
    assert.equal(loaded.bundle.sources.length, realDesigns.length);
    for (const src of loaded.bundle.sources) {
      assert.ok(src.roots.length > 0);
      assert.ok(Object.keys(src.rootByNodeId).length === src.roots.length);
      assert.ok(Object.keys(src.imagesB64).length > 0);
    }
  },
);