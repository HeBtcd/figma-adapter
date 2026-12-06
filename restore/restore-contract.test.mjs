import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { deflateRawSync } from 'node:zlib';
import vm from 'node:vm';
import { encodeKiwiSchema, encodeKiwiMessage } from 'figma-format/kiwi';
import { parseFigWithFormat } from '../translator/fig-codec.mjs';
import { fig2design } from '../translator/fig2design.mjs';
import { resolveDesign } from '../translator/resolve.mjs';
import * as codec from './index.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, '..');
const exportDocSource = readFileSync(join(repoRoot, 'plugin', 'src', 'export-doc.mjs'), 'utf8');
const exampleFigPath = join(repoRoot, 'translator', 'fixtures', 'example.fig');

function makeCanonicalDesignDoc() {
  return {
    name: 'Canonical UI Kit (plugin export)',
    document: {
      id: '0:0',
      type: 'DOCUMENT',
      name: 'Canonical UI Kit',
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
              componentPropertyDefinitions: {
                'label#2:0': { type: 'TEXT', defaultValue: 'Click Me' },
                'showIcon#3:0': { type: 'BOOLEAN', defaultValue: true },
                'icon#4:0': { type: 'INSTANCE_SWAP', defaultValue: '20:1', preferredValues: [] },
              },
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
                  horizontalConstraint: 'MIN',
                  verticalConstraint: 'MIN',
                  frameMaskDisabled: true,
                  mask: false,
                  stackMode: 'HORIZONTAL',
                  stackSpacing: 8,
                  layoutWrap: 'WRAP',
                  counterAxisSpacing: 4,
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
                      componentPropertyReferences: { visible: 'showIcon#3:0', mainComponent: 'icon#4:0' },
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
                      textData: { characters: 'Click Me' },
                      componentPropertyReferences: { characters: 'label#2:0' },
                      fontName: { family: 'Inter', style: 'SemiBold' },
                      fontSize: 16,
                      letterSpacing: { value: 0, units: 'PERCENT' },
                      lineHeight: { value: 24, units: 'PIXELS' },
                      textCase: 'ORIGINAL',
                      textAlignHorizontal: 'CENTER',
                      textAlignVertical: 'CENTER',
                      textAutoResize: 'WIDTH_AND_HEIGHT',
                      styledTextSegments: [
                        { start: 0, end: 5, fontName: { family: 'Inter', style: 'Bold' }, fontSize: 16 },
                        { start: 5, end: 8, fontName: { family: 'Inter', style: 'Regular' }, fontSize: 14 },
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
              effects: [{ type: 'LAYER_BLUR', visible: true, radius: 6 }],
              cornerRadius: 0,
              frameMaskDisabled: false,
              overflowDirection: 'VERTICAL',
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
                },
                {
                  id: '10:53',
                  type: 'BOOLEAN_OPERATION',
                  name: 'ExcludeShape',
                  booleanOperation: 'EXCLUDE',
                  transform: { m00: 1, m01: 0, m02: 72, m10: 0, m11: 1, m12: 0 },
                  size: { x: 40, y: 40 },
                  layoutPositioning: 'ABSOLUTE',
                  children: [
                    { id: '10:54', type: 'RECTANGLE', name: 'A', size: { x: 40, y: 40 }, transform: { m00: 1, m01: 0, m02: 0, m10: 0, m11: 1, m12: 0 } },
                    { id: '10:55', type: 'ELLIPSE', name: 'B', size: { x: 20, y: 20 }, transform: { m00: 1, m01: 0, m02: 10, m10: 0, m11: 1, m12: 10 } },
                  ],
                },
              ],
            },
          ],
        },
        {
          id: '0:dependencies',
          type: 'CANVAS',
          name: 'Internal Only Canvas',
          internalOnly: true,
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
                  strokeMiterAngle: 30,
                  fillPaints: [],
                  strokePaints: [],
                  fillGeometry: [{ path: 'M0 8 L6 14 L16 2', windingRule: 'NONZERO' }],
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

function createStrictMockFigmaEnv({
  availableFonts = ['Inter/Regular', 'Inter/Bold', 'Inter/SemiBold'],
  failCreatePage = false,
} = {}) {
  let seq = 1;
  const createdImages = [];
  const loadedFonts = [];
  const booleanCalls = [];
  const allowedFonts = new Set(availableFonts);

  const makeNode = (type) => {
    const node = {
      id: `mock:${seq++}`,
      type,
      name: type,
      x: 0,
      y: 0,
      width: 100,
      height: 100,
      opacity: 1,
      visible: true,
      blendMode: 'NORMAL',
      children: [],
      fills: [],
      strokes: [],
      effects: [],
      strokeWeight: 1,
      strokeAlign: 'INSIDE',
      strokeJoin: 'MITER',
      strokeCap: 'NONE',
      strokeMiterLimit: 28.96,
      cornerRadius: 0,
      cornerSmoothing: 0,
      layoutMode: 'NONE',
      layoutWrap: 'NO_WRAP',
      layoutPositioning: 'AUTO',
      counterAxisSpacing: 0,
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
            c.width = k.width;
            c.height = k.height;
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
      node.fontSize = 12;
      node.fontName = { family: 'Inter', style: 'Regular' };
      node.ranges = [];
      node.hyperlinks = [];
      node.setRangeFontName = (s, e, v) => { node.ranges.push({ kind: 'fontName', s, e, v }); };
      node.setRangeFontSize = (s, e, v) => { node.ranges.push({ kind: 'fontSize', s, e, v }); };
      node.setRangeFills = (s, e, v) => { node.ranges.push({ kind: 'fills', s, e, v }); };
      node.setRangeLineHeight = (s, e, v) => { node.ranges.push({ kind: 'lineHeight', s, e, v }); };
      node.setRangeLetterSpacing = (s, e, v) => { node.ranges.push({ kind: 'letterSpacing', s, e, v }); };
      node.setRangeTextCase = (s, e, v) => { node.ranges.push({ kind: 'textCase', s, e, v }); };
      node.setRangeHyperlink = (s, e, link) => { node.hyperlinks.push({ s, e, link }); };
      node.getRangeHyperlink = () => node.hyperlinks[0]?.link ?? null;
    }
    if (type === 'VECTOR') {
      let storedPaths = [];
      Object.defineProperty(node, 'vectorPaths', {
        enumerable: true,
        configurable: true,
        get: () => storedPaths,
        set: (v) => {
          storedPaths = Array.isArray(v) ? v.map((p) => ({ ...p })) : [];
        },
      });
      node.setVectorNetworkAsync = async (vn) => {
        node.vectorNetwork = vn;
        const pts = (vn?.vertices ?? []).map((v, idx) => `${idx === 0 ? 'M' : 'L'} ${v.x} ${v.y}`).join(' ');
        if (pts) node.vectorPaths = [{ windingRule: 'NONZERO', data: `${pts} Z` }];
        node.width = 16;
        node.height = 16;
      };
    }
    node.exportAsync = async () => new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    return node;
  };

  const makeBool = (op) => (nodes, parent) => {
    booleanCalls.push(op);
    const b = makeNode('BOOLEAN_OPERATION');
    b.booleanOperation = op;
    parent.appendChild(b);
    for (const n of nodes) b.appendChild(n);
    return b;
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
      if (failCreatePage) throw new Error('createPage disabled');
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
    union: makeBool('UNION'),
    subtract: makeBool('SUBTRACT'),
    intersect: makeBool('INTERSECT'),
    exclude: makeBool('EXCLUDE'),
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
      const key = `${font.family}/${font.style}`;
      loadedFonts.push(key);
      if (!allowedFonts.has(key)) throw new Error(`font not installed: ${key}`);
    },
    base64Decode: (b64) => new Uint8Array(Buffer.from(b64, 'base64')),
    base64Encode: (bytes) => Buffer.from(bytes).toString('base64'),
  };
  return { figma, createdImages, loadedFonts, booleanCalls };
}

test('Contract A: node-builder.browser.js wires canonical component properties, gradients, blurs, booleans, miter, and import-design.job.js', async () => {
  assert.ok(existsSync(codec.NODE_BUILDER_BROWSER_PATH));
  const builderSource = readFileSync(codec.NODE_BUILDER_BROWSER_PATH, 'utf8');
  const jobSource = readFileSync(join(dirname(codec.NODE_BUILDER_BROWSER_PATH), 'import-design.job.js'), 'utf8');

  const { figma, createdImages, loadedFonts, booleanCalls } = createStrictMockFigmaEnv();
  const sandbox = { globalThis: {} };
  sandbox.globalThis = sandbox;
  vm.runInNewContext(builderSource, sandbox);
  assert.equal(typeof sandbox.__figmaCodecBuild, 'function');

  const notes = [];
  const problems = [];
  const stats = {};
  const builder = sandbox.__figmaCodecBuild(figma, { notes, problems, stats });

  const ctx = builder.registerImages({ 'img-hash-1': Buffer.from([1, 2, 3]).toString('base64') });
  assert.equal(createdImages.length, 1);

  const doc = makeCanonicalDesignDoc();
  const depCanvas = doc.document.children.find((c) => c.id === '0:dependencies');
  const depContainer = figma.createFrame();
  depContainer.layoutMode = 'HORIZONTAL';
  await builder.buildDependencies(depCanvas.children, depContainer, ctx);
  assert.equal(stats.restoredDependencies, 1);
  const depGlyph = ctx.createdComponents.get('20:1').children[0];
  assert.equal(depGlyph.strokeMiterLimit, 30);

  const stage = figma.createFrame();
  const componentSetSpec = doc.document.children[0].children[0];
  const builtSet = await builder.buildNode(componentSetSpec, stage, ctx, false);
  assert.equal(builtSet.type, 'COMPONENT_SET');
  const builtSym = builtSet.children[0];
  assert.equal(builtSym.layoutWrap, 'WRAP');
  assert.equal(builtSym.counterAxisSpacing, 4);
  assert.equal(builtSym.fills[0].gradientStops.length, 2);
  assert.ok(Array.isArray(builtSym.fills[0].gradientTransform));

  const installedProps = await builder.installComponentProperties(builtSet, componentSetSpec, ctx);
  const propNames = Object.keys(installedProps);
  assert.equal(propNames.length, 3);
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
  assert.equal(liveText.ranges.filter((r) => r.kind === 'fontName').length, 2);

  const showcase = doc.document.children[0].children[1];
  const builtShowcase = await builder.buildNode(showcase, stage, ctx, false);
  assert.equal(builtShowcase.effects[0].type, 'LAYER_BLUR');
  assert.deepEqual(booleanCalls, ['EXCLUDE']);
  assert.ok(!loadedFonts.some((f) => f.includes('Microsoft YaHei')), 'never requests Microsoft YaHei');

  const planRes = codec.createRestorePlan({
    schema: codec.RESTORE_BUNDLE_SCHEMA,
    sources: [{
      fileKey: 'src-file',
      name: 'Synthetic',
      components: [{
        key: 'k1',
        fileKey: 'src-file',
        nodeId: '10:1',
        name: 'Action/Button',
        variants: [],
      }],
      designDoc: doc,
      imagesB64: { 'img-hash-1': Buffer.from([1, 2, 3, 4]).toString('base64') },
    }],
  }, {
    targetFileKey: 'copy-target-key',
    font: { regular: { family: 'Inter', style: 'Regular' }, bold: { family: 'Inter', style: 'Bold' } },
    layout: { title: 'Custom Caller Title', padding: 16, itemSpacing: 12, showSourceHeader: true },
  });
  assert.equal(planRes.ok, true);
  assert.equal(planRes.plan.pageName, 'Imported Design');

  const jobEnv = createStrictMockFigmaEnv();
  const jobSandbox = { __rtPayload: { plan: planRes.plan } };
  jobSandbox.globalThis = jobSandbox;
  vm.runInNewContext(`${builderSource}\n${jobSource}`, jobSandbox);
  const jobResult = await jobSandbox.__rtJob(jobEnv.figma);
  assert.equal(jobResult.ok, true, JSON.stringify(jobResult.problems));
  assert.equal(jobResult.readback.restoredComponentProperties, 3);
  assert.ok(!jobEnv.loadedFonts.some((f) => f.includes('Microsoft YaHei')));
  assert.equal(jobEnv.figma.currentPage.findOne((n) => n.name === 'DirectoryBanner'), null);
  assert.ok(jobEnv.figma.currentPage.findOne((n) => n.type === 'TEXT' && n.characters === 'Custom Caller Title'));
});

test('P0-16: scalePathData scales SVG Arc (A/a) parameters accurately and flips sweepFlag on reflection', () => {
  const { figma } = createStrictMockFigmaEnv();
  const builderSource = readFileSync(codec.NODE_BUILDER_BROWSER_PATH, 'utf8');
  const sandbox = { globalThis: {} };
  sandbox.globalThis = sandbox;
  vm.runInNewContext(builderSource, sandbox);
  const builder = sandbox.__figmaCodecBuild(figma, { notes: [], stats: {} });

  assert.equal(
    builder.scalePathData('M0 0 A 10 20 45 1 0 100 200', 2, 3),
    'M0 0 A 20 60 45 1 0 200 600',
  );
  assert.equal(
    builder.scalePathData('M0 0 a 10 20 30 0 1 50 60', -2, 3),
    'M0 0 a 20 60 30 0 0 -100 180',
  );
});

test('P0-13 fail-closed: unknown booleanOperation never collapses to figma.union and createPage failure fails closed unless opted in', async () => {
  const { figma, booleanCalls } = createStrictMockFigmaEnv({ failCreatePage: true });
  const builderSource = readFileSync(codec.NODE_BUILDER_BROWSER_PATH, 'utf8');
  const jobSource = readFileSync(join(dirname(codec.NODE_BUILDER_BROWSER_PATH), 'import-design.job.js'), 'utf8');
  const sandbox = { globalThis: {} };
  sandbox.globalThis = sandbox;
  vm.runInNewContext(builderSource, sandbox);

  const notes = [];
  const problems = [];
  const builder = sandbox.__figmaCodecBuild(figma, { notes, problems, stats: {} });
  const stage = figma.createFrame();
  await builder.buildNode({
    id: '9:1',
    type: 'BOOLEAN_OPERATION',
    name: 'InvalidBool',
    booleanOperation: 'XOR',
    children: [{ id: '9:2', type: 'RECTANGLE', size: { x: 10, y: 10 }, transform: { m00: 1, m01: 0, m02: 0, m10: 0, m11: 1, m12: 0 } }],
  }, stage, {}, false);
  assert.deepEqual(booleanCalls, []);
  assert.ok(problems.some((p) => p.includes('unsupported booleanOperation')));

  const planRes = codec.createRestorePlan({
    schema: codec.RESTORE_BUNDLE_SCHEMA,
    sources: [{ fileKey: 'src', designDoc: makeCanonicalDesignDoc(), imagesB64: { 'img-hash-1': Buffer.from([1, 2]).toString('base64') } }],
  }, { targetFileKey: 'copy-target-key' });
  const jobSandbox = { __rtPayload: { plan: planRes.plan } };
  jobSandbox.globalThis = jobSandbox;
  vm.runInNewContext(`${builderSource}\n${jobSource}`, jobSandbox);
  await assert.rejects(jobSandbox.__rtJob(figma), /createPage refused/);
});

test('Cross-dialect contract: Kiwi fig2design+resolveDesign and Plugin export-doc both restore identically through node-builder', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'figma-adapter-cross-'));
  try {
    const baseSchema = parseFigWithFormat(readFileSync(exampleFigPath)).schema;
    const g = (s, l) => ({ sessionID: s, localID: l });
    const ident = { m00: 1, m01: 0, m02: 0, m10: 0, m11: 1, m12: 0 };
    const blob = new Uint8Array(1 + 8 + 1 + 8 + 1);
    const dv = new DataView(blob.buffer);
    blob[0] = 1;
    dv.setFloat32(1, 0, true); dv.setFloat32(5, 0, true);
    blob[9] = 2;
    dv.setFloat32(10, 16, true); dv.setFloat32(14, 16, true);
    blob[18] = 0;

    const schemaBytes = encodeKiwiSchema(baseSchema);
    const msgBytes = encodeKiwiMessage(baseSchema, {
      type: 'NODE_CHANGES',
      sessionID: 0,
      ackID: 0,
      nodeChanges: [
        { guid: g(0, 0), type: 'DOCUMENT', name: 'CrossDoc' },
        { guid: g(0, 1), type: 'CANVAS', name: 'Page 1', parentIndex: { guid: g(0, 0), position: 'a' } },
        { guid: g(0, 2), type: 'CANVAS', name: 'Internal Only Canvas', internalOnly: true, parentIndex: { guid: g(0, 0), position: 'b' } },
        {
          guid: g(20, 1), type: 'SYMBOL', name: 'Icon', componentKey: 'k-icon',
          parentIndex: { guid: g(0, 2), position: 'a' }, internalOnly: true,
          size: { x: 16, y: 16 }, transform: ident,
        },
        {
          guid: g(20, 2), type: 'VECTOR', name: 'Glyph', overrideKey: g(20, 99),
          parentIndex: { guid: g(20, 1), position: 'a' }, internalOnly: true,
          size: { x: 16, y: 16 }, transform: ident, miterLimit: 2,
          fillGeometry: [{ commandsBlob: 0, windingRule: 'NONZERO', styleID: 0 }],
        },
        {
          guid: g(1, 1), type: 'FRAME', name: 'RootFrame',
          parentIndex: { guid: g(0, 1), position: 'a' },
          size: { x: 200, y: 100 }, transform: ident,
          effects: [{ type: 'FOREGROUND_BLUR', radius: 5, visible: true, blendMode: 'NORMAL' }],
          fillPaints: [{
            type: 'GRADIENT_LINEAR', visible: true, opacity: 1, blendMode: 'NORMAL',
            stops: [{ position: 0, color: { r: 1, g: 0, b: 0, a: 1 } }],
            transform: ident,
          }],
        },
        {
          guid: g(1, 2), type: 'BOOLEAN_OPERATION', name: 'BoolXor', booleanOperation: 'XOR',
          parentIndex: { guid: g(1, 1), position: 'a' },
          size: { x: 20, y: 20 }, transform: ident, stackPositioning: 'ABSOLUTE',
        },
        {
          guid: g(1, 3), type: 'ROUNDED_RECTANGLE', name: 'ChildA',
          parentIndex: { guid: g(1, 2), position: 'a' },
          size: { x: 20, y: 20 }, transform: ident,
        },
        {
          guid: g(1, 4), type: 'INSTANCE', name: 'IconInst',
          parentIndex: { guid: g(1, 1), position: 'b' },
          size: { x: 16, y: 16 }, transform: ident,
          symbolData: { symbolID: g(20, 1) },
        },
      ],
      blobs: [{ bytes: blob }],
    }, { rootType: 'Message' });

    const c0 = deflateRawSync(schemaBytes);
    const c1 = deflateRawSync(msgBytes);
    const header = new Uint8Array(12);
    header.set(Buffer.from('fig-kiwi', 'ascii'), 0);
    const len = (n) => {
      const b = new Uint8Array(4);
      new DataView(b.buffer).setUint32(0, n, true);
      return b;
    };
    const figPath = join(dir, 'cross.fig');
    const kiwiDesignPath = join(dir, 'kiwi.design.json');
    writeFileSync(figPath, Buffer.concat([header, len(c0.length), c0, len(c1.length), c1]));
    fig2design(figPath, kiwiDesignPath);
    const kiwiResolved = resolveDesign(JSON.parse(readFileSync(kiwiDesignPath, 'utf8')));

    const pluginSandbox = { globalThis: {} };
    pluginSandbox.globalThis = pluginSandbox;
    vm.runInNewContext(exportDocSource, pluginSandbox);
    const wirePlugin = (n) => {
      n.findAll = (pred) => n.children.flatMap((c) => (pred(c) ? [c, ...c.findAll(pred)] : c.findAll(pred)));
      n.findOne = (pred) => {
        for (const c of n.children) {
          if (pred(c)) return c;
          const h = c.findOne(pred);
          if (h) return h;
        }
        return null;
      };
      for (const c of n.children) { c.parent = n; wirePlugin(c); }
      return n;
    };
    const pIdent = [[1, 0, 0], [0, 1, 0]];
    const pIcon = wirePlugin({
      id: '20:1', type: 'COMPONENT', name: 'Icon', key: 'k-icon', width: 16, height: 16,
      relativeTransform: pIdent, absoluteTransform: pIdent, fills: [], strokes: [],
      children: [{
        id: '20:2', type: 'VECTOR', name: 'Glyph', width: 16, height: 16,
        relativeTransform: pIdent, absoluteTransform: pIdent, fills: [], strokes: [],
        strokeMiterLimit: 60, vectorPaths: [{ data: 'M0 0L16 16Z', windingRule: 'NONZERO' }], children: [],
      }],
    });
    const pRoot = wirePlugin({
      id: '1:1', type: 'FRAME', name: 'RootFrame', width: 200, height: 100,
      relativeTransform: pIdent, absoluteTransform: pIdent,
      effects: [{ type: 'LAYER_BLUR', radius: 5, visible: true, blendMode: 'NORMAL' }],
      fills: [{ type: 'GRADIENT_LINEAR', visible: true, opacity: 1, blendMode: 'NORMAL', gradientStops: [{ position: 0, color: { r: 1, g: 0, b: 0, a: 1 } }], gradientTransform: pIdent }],
      strokes: [],
      children: [
        {
          id: '1:2', type: 'BOOLEAN_OPERATION', name: 'BoolXor', booleanOperation: 'EXCLUDE',
          width: 20, height: 20, relativeTransform: pIdent, absoluteTransform: pIdent, layoutPositioning: 'ABSOLUTE',
          children: [{ id: '1:3', type: 'RECTANGLE', name: 'ChildA', width: 20, height: 20, relativeTransform: pIdent, absoluteTransform: pIdent, children: [] }],
        },
        {
          id: '1:4', type: 'INSTANCE', name: 'IconInst', width: 16, height: 16,
          relativeTransform: pIdent, absoluteTransform: pIdent, getMainComponentAsync: async () => pIcon,
          children: [{ id: 'I1:4;20:99', type: 'VECTOR', name: 'Glyph', width: 16, height: 16, relativeTransform: pIdent, absoluteTransform: pIdent, children: [] }],
        },
      ],
    });
    const pPage = wirePlugin({ id: '0:1', type: 'PAGE', name: 'Page 1', children: [pRoot], selection: [pRoot] });
    const pluginDoc = await pluginSandbox.globalThis.__rtJob({
      fileKey: 'fk',
      editorType: 'figma',
      mixed: Symbol('mixed'),
      root: { name: 'CrossDoc', children: [pPage] },
      currentPage: pPage,
      getNodeByIdAsync: async () => null,
      getImageByHash: () => null,
      base64Encode: (b) => Buffer.from(b).toString('base64'),
    }, { disableRaster: true });

    const builderSource = readFileSync(codec.NODE_BUILDER_BROWSER_PATH, 'utf8');
    const restoreDoc = async (doc) => {
      const env = createStrictMockFigmaEnv();
      const sb = { globalThis: {} };
      sb.globalThis = sb;
      vm.runInNewContext(builderSource, sb);
      const problems = [];
      const builder = sb.__figmaCodecBuild(env.figma, { notes: [], problems, stats: {} });
      const parts = codec.extractDesignCanvasParts(doc);
      const stage = env.figma.createFrame();
      const ctx = {};
      await builder.buildDependencies(parts.dependencies, stage, ctx);
      const builtRoot = await builder.buildNode(parts.roots[0], stage, ctx, false);
      return { env, problems, builtRoot };
    };

    const rKiwi = await restoreDoc(kiwiResolved);
    const rPlugin = await restoreDoc(pluginDoc);
    assert.deepEqual(rKiwi.problems, []);
    assert.deepEqual(rPlugin.problems, []);
    assert.deepEqual(rKiwi.booleanCalls, rPlugin.booleanCalls);
    assert.deepEqual(rKiwi.env.booleanCalls, ['EXCLUDE']);
    assert.deepEqual(rPlugin.env.booleanCalls, ['EXCLUDE']);
    assert.equal(rKiwi.builtRoot.effects[0].type, rPlugin.builtRoot.effects[0].type);
    assert.equal(rKiwi.builtRoot.fills[0].gradientStops.length, rPlugin.builtRoot.fills[0].gradientStops.length);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('Contract A: symbol overrides resolve multi-level guidPaths via overrideKey after nested swap', async () => {
  const env = createStrictMockFigmaEnv();
  const builderSource = readFileSync(codec.NODE_BUILDER_BROWSER_PATH, 'utf8');
  const sandbox = { globalThis: {} };
  sandbox.globalThis = sandbox;
  vm.runInNewContext(builderSource, sandbox);
  const notes = [];
  const builder = sandbox.__figmaCodecBuild(env.figma, { notes, stats: {} });
  const ctx = {};
  const geo = (x, y, w, h) => ({ transform: { m00: 1, m01: 0, m02: x, m10: 0, m11: 1, m12: y }, size: { x: w, y: h } });
  const glyphA = {
    id: '5:1', type: 'SYMBOL', name: 'Glyph=A', ...geo(0, 0, 128, 128),
    children: [{ id: '5:2', type: 'ROUNDED_RECTANGLE', name: 'Shape', ...geo(4, 4, 120, 120), overrideKey: { sessionID: 900, localID: 1 } }],
  };
  const glyphB = {
    id: '6:1', type: 'SYMBOL', name: 'Glyph=B', ...geo(0, 0, 128, 128),
    children: [{ id: '6:2', type: 'ROUNDED_RECTANGLE', name: 'Shape', ...geo(4, 4, 120, 120), overrideKey: { sessionID: 901, localID: 7 } }],
  };
  const button = {
    id: '7:1', type: 'SYMBOL', name: 'Button', ...geo(0, 0, 84, 84),
    children: [{
      id: '7:2', type: 'FRAME', name: 'Content', ...geo(15, 15, 54, 54),
      children: [{ id: '7:3', type: 'INSTANCE', name: 'Icon', componentId: '5:1', ...geo(0, 0, 54, 54) }],
    }],
  };
  const stage = env.figma.createFrame();
  await builder.buildDependencies([glyphA, glyphB, button], stage, ctx);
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
  const instSpec = {
    id: '8:1', type: 'INSTANCE', name: 'Switch Button', componentId: '7:1', ...geo(0, 0, 64, 64),
    symbolData: {
      symbolOverrides: [
        { guidPath: { guids: [{ sessionID: 7, localID: 2 }] }, size: { x: 41, y: 41 } },
        { guidPath: { guids: [{ sessionID: 7, localID: 3 }] }, size: { x: 41, y: 41 }, overriddenSymbolID: { sessionID: 6, localID: 1 } },
        {
          guidPath: { guids: [{ sessionID: 7, localID: 3 }, { sessionID: 901, localID: 7 }] },
          ...geo(1.5, 1.5, 38, 38),
          fillPaints: [{ type: 'SOLID', visible: true, opacity: 1, blendMode: 'NORMAL', color: { r: 1, g: 0, b: 0, a: 1 } }],
        },
      ],
    },
  };
  const btnMaster = ctx.createdComponents.get('7:1');
  const rawCreate = btnMaster.createInstance;
  btnMaster.createInstance = () => { const i = rawCreate(); enableSwap(i); return i; };
  const inst = await builder.buildNode(instSpec, stage, ctx, false);
  const icon = inst.children[0].children[0];
  assert.equal(icon.mainComponent, ctx.createdComponents.get('6:1'));
  assert.equal(icon.width, 41);
  const shape = icon.children[0];
  assert.equal(shape.width, 38);
  assert.equal(shape.x, 1.5);
  assert.equal(shape.fills[0].color.r, 1);
  assert.equal(notes.filter((n) => n.startsWith('unresolved symbol override')).length, 0, notes.join('\n'));
});

test('Contract A: resizing a vector-like override rescales its path data instead of clipping the master geometry', async () => {
  const env = createStrictMockFigmaEnv();
  const builderSource = readFileSync(codec.NODE_BUILDER_BROWSER_PATH, 'utf8');
  const sandbox = { globalThis: {} };
  sandbox.globalThis = sandbox;
  vm.runInNewContext(builderSource, sandbox);
  const builder = sandbox.__figmaCodecBuild(env.figma, { notes: [], stats: {} });
  const ctx = {};
  const glyph = {
    id: '5:1', type: 'SYMBOL', name: 'Glyph', transform: { m00: 1, m01: 0, m02: 0, m10: 0, m11: 1, m12: 0 }, size: { x: 128, y: 128 },
    children: [{
      id: '5:2', type: 'VECTOR', name: 'Union', transform: { m00: 1, m01: 0, m02: 4, m10: 0, m11: 1, m12: 4 },
      size: { x: 120, y: 120 }, fillPaints: [{ type: 'SOLID', color: { r: 1, g: 1, b: 1, a: 1 } }],
      vectorNetwork: {
        vertices: [{ x: 120, y: 0 }, { x: 0, y: 120 }, { x: 120, y: 120 }],
        segments: [{ start: 0, end: 1 }, { start: 1, end: 2 }, { start: 2, end: 0 }],
        regions: [{ windingRule: 'NONZERO', loops: [[0, 1, 2]] }],
      },
      fillGeometry: [{ path: 'M 120 0 L 0 120 L 120 120 Z', windingRule: 'NONZERO' }],
      overrideKey: { sessionID: 900, localID: 1 },
    }],
  };
  const stage = env.figma.createFrame();
  await builder.buildDependencies([glyph], stage, ctx);
  const instSpec = {
    id: '8:1', type: 'INSTANCE', name: 'Icon', componentId: '5:1',
    transform: { m00: 1, m01: 0, m02: 0, m10: 0, m11: 1, m12: 0 }, size: { x: 41, y: 41 },
    symbolData: { symbolOverrides: [{ guidPath: { guids: [{ sessionID: 900, localID: 1 }] }, size: { x: 38.57142639160156, y: 38.57142639160156 } }] },
  };
  const inst = await builder.buildNode(instSpec, stage, ctx, false);
  const vec = inst.children[0];
  assert.equal(vec.width, 38.57142639160156);
  assert.ok(Array.isArray(vec.vectorPaths) && vec.vectorPaths.length > 0);
  assert.match(vec.vectorPaths[0].data, /^M 38\.57/);
});

test('Contract B: loadRestoreBundle loads synthetic bundles cleanly and reports invalid/missing inputs', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'figma-codec-bundle-'));
  try {
    assert.equal(codec.loadRestoreBundle(join(tmp, 'missing')).ok, false);

    const fileKey = 'lib-a';
    mkdirSync(join(tmp, fileKey, 'images'), { recursive: true });
    writeFileSync(join(tmp, fileKey, 'images', 'img-hash-1.png'), Buffer.from([137, 80, 78, 71]));
    const doc = makeCanonicalDesignDoc();
    writeFileSync(join(tmp, fileKey, 'design.json'), JSON.stringify(doc, null, 2));
    writeFileSync(join(tmp, 'manifest.json'), JSON.stringify({
      schema: codec.RESTORE_BUNDLE_SCHEMA,
      sources: [{
        fileKey,
        name: 'Lib A',
        designPath: `${fileKey}/design.json`,
        components: [{ key: 'k1', fileKey, nodeId: '10:1', name: 'Action/Button', variants: [] }],
      }],
    }, null, 2));

    const loaded = codec.loadRestoreBundle(tmp);
    assert.equal(loaded.ok, true, JSON.stringify(loaded.errors));
    const src = loaded.bundle.sources[0];
    assert.equal(src.fileKey, fileKey);
    assert.equal(src.dependencies.length, 1);
    assert.equal(src.roots.length, 2);

    rmSync(join(tmp, fileKey, 'images', 'img-hash-1.png'));
    const missingImg = codec.loadRestoreBundle(tmp);
    assert.equal(missingImg.ok, false);
    assert.ok(missingImg.errors.some((e) => e.includes('missing referenced image')));
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});
