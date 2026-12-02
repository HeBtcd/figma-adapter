import {
  addError,
  expectArray,
  expectBoolean,
  expectEnum,
  expectObject,
  expectString,
  fieldPath,
  finishParse,
  isPlainObject,
  validateExactSchema,
  validateJsonValue,
} from './validate.mjs';

export const CUI_SCHEMA = 'cui/1';

export const CUI_NODE_KINDS = Object.freeze([
  'Box',
  'Stack',
  'Grid',
  'Text',
  'Vector',
  'Image',
  'Mask',
  'Scroll',
  'Component',
  'Instance',
  'Slot',
  'StateAxis',
]);

const CUI_KIND_SET = new Set(CUI_NODE_KINDS);

const VECTOR_TYPES = new Set([
  'VECTOR',
  'BOOLEAN_OPERATION',
  'LINE',
  'STAR',
  'REGULAR_POLYGON',
  'POLYGON',
  'ELLIPSE',
]);

const VECTOR_SHAPE_BY_TYPE = {
  VECTOR: 'path',
  BOOLEAN_OPERATION: 'boolean',
  LINE: 'line',
  STAR: 'star',
  REGULAR_POLYGON: 'polygon',
  POLYGON: 'polygon',
  ELLIPSE: 'ellipse',
};

const TYPE_BY_VECTOR_SHAPE = {
  path: 'VECTOR',
  boolean: 'BOOLEAN_OPERATION',
  line: 'LINE',
  star: 'STAR',
  polygon: 'REGULAR_POLYGON',
  ellipse: 'ELLIPSE',
};

const DEFAULT_FIGMA_TYPE_BY_KIND = {
  Box: 'FRAME',
  Stack: 'FRAME',
  Grid: 'FRAME',
  Text: 'TEXT',
  Vector: 'VECTOR',
  Image: 'ROUNDED_RECTANGLE',
  Mask: 'ROUNDED_RECTANGLE',
  Scroll: 'FRAME',
  Component: 'SYMBOL',
  Instance: 'INSTANCE',
  Slot: 'FRAME',
  StateAxis: 'COMPONENT_SET',
};

const MODELED_NODE_KEYS = new Set([
  'id', 'type', 'name', 'visible', 'locked', 'opacity', 'blendMode',
  'transform', 'size', 'horizontalConstraint', 'verticalConstraint', 'frameMaskDisabled',
  'stackMode', 'stackSpacing', 'stackPrimaryAlignItems', 'stackCounterAlignItems',
  'stackPrimarySizing', 'stackCounterSizing',
  'stackHorizontalPadding', 'stackVerticalPadding', 'stackPaddingRight', 'stackPaddingBottom',
  'layoutMode', 'layoutWrap', 'grid', 'gridColumnCount', 'gridRowCount', 'gridColumnGap', 'gridRowGap',
  'overflowDirection', 'scroll', 'slot',
  'fillPaints', 'strokePaints', 'effects',
  'strokeWeight', 'borderStrokeWeightsIndependent',
  'borderTopWeight', 'borderRightWeight', 'borderBottomWeight', 'borderLeftWeight',
  'strokeAlign', 'strokeJoin', 'strokeCap', 'dashPattern',
  'cornerRadius', 'rectangleCornerRadiiIndependent',
  'rectangleTopLeftCornerRadius', 'rectangleTopRightCornerRadius',
  'rectangleBottomLeftCornerRadius', 'rectangleBottomRightCornerRadius',
  'nineSlice', 'scale9Grid', 'slice9',
  'mask', 'maskType',
  'textData', 'characters', 'fontName', 'fontSize', 'lineHeight', 'letterSpacing',
  'textCase', 'textDecoration', 'textAlignHorizontal', 'textAlignVertical',
  'textAutoResize', 'paragraphSpacing', 'styledTextSegments',
  'vectorNetwork', 'fillGeometry', 'strokeGeometry', 'booleanOperation',
  'componentKey', 'componentId', 'symbolData', 'overrideKey', 'children',
]);

function cloneJson(value) {
  if (value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map(cloneJson);
  const out = {};
  for (const key of Object.keys(value)) {
    out[key] = cloneJson(value[key]);
  }
  return out;
}

function hasOwn(obj, key) {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

function isIdentityLinear(t) {
  return Number(t.m00) === 1 && Number(t.m01) === 0 && Number(t.m10) === 0 && Number(t.m11) === 1;
}

function liftUnit(u) {
  if (!isPlainObject(u)) return undefined;
  const unit = u.unit ?? u.units;
  if (!unit) return undefined;
  const out = { unit };
  if (u.value !== undefined) out.value = u.value;
  return out;
}

function lowerUnit(u) {
  if (!isPlainObject(u)) return undefined;
  const units = u.units ?? u.unit;
  if (!units) return undefined;
  const out = {};
  if (u.value !== undefined) out.value = u.value;
  out.units = units;
  return out;
}

function liftPaint(paint) {
  if (!isPlainObject(paint)) return paint;
  const out = { type: paint.type };
  if (paint.visible !== undefined) out.visible = paint.visible;
  if (paint.opacity !== undefined) out.opacity = paint.opacity;
  if (paint.blendMode !== undefined) out.blendMode = paint.blendMode;
  if (paint.color !== undefined) out.color = cloneJson(paint.color);
  if (paint.image !== undefined) out.image = cloneJson(paint.image);
  else if (paint.imageHash !== undefined) out.image = { hash: paint.imageHash };
  if (paint.imageScaleMode !== undefined) out.scaleMode = paint.imageScaleMode;
  else if (paint.scaleMode !== undefined) out.scaleMode = paint.scaleMode;
  if (paint.transform !== undefined) out.transform = cloneJson(paint.transform);
  else if (paint.imageTransform !== undefined) out.transform = cloneJson(paint.imageTransform);
  if (paint.gradientStops !== undefined) out.gradientStops = cloneJson(paint.gradientStops);
  if (paint.gradientTransform !== undefined) out.gradientTransform = cloneJson(paint.gradientTransform);
  return out;
}

function lowerPaint(paint) {
  if (!isPlainObject(paint)) return paint;
  const out = { type: paint.type };
  if (paint.visible !== undefined) out.visible = paint.visible;
  if (paint.opacity !== undefined) out.opacity = paint.opacity;
  if (paint.blendMode !== undefined) out.blendMode = paint.blendMode;
  if (paint.color !== undefined) out.color = cloneJson(paint.color);
  if (paint.type === 'IMAGE') {
    if (paint.image !== undefined) out.image = cloneJson(paint.image);
    else if (paint.imageHash !== undefined) out.image = { hash: paint.imageHash };
    if (paint.scaleMode !== undefined) out.imageScaleMode = paint.scaleMode;
    else if (paint.imageScaleMode !== undefined) out.imageScaleMode = paint.imageScaleMode;
    if (paint.transform !== undefined) out.transform = cloneJson(paint.transform);
    else if (paint.imageTransform !== undefined) out.transform = cloneJson(paint.imageTransform);
  }
  if (paint.gradientStops !== undefined) out.gradientStops = cloneJson(paint.gradientStops);
  if (paint.gradientTransform !== undefined) out.gradientTransform = cloneJson(paint.gradientTransform);
  return out;
}

function liftSizing(raw) {
  if (raw === 'RESIZE_TO_FIT_WITH_IMPLICIT_SIZE') return 'HUG';
  return raw;
}

function lowerSizing(val, rawWire) {
  if (rawWire && liftSizing(rawWire) === val) return rawWire;
  if (val === 'HUG') return 'RESIZE_TO_FIT_WITH_IMPLICIT_SIZE';
  return val;
}

function hasPrimaryImageFill(node) {
  const fills = Array.isArray(node.fillPaints) ? node.fillPaints : [];
  if (fills.length === 0) return false;
  const visibleImage = fills.some((p) => p?.type === 'IMAGE' && p.visible !== false);
  if (visibleImage) return true;
  return fills.every((p) => p?.type === 'IMAGE');
}

function parseVariantProps(name) {
  if (typeof name !== 'string' || !name.includes('=')) return undefined;
  const parts = name.split(',').map((s) => s.trim()).filter(Boolean);
  if (parts.length === 0) return undefined;
  const props = {};
  for (const part of parts) {
    const eq = part.indexOf('=');
    if (eq <= 0) return undefined;
    const key = part.slice(0, eq).trim();
    const val = part.slice(eq + 1).trim();
    if (!key) return undefined;
    props[key] = val;
  }
  return props;
}

function collectStateAxes(children) {
  const axisMap = new Map();
  for (const child of children) {
    const vp = child.component?.variantProps;
    if (!vp) continue;
    for (const [axis, val] of Object.entries(vp)) {
      if (!axisMap.has(axis)) axisMap.set(axis, new Set());
      axisMap.get(axis).add(val);
    }
  }
  return Array.from(axisMap.entries()).map(([name, values]) => ({
    name,
    values: Array.from(values),
  }));
}

function classifyFigmaNodeKind(node) {
  const type = node.type;
  if (type === 'COMPONENT_SET') return 'StateAxis';
  if (type === 'SYMBOL' || type === 'COMPONENT') return 'Component';
  if (type === 'INSTANCE') return 'Instance';
  if (type === 'TEXT') return 'Text';
  if (node.mask === true) return 'Mask';
  if (node.slot !== undefined || /^(?:slot:|\[slot\])/i.test(String(node.name ?? ''))) return 'Slot';
  if (VECTOR_TYPES.has(type)) return 'Vector';
  if ((typeof node.overflowDirection === 'string' && node.overflowDirection !== 'NONE') || isPlainObject(node.scroll)) {
    return 'Scroll';
  }
  if (node.stackMode === 'GRID' || node.layoutMode === 'GRID' || node.layoutWrap === 'WRAP' || isPlainObject(node.grid)) {
    return 'Grid';
  }
  if (
    node.stackMode === 'HORIZONTAL' ||
    node.stackMode === 'VERTICAL' ||
    node.layoutMode === 'HORIZONTAL' ||
    node.layoutMode === 'VERTICAL'
  ) {
    return 'Stack';
  }
  const hasChildren = Array.isArray(node.children) && node.children.length > 0;
  if (!hasChildren && ['ROUNDED_RECTANGLE', 'RECTANGLE', 'FRAME'].includes(type) && hasPrimaryImageFill(node)) {
    return 'Image';
  }
  return 'Box';
}

function liftRichText(raw) {
  const hasText =
    raw.textData !== undefined ||
    raw.characters !== undefined ||
    raw.fontName !== undefined ||
    raw.fontSize !== undefined ||
    raw.lineHeight !== undefined ||
    raw.letterSpacing !== undefined ||
    raw.textCase !== undefined ||
    raw.textDecoration !== undefined ||
    raw.textAlignHorizontal !== undefined ||
    raw.textAlignVertical !== undefined ||
    raw.textAutoResize !== undefined ||
    raw.paragraphSpacing !== undefined ||
    raw.styledTextSegments !== undefined;
  if (!hasText) return undefined;

  const rt = {};
  if (raw.textData !== undefined || raw.characters !== undefined) {
    rt.characters = String(raw.textData?.characters ?? raw.characters ?? '');
    if (Array.isArray(raw.textData?.lines)) rt.lines = cloneJson(raw.textData.lines);
  }
  if (raw.fontName !== undefined) rt.font = cloneJson(raw.fontName);
  if (raw.fontSize !== undefined) rt.fontSize = raw.fontSize;
  const lh = liftUnit(raw.lineHeight);
  if (lh) rt.lineHeight = lh;
  const ls = liftUnit(raw.letterSpacing);
  if (ls) rt.letterSpacing = ls;
  if (raw.textCase !== undefined) rt.textCase = raw.textCase;
  if (raw.textDecoration !== undefined) rt.textDecoration = raw.textDecoration;
  if (raw.textAlignHorizontal !== undefined) rt.alignHorizontal = raw.textAlignHorizontal;
  if (raw.textAlignVertical !== undefined) rt.alignVertical = raw.textAlignVertical;
  if (raw.textAutoResize !== undefined) rt.autoResize = raw.textAutoResize;
  if (raw.paragraphSpacing !== undefined) rt.paragraphSpacing = raw.paragraphSpacing;
  if (Array.isArray(raw.styledTextSegments)) {
    rt.segments = raw.styledTextSegments.map((seg) => {
      const out = { start: seg.start, end: seg.end };
      if (seg.fontName !== undefined) out.font = cloneJson(seg.fontName);
      if (seg.fontSize !== undefined) out.fontSize = seg.fontSize;
      const segLh = liftUnit(seg.lineHeight);
      if (segLh) out.lineHeight = segLh;
      const segLs = liftUnit(seg.letterSpacing);
      if (segLs) out.letterSpacing = segLs;
      if (seg.textCase !== undefined) out.textCase = seg.textCase;
      if (seg.textDecoration !== undefined) out.textDecoration = seg.textDecoration;
      if (Array.isArray(seg.fills)) out.fills = seg.fills.map(liftPaint);
      return out;
    });
  }
  return rt;
}

function lowerRichText(rt, out, presentSet) {
  if (!isPlainObject(rt)) return;
  if (rt.characters !== undefined) {
    if (!presentSet || presentSet.has('textData')) {
      out.textData = {
        characters: String(rt.characters),
        ...(Array.isArray(rt.lines)
          ? { lines: cloneJson(rt.lines) }
          : presentSet
            ? {}
            : {
                lines: String(rt.characters).split('\n').map(() => ({
                  lineType: 'PLAIN',
                  styleId: 0,
                  indentationLevel: 0,
                  sourceDirectionality: 'AUTO',
                  listStartOffset: 0,
                  isFirstLineOfList: false,
                })),
              }),
      };
    } else if (presentSet.has('characters')) {
      out.characters = String(rt.characters);
    }
  }
  if (rt.font !== undefined) out.fontName = cloneJson(rt.font);
  if (rt.fontSize !== undefined) out.fontSize = rt.fontSize;
  const ls = lowerUnit(rt.letterSpacing);
  if (ls) out.letterSpacing = ls;
  const lh = lowerUnit(rt.lineHeight);
  if (lh) out.lineHeight = lh;
  if (rt.textCase !== undefined) out.textCase = rt.textCase;
  if (rt.textDecoration !== undefined) out.textDecoration = rt.textDecoration;
  if (rt.alignHorizontal !== undefined) out.textAlignHorizontal = rt.alignHorizontal;
  if (rt.alignVertical !== undefined) out.textAlignVertical = rt.alignVertical;
  if (rt.autoResize !== undefined) out.textAutoResize = rt.autoResize;
  if (rt.paragraphSpacing !== undefined) out.paragraphSpacing = rt.paragraphSpacing;
  if (Array.isArray(rt.segments)) {
    out.styledTextSegments = rt.segments.map((seg) => {
      const outSeg = { start: seg.start, end: seg.end };
      if (seg.font !== undefined) outSeg.fontName = cloneJson(seg.font);
      if (seg.fontSize !== undefined) outSeg.fontSize = seg.fontSize;
      const segLh = lowerUnit(seg.lineHeight);
      if (segLh) outSeg.lineHeight = segLh;
      const segLs = lowerUnit(seg.letterSpacing);
      if (segLs) outSeg.letterSpacing = segLs;
      if (seg.textCase !== undefined) outSeg.textCase = seg.textCase;
      if (seg.textDecoration !== undefined) outSeg.textDecoration = seg.textDecoration;
      if (Array.isArray(seg.fills)) outSeg.fills = seg.fills.map(lowerPaint);
      return outSeg;
    });
  }
}

function liftNineSlice(raw) {
  const src = raw.nineSlice ?? raw.scale9Grid ?? raw.slice9;
  if (!isPlainObject(src)) return { nineSlice: undefined, key: undefined };
  const key = raw.nineSlice !== undefined ? 'nineSlice' : raw.scale9Grid !== undefined ? 'scale9Grid' : 'slice9';
  const out = {
    left: Number(src.left ?? 0),
    right: Number(src.right ?? 0),
    top: Number(src.top ?? 0),
    bottom: Number(src.bottom ?? 0),
  };
  if (src.centerMode !== undefined) out.centerMode = src.centerMode;
  return { nineSlice: out, key };
}

function liftNodeAttributes(raw) {
  const layout = {};
  if (isPlainObject(raw.transform)) {
    layout.x = raw.transform.m02;
    layout.y = raw.transform.m12;
    if (!isIdentityLinear(raw.transform)) {
      layout.matrix = {
        m00: raw.transform.m00,
        m01: raw.transform.m01,
        m10: raw.transform.m10,
        m11: raw.transform.m11,
      };
    }
  }
  if (isPlainObject(raw.size)) {
    layout.width = raw.size.x;
    layout.height = raw.size.y;
  }
  if (raw.horizontalConstraint !== undefined || raw.verticalConstraint !== undefined) {
    layout.constraints = {};
    if (raw.horizontalConstraint !== undefined) layout.constraints.horizontal = raw.horizontalConstraint;
    if (raw.verticalConstraint !== undefined) layout.constraints.vertical = raw.verticalConstraint;
  }
  if (raw.frameMaskDisabled !== undefined) {
    layout.clipsContent = !raw.frameMaskDisabled;
  }
  const stackMode = raw.stackMode ?? (raw.layoutMode && raw.layoutMode !== 'NONE' ? raw.layoutMode : undefined);
  if (stackMode !== undefined) layout.mode = stackMode;
  if (raw.stackSpacing !== undefined) layout.spacing = raw.stackSpacing;
  if (raw.stackPrimaryAlignItems !== undefined) layout.primaryAlign = raw.stackPrimaryAlignItems;
  if (raw.stackCounterAlignItems !== undefined) layout.counterAlign = raw.stackCounterAlignItems;
  if (raw.stackPrimarySizing !== undefined) layout.primarySizing = liftSizing(raw.stackPrimarySizing);
  if (raw.stackCounterSizing !== undefined) layout.counterSizing = liftSizing(raw.stackCounterSizing);
  if (
    raw.stackHorizontalPadding !== undefined ||
    raw.stackVerticalPadding !== undefined ||
    raw.stackPaddingRight !== undefined ||
    raw.stackPaddingBottom !== undefined
  ) {
    layout.padding = {
      top: raw.stackVerticalPadding ?? 0,
      right: raw.stackPaddingRight ?? raw.stackHorizontalPadding ?? 0,
      bottom: raw.stackPaddingBottom ?? raw.stackVerticalPadding ?? 0,
      left: raw.stackHorizontalPadding ?? 0,
    };
  }
  if (raw.layoutWrap !== undefined) layout.wrap = raw.layoutWrap;
  if (
    raw.gridColumnCount !== undefined ||
    raw.gridRowCount !== undefined ||
    raw.gridColumnGap !== undefined ||
    raw.gridRowGap !== undefined ||
    isPlainObject(raw.grid)
  ) {
    layout.grid = {
      ...(isPlainObject(raw.grid) ? cloneJson(raw.grid) : {}),
      ...(raw.gridColumnCount !== undefined ? { columns: raw.gridColumnCount } : {}),
      ...(raw.gridRowCount !== undefined ? { rows: raw.gridRowCount } : {}),
      ...(raw.gridColumnGap !== undefined ? { columnGap: raw.gridColumnGap } : {}),
      ...(raw.gridRowGap !== undefined ? { rowGap: raw.gridRowGap } : {}),
    };
  }

  const style = {};
  if (raw.opacity !== undefined) style.opacity = raw.opacity;
  if (raw.blendMode !== undefined) style.blendMode = raw.blendMode;
  if (raw.rectangleCornerRadiiIndependent) {
    style.cornerRadius = {
      topLeft: raw.rectangleTopLeftCornerRadius ?? 0,
      topRight: raw.rectangleTopRightCornerRadius ?? 0,
      bottomRight: raw.rectangleBottomRightCornerRadius ?? 0,
      bottomLeft: raw.rectangleBottomLeftCornerRadius ?? 0,
    };
  } else if (raw.cornerRadius !== undefined) {
    style.cornerRadius = raw.cornerRadius;
  } else if (
    raw.rectangleTopLeftCornerRadius !== undefined ||
    raw.rectangleTopRightCornerRadius !== undefined ||
    raw.rectangleBottomRightCornerRadius !== undefined ||
    raw.rectangleBottomLeftCornerRadius !== undefined
  ) {
    style.cornerRadius = {
      topLeft: raw.rectangleTopLeftCornerRadius ?? 0,
      topRight: raw.rectangleTopRightCornerRadius ?? 0,
      bottomRight: raw.rectangleBottomRightCornerRadius ?? 0,
      bottomLeft: raw.rectangleBottomLeftCornerRadius ?? 0,
    };
  }

  const stroke = {};
  if (raw.borderStrokeWeightsIndependent) {
    stroke.weights = {
      top: raw.borderTopWeight ?? 0,
      right: raw.borderRightWeight ?? 0,
      bottom: raw.borderBottomWeight ?? 0,
      left: raw.borderLeftWeight ?? 0,
    };
  } else if (raw.strokeWeight !== undefined) {
    stroke.weight = raw.strokeWeight;
  }
  if (raw.strokeAlign !== undefined) stroke.align = raw.strokeAlign;
  if (raw.strokeJoin !== undefined) stroke.join = raw.strokeJoin;
  if (raw.strokeCap !== undefined) stroke.cap = raw.strokeCap;
  if (Array.isArray(raw.dashPattern)) stroke.dashPattern = cloneJson(raw.dashPattern);
  if (Object.keys(stroke).length > 0) style.stroke = stroke;
  if (Array.isArray(raw.effects)) style.effects = cloneJson(raw.effects);

  const paints = {};
  if (Array.isArray(raw.fillPaints)) paints.fills = raw.fillPaints.map(liftPaint);
  if (Array.isArray(raw.strokePaints)) paints.strokes = raw.strokePaints.map(liftPaint);

  const { nineSlice, key: nineSliceKey } = liftNineSlice(raw);
  const richText = liftRichText(raw);

  const hasVector =
    VECTOR_TYPES.has(raw.type) ||
    raw.vectorNetwork !== undefined ||
    raw.fillGeometry !== undefined ||
    raw.strokeGeometry !== undefined ||
    raw.booleanOperation !== undefined;
  let vector;
  if (hasVector) {
    vector = {};
    if (VECTOR_SHAPE_BY_TYPE[raw.type]) vector.shape = VECTOR_SHAPE_BY_TYPE[raw.type];
    if (raw.booleanOperation !== undefined) vector.booleanOperation = raw.booleanOperation;
    if (raw.fillGeometry !== undefined) vector.fillGeometry = cloneJson(raw.fillGeometry);
    if (raw.strokeGeometry !== undefined) vector.strokeGeometry = cloneJson(raw.strokeGeometry);
    if (raw.vectorNetwork !== undefined) vector.vectorNetwork = cloneJson(raw.vectorNetwork);
  }

  const mask = raw.mask === true
    ? { enabled: true, ...(raw.maskType !== undefined ? { maskType: raw.maskType } : {}) }
    : undefined;

  const extra = {};
  for (const key of Object.keys(raw)) {
    if (!MODELED_NODE_KEYS.has(key)) extra[key] = cloneJson(raw[key]);
  }

  const wire = {
    present: Object.keys(raw).filter((k) => MODELED_NODE_KEYS.has(k)),
  };
  if (raw.type !== undefined) wire.type = raw.type;
  if (raw.stackPrimarySizing !== undefined && raw.stackPrimarySizing !== liftSizing(raw.stackPrimarySizing)) {
    wire.stackPrimarySizing = raw.stackPrimarySizing;
  }
  if (raw.stackCounterSizing !== undefined && raw.stackCounterSizing !== liftSizing(raw.stackCounterSizing)) {
    wire.stackCounterSizing = raw.stackCounterSizing;
  }
  if (raw.layoutMode !== undefined && raw.stackMode === undefined) wire.usesLayoutMode = true;
  if (nineSliceKey && nineSliceKey !== 'nineSlice') wire.nineSliceKey = nineSliceKey;
  if (Object.keys(extra).length > 0) wire.extra = extra;

  return { layout, style, paints, nineSlice, richText, vector, mask, wire };
}

function lowerNodeAttributes(cuiNode, out) {
  const wire = isPlainObject(cuiNode._wire) ? cuiNode._wire : null;
  const presentSet = Array.isArray(wire?.present) ? new Set(wire.present) : null;
  const layout = isPlainObject(cuiNode.layout) ? cuiNode.layout : {};
  const style = isPlainObject(cuiNode.style) ? cuiNode.style : {};
  const paints = isPlainObject(cuiNode.paints) ? cuiNode.paints : {};

  if (layout.x !== undefined || layout.y !== undefined || isPlainObject(layout.matrix)) {
    const m = layout.matrix ?? {};
    out.transform = {
      m00: m.m00 ?? 1,
      m01: m.m01 ?? 0,
      m02: layout.x ?? 0,
      m10: m.m10 ?? 0,
      m11: m.m11 ?? 1,
      m12: layout.y ?? 0,
    };
  }
  if (layout.width !== undefined || layout.height !== undefined) {
    out.size = { x: layout.width ?? 0, y: layout.height ?? 0 };
  }

  if (style.opacity !== undefined) out.opacity = style.opacity;
  if (style.blendMode !== undefined) out.blendMode = style.blendMode;
  if (cuiNode.visible !== undefined && (!presentSet || presentSet.has('visible'))) {
    out.visible = Boolean(cuiNode.visible);
  }
  if (cuiNode.locked === true) out.locked = true;

  if (Array.isArray(paints.fills)) {
    out.fillPaints = paints.fills.map(lowerPaint);
  } else if (cuiNode.kind === 'Image' && isPlainObject(cuiNode.image) && cuiNode.image.hash) {
    out.fillPaints = [{
      type: 'IMAGE',
      visible: true,
      opacity: 1,
      blendMode: 'NORMAL',
      image: { hash: cuiNode.image.hash },
      imageScaleMode: cuiNode.image.scaleMode ?? 'FILL',
      ...(cuiNode.image.transform ? { transform: cloneJson(cuiNode.image.transform) } : {}),
    }];
  }

  if (Array.isArray(paints.strokes)) {
    out.strokePaints = paints.strokes.map(lowerPaint);
  }

  if (isPlainObject(style.stroke)) {
    const s = style.stroke;
    if (isPlainObject(s.weights)) {
      out.borderStrokeWeightsIndependent = true;
      out.borderTopWeight = s.weights.top ?? 0;
      out.borderBottomWeight = s.weights.bottom ?? 0;
      out.borderLeftWeight = s.weights.left ?? 0;
      out.borderRightWeight = s.weights.right ?? 0;
    } else if (s.weight !== undefined) {
      out.strokeWeight = s.weight;
    }
    if (s.align !== undefined) out.strokeAlign = s.align;
    if (s.join !== undefined) out.strokeJoin = s.join;
    if (s.cap !== undefined) out.strokeCap = s.cap;
    if (Array.isArray(s.dashPattern)) out.dashPattern = cloneJson(s.dashPattern);
  }

  if (Array.isArray(style.effects)) {
    out.effects = cloneJson(style.effects);
  }

  if (isPlainObject(style.cornerRadius)) {
    if (!presentSet || presentSet.has('rectangleCornerRadiiIndependent')) {
      out.rectangleCornerRadiiIndependent = true;
    }
    out.rectangleTopLeftCornerRadius = style.cornerRadius.topLeft ?? 0;
    out.rectangleTopRightCornerRadius = style.cornerRadius.topRight ?? 0;
    out.rectangleBottomLeftCornerRadius = style.cornerRadius.bottomLeft ?? 0;
    out.rectangleBottomRightCornerRadius = style.cornerRadius.bottomRight ?? 0;
  } else if (typeof style.cornerRadius === 'number') {
    out.cornerRadius = style.cornerRadius;
    if (presentSet?.has('rectangleTopLeftCornerRadius')) out.rectangleTopLeftCornerRadius = style.cornerRadius;
    if (presentSet?.has('rectangleTopRightCornerRadius')) out.rectangleTopRightCornerRadius = style.cornerRadius;
    if (presentSet?.has('rectangleBottomLeftCornerRadius')) out.rectangleBottomLeftCornerRadius = style.cornerRadius;
    if (presentSet?.has('rectangleBottomRightCornerRadius')) out.rectangleBottomRightCornerRadius = style.cornerRadius;
  }

  if (isPlainObject(layout.constraints)) {
    if (layout.constraints.horizontal !== undefined) out.horizontalConstraint = layout.constraints.horizontal;
    if (layout.constraints.vertical !== undefined) out.verticalConstraint = layout.constraints.vertical;
  }

  if (layout.clipsContent !== undefined && (!presentSet || presentSet.has('frameMaskDisabled'))) {
    out.frameMaskDisabled = !layout.clipsContent;
  }

  if (isPlainObject(cuiNode.mask) && cuiNode.mask.enabled) {
    out.mask = true;
    if (cuiNode.mask.maskType !== undefined) out.maskType = cuiNode.mask.maskType;
  } else if (presentSet?.has('mask')) {
    out.mask = false;
  }

  if (layout.mode !== undefined) {
    if (wire?.usesLayoutMode) out.layoutMode = layout.mode;
    else out.stackMode = layout.mode;
  }
  if (layout.spacing !== undefined) out.stackSpacing = layout.spacing;
  if (layout.primaryAlign !== undefined) out.stackPrimaryAlignItems = layout.primaryAlign;
  if (layout.counterAlign !== undefined) out.stackCounterAlignItems = layout.counterAlign;
  if (layout.primarySizing !== undefined) out.stackPrimarySizing = lowerSizing(layout.primarySizing, wire?.stackPrimarySizing);
  if (layout.counterSizing !== undefined) out.stackCounterSizing = lowerSizing(layout.counterSizing, wire?.stackCounterSizing);

  if (isPlainObject(layout.padding)) {
    if (!presentSet || presentSet.has('stackHorizontalPadding')) out.stackHorizontalPadding = layout.padding.left ?? 0;
    if (!presentSet || presentSet.has('stackVerticalPadding')) out.stackVerticalPadding = layout.padding.top ?? 0;
    if (!presentSet || presentSet.has('stackPaddingBottom')) out.stackPaddingBottom = layout.padding.bottom ?? 0;
    if (!presentSet || presentSet.has('stackPaddingRight')) out.stackPaddingRight = layout.padding.right ?? 0;
  }
  if (layout.wrap !== undefined) out.layoutWrap = layout.wrap;
  if (isPlainObject(layout.grid)) {
    if (layout.grid.columns !== undefined && (!presentSet || presentSet.has('gridColumnCount'))) {
      out.gridColumnCount = layout.grid.columns;
    }
    if (layout.grid.rows !== undefined && (!presentSet || presentSet.has('gridRowCount'))) {
      out.gridRowCount = layout.grid.rows;
    }
    if (layout.grid.columnGap !== undefined && (!presentSet || presentSet.has('gridColumnGap'))) {
      out.gridColumnGap = layout.grid.columnGap;
    }
    if (layout.grid.rowGap !== undefined && (!presentSet || presentSet.has('gridRowGap'))) {
      out.gridRowGap = layout.grid.rowGap;
    }
    if (presentSet?.has('grid')) {
      const cleanGrid = { ...layout.grid };
      delete cleanGrid.columns;
      delete cleanGrid.rows;
      delete cleanGrid.columnGap;
      delete cleanGrid.rowGap;
      if (Object.keys(cleanGrid).length > 0) out.grid = cleanGrid;
    }
  }

  if (isPlainObject(cuiNode.nineSlice)) {
    const k = wire?.nineSliceKey ?? 'nineSlice';
    out[k] = cloneJson(cuiNode.nineSlice);
  }

  if (isPlainObject(cuiNode.scroll)) {
    if (presentSet?.has('scroll')) {
      out.scroll = cloneJson(cuiNode.scroll);
    } else if (cuiNode.scroll.direction !== undefined) {
      out.overflowDirection = cuiNode.scroll.direction;
    }
    if (out.frameMaskDisabled === undefined && cuiNode.scroll.clipsContent !== undefined) {
      out.frameMaskDisabled = !cuiNode.scroll.clipsContent;
    }
  }

  if (isPlainObject(cuiNode.slot) && (!presentSet || presentSet.has('slot'))) {
    if (!presentSet || presentSet.has('slot')) {
      if (presentSet?.has('slot') || !/^(?:slot:|\[slot\])/i.test(String(cuiNode.name ?? ''))) {
        out.slot = cloneJson(cuiNode.slot);
      }
    }
  }

  lowerRichText(cuiNode.richText, out, presentSet);

  if (isPlainObject(cuiNode.vector)) {
    if (cuiNode.vector.fillGeometry !== undefined) out.fillGeometry = cloneJson(cuiNode.vector.fillGeometry);
    if (cuiNode.vector.strokeGeometry !== undefined) out.strokeGeometry = cloneJson(cuiNode.vector.strokeGeometry);
    if (cuiNode.vector.vectorNetwork !== undefined) out.vectorNetwork = cloneJson(cuiNode.vector.vectorNetwork);
    if (cuiNode.vector.booleanOperation !== undefined) out.booleanOperation = cuiNode.vector.booleanOperation;
  }

  if (isPlainObject(wire?.extra)) {
    for (const [key, val] of Object.entries(wire.extra)) {
      out[key] = cloneJson(val);
    }
  }
}

function liftOverride(rawOv) {
  const { guidPath, overriddenSymbolID, ...rest } = rawOv;
  const attrs = liftNodeAttributes(rest);
  const out = {
    guidPath: cloneJson(guidPath),
  };
  if (rest.name !== undefined) out.name = rest.name;
  if (rest.visible !== undefined) out.visible = rest.visible;
  if (rest.locked === true) out.locked = true;
  if (overriddenSymbolID !== undefined) out.overriddenSymbolId = cloneJson(overriddenSymbolID);
  if (Object.keys(attrs.layout).length > 0) out.layout = attrs.layout;
  if (Object.keys(attrs.style).length > 0) out.style = attrs.style;
  if (Object.keys(attrs.paints).length > 0) out.paints = attrs.paints;
  if (attrs.nineSlice) out.nineSlice = attrs.nineSlice;
  if (attrs.richText) out.richText = attrs.richText;
  if (attrs.vector) out.vector = attrs.vector;
  if (attrs.mask) out.mask = attrs.mask;
  if (Object.keys(attrs.wire).length > 0) out._wire = attrs.wire;
  return out;
}

function lowerOverride(cuiOv) {
  const out = {
    guidPath: cloneJson(cuiOv.guidPath),
  };
  if (cuiOv.name !== undefined) out.name = cuiOv.name;
  lowerNodeAttributes(cuiOv, out);
  if (cuiOv.overriddenSymbolId !== undefined) {
    out.overriddenSymbolID = cloneJson(cuiOv.overriddenSymbolId);
  }
  return out;
}

function liftNode(raw) {
  const kind = classifyFigmaNodeKind(raw);
  const attrs = liftNodeAttributes(raw);
  const children = Array.isArray(raw.children) ? raw.children.map(liftNode) : [];

  const node = {
    id: String(raw.id),
    kind,
    name: String(raw.name ?? ''),
    visible: raw.visible !== false,
  };
  if (raw.locked === true) node.locked = true;
  if (Object.keys(attrs.layout).length > 0) node.layout = attrs.layout;
  if (Object.keys(attrs.style).length > 0) node.style = attrs.style;
  if (Object.keys(attrs.paints).length > 0) node.paints = attrs.paints;
  if (attrs.nineSlice) node.nineSlice = attrs.nineSlice;
  if (attrs.richText) node.richText = attrs.richText;
  if (attrs.vector) node.vector = attrs.vector;

  if (kind === 'Image') {
    const imgPaint = (raw.fillPaints ?? []).find((p) => p?.type === 'IMAGE');
    if (imgPaint) {
      node.image = {
        hash: imgPaint.image?.hash ?? imgPaint.imageHash ?? null,
        scaleMode: imgPaint.imageScaleMode ?? imgPaint.scaleMode ?? 'FILL',
        ...(imgPaint.transform ? { transform: cloneJson(imgPaint.transform) } : {}),
      };
    }
  }

  if (attrs.mask) node.mask = attrs.mask;

  if (kind === 'Scroll') {
    node.scroll = {
      direction: raw.overflowDirection ?? raw.scroll?.direction ?? 'VERTICAL',
      clipsContent: raw.frameMaskDisabled !== undefined ? !raw.frameMaskDisabled : (raw.scroll?.clipsContent ?? true),
    };
  }

  if (kind === 'Component') {
    const comp = {};
    if (raw.componentKey !== undefined) comp.key = raw.componentKey;
    const variantProps = parseVariantProps(raw.name);
    if (variantProps) comp.variantProps = variantProps;
    if (Object.keys(comp).length > 0) node.component = comp;
  }

  if (kind === 'Instance') {
    const inst = { componentId: raw.componentId };
    if (raw.componentKey !== undefined) inst.componentKey = raw.componentKey;
    if (Array.isArray(raw.symbolData?.symbolOverrides)) {
      inst.overrides = raw.symbolData.symbolOverrides.map(liftOverride);
    }
    node.instance = inst;
  }

  if (kind === 'Slot') {
    node.slot = isPlainObject(raw.slot)
      ? cloneJson(raw.slot)
      : { name: String(raw.name ?? '').replace(/^(?:slot:|\[slot\])\s*/i, '') || 'slot' };
  }

  if (kind === 'StateAxis') {
    node.stateAxes = { axes: collectStateAxes(children) };
  }

  if (raw.overrideKey !== undefined) node.overrideKey = cloneJson(raw.overrideKey);
  node.children = children;
  if (Object.keys(attrs.wire).length > 0) node._wire = attrs.wire;
  return node;
}

function resolveLoweredFigmaType(cuiNode) {
  if (cuiNode._wire?.type) return cuiNode._wire.type;
  if (cuiNode.kind === 'Vector' && cuiNode.vector?.shape && TYPE_BY_VECTOR_SHAPE[cuiNode.vector.shape]) {
    return TYPE_BY_VECTOR_SHAPE[cuiNode.vector.shape];
  }
  return DEFAULT_FIGMA_TYPE_BY_KIND[cuiNode.kind] ?? 'FRAME';
}

function lowerNode(cuiNode) {
  const wire = isPlainObject(cuiNode._wire) ? cuiNode._wire : null;
  const presentSet = Array.isArray(wire?.present) ? new Set(wire.present) : null;

  let name = cuiNode.name ?? '';
  if (!name && cuiNode.kind === 'Component' && isPlainObject(cuiNode.component?.variantProps)) {
    name = Object.entries(cuiNode.component.variantProps).map(([k, v]) => `${k}=${v}`).join(', ');
  }

  const out = {
    id: cuiNode.id,
    type: resolveLoweredFigmaType(cuiNode),
    name,
  };

  lowerNodeAttributes(cuiNode, out);

  if (cuiNode.kind === 'Component' && isPlainObject(cuiNode.component)) {
    if (cuiNode.component.key !== undefined) out.componentKey = cuiNode.component.key;
  }

  if (cuiNode.kind === 'Instance' && isPlainObject(cuiNode.instance)) {
    out.componentId = cuiNode.instance.componentId;
    if (cuiNode.instance.componentKey !== undefined) out.componentKey = cuiNode.instance.componentKey;
    if (Array.isArray(cuiNode.instance.overrides)) {
      out.symbolData = {
        symbolOverrides: cuiNode.instance.overrides.map(lowerOverride),
      };
    }
  }

  if (cuiNode.overrideKey !== undefined) {
    out.overrideKey = cloneJson(cuiNode.overrideKey);
  }

  const children = Array.isArray(cuiNode.children) ? cuiNode.children : [];
  if (children.length > 0 || presentSet?.has('children')) {
    out.children = children.map(lowerNode);
  }

  return out;
}

/**
 * Lift a figma-adapter design.json document into the Tier-2 Canonical UI IR (cui/1).
 * Pure function: zero I/O, zero mutation of the input document.
 */
export function liftDesignToCui(designDoc) {
  if (!isPlainObject(designDoc) || !isPlainObject(designDoc.document) || !Array.isArray(designDoc.document.children)) {
    throw new Error('liftDesignToCui: expected design.json document with document.children');
  }

  const pages = designDoc.document.children.map((canvas) => {
    const page = {
      id: String(canvas.id),
      name: String(canvas.name ?? ''),
      ...(canvas.id === '0:dependencies' ? { role: 'dependencies' } : {}),
      children: (Array.isArray(canvas.children) ? canvas.children : []).map(liftNode),
    };
    const extra = {};
    for (const key of Object.keys(canvas)) {
      if (key !== 'id' && key !== 'type' && key !== 'name' && key !== 'children') {
        extra[key] = cloneJson(canvas[key]);
      }
    }
    if ((canvas.type && canvas.type !== 'CANVAS') || Object.keys(extra).length > 0) {
      page._wire = {
        ...(canvas.type && canvas.type !== 'CANVAS' ? { type: canvas.type } : {}),
        ...(Object.keys(extra).length > 0 ? { extra } : {}),
      };
    }
    return page;
  });

  const cui = {
    schema: CUI_SCHEMA,
    name: String(designDoc.name ?? designDoc.document.name ?? 'Untitled'),
    documentId: String(designDoc.document.id ?? '0:0'),
    documentName: String(designDoc.document.name ?? designDoc.name ?? 'Untitled'),
    pages,
  };

  if (designDoc.images !== undefined) cui.images = cloneJson(designDoc.images);
  if (designDoc.rasters !== undefined) cui.rasters = cloneJson(designDoc.rasters);
  if (designDoc._origin !== undefined) cui.origin = cloneJson(designDoc._origin);
  if (designDoc._losses !== undefined) cui.losses = cloneJson(designDoc._losses);

  const topKnown = new Set(['name', 'document', 'images', 'rasters', '_origin', '_losses']);
  const topExtra = {};
  for (const key of Object.keys(designDoc)) {
    if (!topKnown.has(key)) topExtra[key] = cloneJson(designDoc[key]);
  }
  const docKnown = new Set(['id', 'type', 'name', 'children']);
  const docExtra = {};
  for (const key of Object.keys(designDoc.document)) {
    if (!docKnown.has(key)) docExtra[key] = cloneJson(designDoc.document[key]);
  }
  if (Object.keys(topExtra).length > 0 || Object.keys(docExtra).length > 0 || designDoc.document.type !== 'DOCUMENT') {
    cui._wire = {
      ...(designDoc.document.type !== 'DOCUMENT' ? { documentType: designDoc.document.type } : {}),
      ...(Object.keys(topExtra).length > 0 ? { topExtra } : {}),
      ...(Object.keys(docExtra).length > 0 ? { docExtra } : {}),
    };
  }

  return cui;
}

/**
 * Lower a Tier-2 Canonical UI IR (cui/1) document back into a figma-adapter design.json document.
 * Pure function: zero I/O, zero mutation of the input document.
 */
export function lowerCuiToDesign(cuiDoc) {
  const parsed = parseCuiDoc(cuiDoc);
  if (!parsed.ok) {
    throw new Error(`lowerCuiToDesign: invalid cui/1 document: ${parsed.errors.join('; ')}`);
  }

  const canvases = cuiDoc.pages.map((page) => {
    const canvas = {
      id: page.id,
      type: page._wire?.type ?? 'CANVAS',
      name: page.name,
      children: (page.children ?? []).map(lowerNode),
    };
    if (isPlainObject(page._wire?.extra)) {
      for (const [key, val] of Object.entries(page._wire.extra)) {
        canvas[key] = cloneJson(val);
      }
    }
    return canvas;
  });

  const design = {
    name: cuiDoc.name,
    document: {
      id: cuiDoc.documentId ?? '0:0',
      type: cuiDoc._wire?.documentType ?? 'DOCUMENT',
      name: cuiDoc.documentName ?? cuiDoc.name,
      children: canvases,
      ...(isPlainObject(cuiDoc._wire?.docExtra) ? cloneJson(cuiDoc._wire.docExtra) : {}),
    },
  };

  if (cuiDoc.images !== undefined) design.images = cloneJson(cuiDoc.images);
  if (cuiDoc.rasters !== undefined) design.rasters = cloneJson(cuiDoc.rasters);
  if (cuiDoc.origin !== undefined) design._origin = cloneJson(cuiDoc.origin);
  if (cuiDoc.losses !== undefined) design._losses = cloneJson(cuiDoc.losses);
  if (isPlainObject(cuiDoc._wire?.topExtra)) {
    for (const [key, val] of Object.entries(cuiDoc._wire.topExtra)) {
      design[key] = cloneJson(val);
    }
  }

  return design;
}

function validateNineSlice(value, path, errors) {
  if (!expectObject(value, path, errors)) return;
  for (const edge of ['left', 'right', 'top', 'bottom']) {
    if (typeof value[edge] !== 'number' || !Number.isFinite(value[edge]) || value[edge] < 0) {
      addError(errors, fieldPath(path, edge), 'expected non-negative finite number');
    }
  }
  if (hasOwn(value, 'centerMode')) expectString(value.centerMode, fieldPath(path, 'centerMode'), errors);
}

function validateCuiNode(node, path, errors) {
  if (!expectObject(node, path, errors)) return;
  expectString(node.id, fieldPath(path, 'id'), errors);
  expectEnum(node.kind, CUI_KIND_SET, fieldPath(path, 'kind'), errors);
  expectString(node.name, fieldPath(path, 'name'), errors);
  if (hasOwn(node, 'visible')) expectBoolean(node.visible, fieldPath(path, 'visible'), errors);
  if (hasOwn(node, 'locked')) expectBoolean(node.locked, fieldPath(path, 'locked'), errors);
  if (hasOwn(node, 'layout')) expectObject(node.layout, fieldPath(path, 'layout'), errors);
  if (hasOwn(node, 'style')) expectObject(node.style, fieldPath(path, 'style'), errors);
  if (hasOwn(node, 'paints')) expectObject(node.paints, fieldPath(path, 'paints'), errors);
  if (hasOwn(node, 'nineSlice')) validateNineSlice(node.nineSlice, fieldPath(path, 'nineSlice'), errors);
  if (hasOwn(node, 'richText')) {
    if (expectObject(node.richText, fieldPath(path, 'richText'), errors) && hasOwn(node.richText, 'characters')) {
      expectString(node.richText.characters, fieldPath(fieldPath(path, 'richText'), 'characters'), errors);
    }
  }
  if (hasOwn(node, 'children')) {
    if (expectArray(node.children, fieldPath(path, 'children'), errors)) {
      for (let i = 0; i < node.children.length; i += 1) {
        validateCuiNode(node.children[i], `${path}.children[${i}]`, errors);
      }
    }
  }
}

/**
 * Total validator for cui/1 documents. Never throws.
 * @returns {{ ok: true, doc: object } | { ok: false, errors: string[] }}
 */
export function parseCuiDoc(value) {
  const errors = validateJsonValue(value);
  if (errors.length > 0) return { ok: false, errors };
  if (!expectObject(value, '$', errors)) return { ok: false, errors };

  validateExactSchema(value.schema, CUI_SCHEMA, '$', errors);
  expectString(value.name, '$.name', errors);
  if (hasOwn(value, 'documentId')) expectString(value.documentId, '$.documentId', errors);
  if (hasOwn(value, 'documentName')) expectString(value.documentName, '$.documentName', errors);
  if (expectArray(value.pages, '$.pages', errors)) {
    for (let i = 0; i < value.pages.length; i += 1) {
      const pagePath = `$.pages[${i}]`;
      const page = value.pages[i];
      if (!expectObject(page, pagePath, errors)) continue;
      expectString(page.id, fieldPath(pagePath, 'id'), errors);
      expectString(page.name, fieldPath(pagePath, 'name'), errors);
      if (expectArray(page.children, fieldPath(pagePath, 'children'), errors)) {
        for (let j = 0; j < page.children.length; j += 1) {
          validateCuiNode(page.children[j], `${pagePath}.children[${j}]`, errors);
        }
      }
    }
  }
  return finishParse(value, errors, 'doc');
}
