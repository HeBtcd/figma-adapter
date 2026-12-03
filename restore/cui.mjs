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
  validateJsonValue
} from "./validate.mjs";
const CUI_SCHEMA = "cui/1";
const CUI_NODE_KINDS = Object.freeze([
  "Box",
  "Stack",
  "Grid",
  "Text",
  "Vector",
  "Image",
  "Mask",
  "Scroll",
  "Component",
  "Instance",
  "Slot",
  "StateAxis"
]);
const CUI_KIND_SET = new Set(CUI_NODE_KINDS);
const VECTOR_TYPES = new Set([
  "VECTOR",
  "BOOLEAN_OPERATION",
  "LINE",
  "STAR",
  "REGULAR_POLYGON",
  "POLYGON",
  "ELLIPSE"
]);
const VECTOR_SHAPE_BY_TYPE = {
  VECTOR: "path",
  BOOLEAN_OPERATION: "boolean",
  LINE: "line",
  STAR: "star",
  REGULAR_POLYGON: "polygon",
  POLYGON: "polygon",
  ELLIPSE: "ellipse"
};
const TYPE_BY_VECTOR_SHAPE = {
  path: "VECTOR",
  boolean: "BOOLEAN_OPERATION",
  line: "LINE",
  star: "STAR",
  polygon: "REGULAR_POLYGON",
  ellipse: "ELLIPSE"
};
const DEFAULT_FIGMA_TYPE_BY_KIND = {
  Box: "FRAME",
  Stack: "FRAME",
  Grid: "FRAME",
  Text: "TEXT",
  Vector: "VECTOR",
  Image: "ROUNDED_RECTANGLE",
  Mask: "ROUNDED_RECTANGLE",
  Scroll: "FRAME",
  Component: "SYMBOL",
  Instance: "INSTANCE",
  Slot: "FRAME",
  StateAxis: "COMPONENT_SET"
};
const MODELED_NODE_KEYS = new Set([
  "id",
  "type",
  "name",
  "visible",
  "locked",
  "opacity",
  "blendMode",
  "transform",
  "size",
  "horizontalConstraint",
  "verticalConstraint",
  "frameMaskDisabled",
  "stackMode",
  "stackSpacing",
  "stackPrimaryAlignItems",
  "stackCounterAlignItems",
  "stackPrimarySizing",
  "stackCounterSizing",
  "stackHorizontalPadding",
  "stackVerticalPadding",
  "stackPaddingRight",
  "stackPaddingBottom",
  "layoutMode",
  "layoutWrap",
  "grid",
  "gridColumnCount",
  "gridRowCount",
  "gridColumnGap",
  "gridRowGap",
  "overflowDirection",
  "scroll",
  "slot",
  "fillPaints",
  "strokePaints",
  "effects",
  "strokeWeight",
  "borderStrokeWeightsIndependent",
  "borderTopWeight",
  "borderRightWeight",
  "borderBottomWeight",
  "borderLeftWeight",
  "strokeAlign",
  "strokeJoin",
  "strokeCap",
  "dashPattern",
  "cornerRadius",
  "rectangleCornerRadiiIndependent",
  "rectangleTopLeftCornerRadius",
  "rectangleTopRightCornerRadius",
  "rectangleBottomLeftCornerRadius",
  "rectangleBottomRightCornerRadius",
  "nineSlice",
  "scale9Grid",
  "slice9",
  "mask",
  "maskType",
  "textData",
  "characters",
  "fontName",
  "fontSize",
  "lineHeight",
  "letterSpacing",
  "textCase",
  "textDecoration",
  "textAlignHorizontal",
  "textAlignVertical",
  "textAutoResize",
  "paragraphSpacing",
  "styledTextSegments",
  "vectorNetwork",
  "fillGeometry",
  "strokeGeometry",
  "booleanOperation",
  "componentKey",
  "componentId",
  "symbolData",
  "overrideKey",
  "children"
]);
function cloneJson(value) {
  if (value === null || typeof value !== "object") return value;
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
  if (!isPlainObject(u)) return void 0;
  const unit = u.unit ?? u.units;
  if (!unit) return void 0;
  const out = { unit };
  if (u.value !== void 0) out.value = u.value;
  return out;
}
function lowerUnit(u) {
  if (!isPlainObject(u)) return void 0;
  const units = u.units ?? u.unit;
  if (!units) return void 0;
  const out = {};
  if (u.value !== void 0) out.value = u.value;
  out.units = units;
  return out;
}
function liftPaint(paint) {
  if (!isPlainObject(paint)) return paint;
  const out = { type: paint.type };
  if (paint.visible !== void 0) out.visible = paint.visible;
  if (paint.opacity !== void 0) out.opacity = paint.opacity;
  if (paint.blendMode !== void 0) out.blendMode = paint.blendMode;
  if (paint.color !== void 0) out.color = cloneJson(paint.color);
  if (paint.image !== void 0) out.image = cloneJson(paint.image);
  else if (paint.imageHash !== void 0) out.image = { hash: paint.imageHash };
  if (paint.imageScaleMode !== void 0) out.scaleMode = paint.imageScaleMode;
  else if (paint.scaleMode !== void 0) out.scaleMode = paint.scaleMode;
  if (paint.transform !== void 0) out.transform = cloneJson(paint.transform);
  else if (paint.imageTransform !== void 0) out.transform = cloneJson(paint.imageTransform);
  if (paint.gradientStops !== void 0) out.gradientStops = cloneJson(paint.gradientStops);
  if (paint.gradientTransform !== void 0) out.gradientTransform = cloneJson(paint.gradientTransform);
  return out;
}
function lowerPaint(paint) {
  if (!isPlainObject(paint)) return paint;
  const out = { type: paint.type };
  if (paint.visible !== void 0) out.visible = paint.visible;
  if (paint.opacity !== void 0) out.opacity = paint.opacity;
  if (paint.blendMode !== void 0) out.blendMode = paint.blendMode;
  if (paint.color !== void 0) out.color = cloneJson(paint.color);
  if (paint.type === "IMAGE") {
    if (paint.image !== void 0) out.image = cloneJson(paint.image);
    else if (paint.imageHash !== void 0) out.image = { hash: paint.imageHash };
    if (paint.scaleMode !== void 0) out.imageScaleMode = paint.scaleMode;
    else if (paint.imageScaleMode !== void 0) out.imageScaleMode = paint.imageScaleMode;
    if (paint.transform !== void 0) out.transform = cloneJson(paint.transform);
    else if (paint.imageTransform !== void 0) out.transform = cloneJson(paint.imageTransform);
  }
  if (paint.gradientStops !== void 0) out.gradientStops = cloneJson(paint.gradientStops);
  if (paint.gradientTransform !== void 0) out.gradientTransform = cloneJson(paint.gradientTransform);
  return out;
}
function liftSizing(raw) {
  if (raw === "RESIZE_TO_FIT_WITH_IMPLICIT_SIZE") return "HUG";
  return raw;
}
function lowerSizing(val, rawWire) {
  if (rawWire && liftSizing(rawWire) === val) return rawWire;
  if (val === "HUG") return "RESIZE_TO_FIT_WITH_IMPLICIT_SIZE";
  return val;
}
function hasPrimaryImageFill(node) {
  const fills = Array.isArray(node.fillPaints) ? node.fillPaints : [];
  if (fills.length === 0) return false;
  const visibleImage = fills.some((p) => p?.type === "IMAGE" && p.visible !== false);
  if (visibleImage) return true;
  return fills.every((p) => p?.type === "IMAGE");
}
function parseVariantProps(name) {
  if (typeof name !== "string" || !name.includes("=")) return void 0;
  const parts = name.split(",").map((s) => s.trim()).filter(Boolean);
  if (parts.length === 0) return void 0;
  const props = {};
  for (const part of parts) {
    const eq = part.indexOf("=");
    if (eq <= 0) return void 0;
    const key = part.slice(0, eq).trim();
    const val = part.slice(eq + 1).trim();
    if (!key) return void 0;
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
    values: Array.from(values)
  }));
}
function classifyFigmaNodeKind(node) {
  const type = node.type;
  if (type === "COMPONENT_SET") return "StateAxis";
  if (type === "SYMBOL" || type === "COMPONENT") return "Component";
  if (type === "INSTANCE") return "Instance";
  if (type === "TEXT") return "Text";
  if (node.mask === true) return "Mask";
  if (node.slot !== void 0 || /^(?:slot:|\[slot\])/i.test(String(node.name ?? ""))) return "Slot";
  if (VECTOR_TYPES.has(type)) return "Vector";
  if (typeof node.overflowDirection === "string" && node.overflowDirection !== "NONE" || isPlainObject(node.scroll)) {
    return "Scroll";
  }
  if (node.stackMode === "GRID" || node.layoutMode === "GRID" || node.layoutWrap === "WRAP" || isPlainObject(node.grid)) {
    return "Grid";
  }
  if (node.stackMode === "HORIZONTAL" || node.stackMode === "VERTICAL" || node.layoutMode === "HORIZONTAL" || node.layoutMode === "VERTICAL") {
    return "Stack";
  }
  const hasChildren = Array.isArray(node.children) && node.children.length > 0;
  if (!hasChildren && ["ROUNDED_RECTANGLE", "RECTANGLE", "FRAME"].includes(type) && hasPrimaryImageFill(node)) {
    return "Image";
  }
  return "Box";
}
function liftRichText(raw) {
  const hasText = raw.textData !== void 0 || raw.characters !== void 0 || raw.fontName !== void 0 || raw.fontSize !== void 0 || raw.lineHeight !== void 0 || raw.letterSpacing !== void 0 || raw.textCase !== void 0 || raw.textDecoration !== void 0 || raw.textAlignHorizontal !== void 0 || raw.textAlignVertical !== void 0 || raw.textAutoResize !== void 0 || raw.paragraphSpacing !== void 0 || raw.styledTextSegments !== void 0;
  if (!hasText) return void 0;
  const rt = {};
  if (raw.textData !== void 0 || raw.characters !== void 0) {
    rt.characters = String(raw.textData?.characters ?? raw.characters ?? "");
    if (Array.isArray(raw.textData?.lines)) rt.lines = cloneJson(raw.textData.lines);
  }
  if (raw.fontName !== void 0) rt.font = cloneJson(raw.fontName);
  if (raw.fontSize !== void 0) rt.fontSize = raw.fontSize;
  const lh = liftUnit(raw.lineHeight);
  if (lh) rt.lineHeight = lh;
  const ls = liftUnit(raw.letterSpacing);
  if (ls) rt.letterSpacing = ls;
  if (raw.textCase !== void 0) rt.textCase = raw.textCase;
  if (raw.textDecoration !== void 0) rt.textDecoration = raw.textDecoration;
  if (raw.textAlignHorizontal !== void 0) rt.alignHorizontal = raw.textAlignHorizontal;
  if (raw.textAlignVertical !== void 0) rt.alignVertical = raw.textAlignVertical;
  if (raw.textAutoResize !== void 0) rt.autoResize = raw.textAutoResize;
  if (raw.paragraphSpacing !== void 0) rt.paragraphSpacing = raw.paragraphSpacing;
  if (Array.isArray(raw.styledTextSegments)) {
    rt.segments = raw.styledTextSegments.map((seg) => {
      const out = { start: seg.start, end: seg.end };
      if (seg.fontName !== void 0) out.font = cloneJson(seg.fontName);
      if (seg.fontSize !== void 0) out.fontSize = seg.fontSize;
      const segLh = liftUnit(seg.lineHeight);
      if (segLh) out.lineHeight = segLh;
      const segLs = liftUnit(seg.letterSpacing);
      if (segLs) out.letterSpacing = segLs;
      if (seg.textCase !== void 0) out.textCase = seg.textCase;
      if (seg.textDecoration !== void 0) out.textDecoration = seg.textDecoration;
      if (Array.isArray(seg.fills)) out.fills = seg.fills.map(liftPaint);
      return out;
    });
  }
  return rt;
}
function lowerRichText(rt, out, presentSet) {
  if (!isPlainObject(rt)) return;
  if (rt.characters !== void 0) {
    if (!presentSet || presentSet.has("textData")) {
      out.textData = {
        characters: String(rt.characters),
        ...Array.isArray(rt.lines) ? { lines: cloneJson(rt.lines) } : presentSet ? {} : {
          lines: String(rt.characters).split("\n").map(() => ({
            lineType: "PLAIN",
            styleId: 0,
            indentationLevel: 0,
            sourceDirectionality: "AUTO",
            listStartOffset: 0,
            isFirstLineOfList: false
          }))
        }
      };
    } else if (presentSet.has("characters")) {
      out.characters = String(rt.characters);
    }
  }
  if (rt.font !== void 0) out.fontName = cloneJson(rt.font);
  if (rt.fontSize !== void 0) out.fontSize = rt.fontSize;
  const ls = lowerUnit(rt.letterSpacing);
  if (ls) out.letterSpacing = ls;
  const lh = lowerUnit(rt.lineHeight);
  if (lh) out.lineHeight = lh;
  if (rt.textCase !== void 0) out.textCase = rt.textCase;
  if (rt.textDecoration !== void 0) out.textDecoration = rt.textDecoration;
  if (rt.alignHorizontal !== void 0) out.textAlignHorizontal = rt.alignHorizontal;
  if (rt.alignVertical !== void 0) out.textAlignVertical = rt.alignVertical;
  if (rt.autoResize !== void 0) out.textAutoResize = rt.autoResize;
  if (rt.paragraphSpacing !== void 0) out.paragraphSpacing = rt.paragraphSpacing;
  if (Array.isArray(rt.segments)) {
    out.styledTextSegments = rt.segments.map((seg) => {
      const outSeg = { start: seg.start, end: seg.end };
      if (seg.font !== void 0) outSeg.fontName = cloneJson(seg.font);
      if (seg.fontSize !== void 0) outSeg.fontSize = seg.fontSize;
      const segLh = lowerUnit(seg.lineHeight);
      if (segLh) outSeg.lineHeight = segLh;
      const segLs = lowerUnit(seg.letterSpacing);
      if (segLs) outSeg.letterSpacing = segLs;
      if (seg.textCase !== void 0) outSeg.textCase = seg.textCase;
      if (seg.textDecoration !== void 0) outSeg.textDecoration = seg.textDecoration;
      if (Array.isArray(seg.fills)) outSeg.fills = seg.fills.map(lowerPaint);
      return outSeg;
    });
  }
}
function liftNineSlice(raw) {
  const src = raw.nineSlice ?? raw.scale9Grid ?? raw.slice9;
  if (!isPlainObject(src)) return { nineSlice: void 0, key: void 0 };
  const key = raw.nineSlice !== void 0 ? "nineSlice" : raw.scale9Grid !== void 0 ? "scale9Grid" : "slice9";
  const out = {
    left: Number(src.left ?? 0),
    right: Number(src.right ?? 0),
    top: Number(src.top ?? 0),
    bottom: Number(src.bottom ?? 0)
  };
  if (src.centerMode !== void 0) out.centerMode = src.centerMode;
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
        m11: raw.transform.m11
      };
    }
  }
  if (isPlainObject(raw.size)) {
    layout.width = raw.size.x;
    layout.height = raw.size.y;
  }
  if (raw.horizontalConstraint !== void 0 || raw.verticalConstraint !== void 0) {
    layout.constraints = {};
    if (raw.horizontalConstraint !== void 0) layout.constraints.horizontal = raw.horizontalConstraint;
    if (raw.verticalConstraint !== void 0) layout.constraints.vertical = raw.verticalConstraint;
  }
  if (raw.frameMaskDisabled !== void 0) {
    layout.clipsContent = !raw.frameMaskDisabled;
  }
  const stackMode = raw.stackMode ?? (raw.layoutMode && raw.layoutMode !== "NONE" ? raw.layoutMode : void 0);
  if (stackMode !== void 0) layout.mode = stackMode;
  if (raw.stackSpacing !== void 0) layout.spacing = raw.stackSpacing;
  if (raw.stackPrimaryAlignItems !== void 0) layout.primaryAlign = raw.stackPrimaryAlignItems;
  if (raw.stackCounterAlignItems !== void 0) layout.counterAlign = raw.stackCounterAlignItems;
  if (raw.stackPrimarySizing !== void 0) layout.primarySizing = liftSizing(raw.stackPrimarySizing);
  if (raw.stackCounterSizing !== void 0) layout.counterSizing = liftSizing(raw.stackCounterSizing);
  if (raw.stackHorizontalPadding !== void 0 || raw.stackVerticalPadding !== void 0 || raw.stackPaddingRight !== void 0 || raw.stackPaddingBottom !== void 0) {
    layout.padding = {
      top: raw.stackVerticalPadding ?? 0,
      right: raw.stackPaddingRight ?? raw.stackHorizontalPadding ?? 0,
      bottom: raw.stackPaddingBottom ?? raw.stackVerticalPadding ?? 0,
      left: raw.stackHorizontalPadding ?? 0
    };
  }
  if (raw.layoutWrap !== void 0) layout.wrap = raw.layoutWrap;
  if (raw.gridColumnCount !== void 0 || raw.gridRowCount !== void 0 || raw.gridColumnGap !== void 0 || raw.gridRowGap !== void 0 || isPlainObject(raw.grid)) {
    layout.grid = {
      ...isPlainObject(raw.grid) ? cloneJson(raw.grid) : {},
      ...raw.gridColumnCount !== void 0 ? { columns: raw.gridColumnCount } : {},
      ...raw.gridRowCount !== void 0 ? { rows: raw.gridRowCount } : {},
      ...raw.gridColumnGap !== void 0 ? { columnGap: raw.gridColumnGap } : {},
      ...raw.gridRowGap !== void 0 ? { rowGap: raw.gridRowGap } : {}
    };
  }
  const style = {};
  if (raw.opacity !== void 0) style.opacity = raw.opacity;
  if (raw.blendMode !== void 0) style.blendMode = raw.blendMode;
  if (raw.rectangleCornerRadiiIndependent) {
    style.cornerRadius = {
      topLeft: raw.rectangleTopLeftCornerRadius ?? 0,
      topRight: raw.rectangleTopRightCornerRadius ?? 0,
      bottomRight: raw.rectangleBottomRightCornerRadius ?? 0,
      bottomLeft: raw.rectangleBottomLeftCornerRadius ?? 0
    };
  } else if (raw.cornerRadius !== void 0) {
    style.cornerRadius = raw.cornerRadius;
  } else if (raw.rectangleTopLeftCornerRadius !== void 0 || raw.rectangleTopRightCornerRadius !== void 0 || raw.rectangleBottomRightCornerRadius !== void 0 || raw.rectangleBottomLeftCornerRadius !== void 0) {
    style.cornerRadius = {
      topLeft: raw.rectangleTopLeftCornerRadius ?? 0,
      topRight: raw.rectangleTopRightCornerRadius ?? 0,
      bottomRight: raw.rectangleBottomRightCornerRadius ?? 0,
      bottomLeft: raw.rectangleBottomLeftCornerRadius ?? 0
    };
  }
  const stroke = {};
  if (raw.borderStrokeWeightsIndependent) {
    stroke.weights = {
      top: raw.borderTopWeight ?? 0,
      right: raw.borderRightWeight ?? 0,
      bottom: raw.borderBottomWeight ?? 0,
      left: raw.borderLeftWeight ?? 0
    };
  } else if (raw.strokeWeight !== void 0) {
    stroke.weight = raw.strokeWeight;
  }
  if (raw.strokeAlign !== void 0) stroke.align = raw.strokeAlign;
  if (raw.strokeJoin !== void 0) stroke.join = raw.strokeJoin;
  if (raw.strokeCap !== void 0) stroke.cap = raw.strokeCap;
  if (Array.isArray(raw.dashPattern)) stroke.dashPattern = cloneJson(raw.dashPattern);
  if (Object.keys(stroke).length > 0) style.stroke = stroke;
  if (Array.isArray(raw.effects)) style.effects = cloneJson(raw.effects);
  const paints = {};
  if (Array.isArray(raw.fillPaints)) paints.fills = raw.fillPaints.map(liftPaint);
  if (Array.isArray(raw.strokePaints)) paints.strokes = raw.strokePaints.map(liftPaint);
  const { nineSlice, key: nineSliceKey } = liftNineSlice(raw);
  const richText = liftRichText(raw);
  const hasVector = VECTOR_TYPES.has(raw.type) || raw.vectorNetwork !== void 0 || raw.fillGeometry !== void 0 || raw.strokeGeometry !== void 0 || raw.booleanOperation !== void 0;
  let vector;
  if (hasVector) {
    vector = {};
    if (VECTOR_SHAPE_BY_TYPE[raw.type]) vector.shape = VECTOR_SHAPE_BY_TYPE[raw.type];
    if (raw.booleanOperation !== void 0) vector.booleanOperation = raw.booleanOperation;
    if (raw.fillGeometry !== void 0) vector.fillGeometry = cloneJson(raw.fillGeometry);
    if (raw.strokeGeometry !== void 0) vector.strokeGeometry = cloneJson(raw.strokeGeometry);
    if (raw.vectorNetwork !== void 0) vector.vectorNetwork = cloneJson(raw.vectorNetwork);
  }
  const mask = raw.mask === true ? { enabled: true, ...raw.maskType !== void 0 ? { maskType: raw.maskType } : {} } : void 0;
  const extra = {};
  for (const key of Object.keys(raw)) {
    if (!MODELED_NODE_KEYS.has(key)) extra[key] = cloneJson(raw[key]);
  }
  const wire = {
    present: Object.keys(raw).filter((k) => MODELED_NODE_KEYS.has(k))
  };
  if (raw.type !== void 0) wire.type = raw.type;
  if (raw.stackPrimarySizing !== void 0 && raw.stackPrimarySizing !== liftSizing(raw.stackPrimarySizing)) {
    wire.stackPrimarySizing = raw.stackPrimarySizing;
  }
  if (raw.stackCounterSizing !== void 0 && raw.stackCounterSizing !== liftSizing(raw.stackCounterSizing)) {
    wire.stackCounterSizing = raw.stackCounterSizing;
  }
  if (raw.layoutMode !== void 0 && raw.stackMode === void 0) wire.usesLayoutMode = true;
  if (nineSliceKey && nineSliceKey !== "nineSlice") wire.nineSliceKey = nineSliceKey;
  if (Object.keys(extra).length > 0) wire.extra = extra;
  return { layout, style, paints, nineSlice, richText, vector, mask, wire };
}
function lowerNodeAttributes(cuiNode, out) {
  const wire = isPlainObject(cuiNode._wire) ? cuiNode._wire : null;
  const presentSet = Array.isArray(wire?.present) ? new Set(wire.present) : null;
  const layout = isPlainObject(cuiNode.layout) ? cuiNode.layout : {};
  const style = isPlainObject(cuiNode.style) ? cuiNode.style : {};
  const paints = isPlainObject(cuiNode.paints) ? cuiNode.paints : {};
  if (layout.x !== void 0 || layout.y !== void 0 || isPlainObject(layout.matrix)) {
    const m = layout.matrix ?? {};
    out.transform = {
      m00: m.m00 ?? 1,
      m01: m.m01 ?? 0,
      m02: layout.x ?? 0,
      m10: m.m10 ?? 0,
      m11: m.m11 ?? 1,
      m12: layout.y ?? 0
    };
  }
  if (layout.width !== void 0 || layout.height !== void 0) {
    out.size = { x: layout.width ?? 0, y: layout.height ?? 0 };
  }
  if (style.opacity !== void 0) out.opacity = style.opacity;
  if (style.blendMode !== void 0) out.blendMode = style.blendMode;
  if (cuiNode.visible !== void 0 && (!presentSet || presentSet.has("visible"))) {
    out.visible = Boolean(cuiNode.visible);
  }
  if (cuiNode.locked === true) out.locked = true;
  if (Array.isArray(paints.fills)) {
    out.fillPaints = paints.fills.map(lowerPaint);
  } else if (cuiNode.kind === "Image" && isPlainObject(cuiNode.image) && cuiNode.image.hash) {
    out.fillPaints = [{
      type: "IMAGE",
      visible: true,
      opacity: 1,
      blendMode: "NORMAL",
      image: { hash: cuiNode.image.hash },
      imageScaleMode: cuiNode.image.scaleMode ?? "FILL",
      ...cuiNode.image.transform ? { transform: cloneJson(cuiNode.image.transform) } : {}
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
    } else if (s.weight !== void 0) {
      out.strokeWeight = s.weight;
    }
    if (s.align !== void 0) out.strokeAlign = s.align;
    if (s.join !== void 0) out.strokeJoin = s.join;
    if (s.cap !== void 0) out.strokeCap = s.cap;
    if (Array.isArray(s.dashPattern)) out.dashPattern = cloneJson(s.dashPattern);
  }
  if (Array.isArray(style.effects)) {
    out.effects = cloneJson(style.effects);
  }
  if (isPlainObject(style.cornerRadius)) {
    if (!presentSet || presentSet.has("rectangleCornerRadiiIndependent")) {
      out.rectangleCornerRadiiIndependent = true;
    }
    out.rectangleTopLeftCornerRadius = style.cornerRadius.topLeft ?? 0;
    out.rectangleTopRightCornerRadius = style.cornerRadius.topRight ?? 0;
    out.rectangleBottomLeftCornerRadius = style.cornerRadius.bottomLeft ?? 0;
    out.rectangleBottomRightCornerRadius = style.cornerRadius.bottomRight ?? 0;
  } else if (typeof style.cornerRadius === "number") {
    out.cornerRadius = style.cornerRadius;
    if (presentSet?.has("rectangleTopLeftCornerRadius")) out.rectangleTopLeftCornerRadius = style.cornerRadius;
    if (presentSet?.has("rectangleTopRightCornerRadius")) out.rectangleTopRightCornerRadius = style.cornerRadius;
    if (presentSet?.has("rectangleBottomLeftCornerRadius")) out.rectangleBottomLeftCornerRadius = style.cornerRadius;
    if (presentSet?.has("rectangleBottomRightCornerRadius")) out.rectangleBottomRightCornerRadius = style.cornerRadius;
  }
  if (isPlainObject(layout.constraints)) {
    if (layout.constraints.horizontal !== void 0) out.horizontalConstraint = layout.constraints.horizontal;
    if (layout.constraints.vertical !== void 0) out.verticalConstraint = layout.constraints.vertical;
  }
  if (layout.clipsContent !== void 0 && (!presentSet || presentSet.has("frameMaskDisabled"))) {
    out.frameMaskDisabled = !layout.clipsContent;
  }
  if (isPlainObject(cuiNode.mask) && cuiNode.mask.enabled) {
    out.mask = true;
    if (cuiNode.mask.maskType !== void 0) out.maskType = cuiNode.mask.maskType;
  } else if (presentSet?.has("mask")) {
    out.mask = false;
  }
  if (layout.mode !== void 0) {
    if (wire?.usesLayoutMode) out.layoutMode = layout.mode;
    else out.stackMode = layout.mode;
  }
  if (layout.spacing !== void 0) out.stackSpacing = layout.spacing;
  if (layout.primaryAlign !== void 0) out.stackPrimaryAlignItems = layout.primaryAlign;
  if (layout.counterAlign !== void 0) out.stackCounterAlignItems = layout.counterAlign;
  if (layout.primarySizing !== void 0) out.stackPrimarySizing = lowerSizing(layout.primarySizing, wire?.stackPrimarySizing);
  if (layout.counterSizing !== void 0) out.stackCounterSizing = lowerSizing(layout.counterSizing, wire?.stackCounterSizing);
  if (isPlainObject(layout.padding)) {
    if (!presentSet || presentSet.has("stackHorizontalPadding")) out.stackHorizontalPadding = layout.padding.left ?? 0;
    if (!presentSet || presentSet.has("stackVerticalPadding")) out.stackVerticalPadding = layout.padding.top ?? 0;
    if (!presentSet || presentSet.has("stackPaddingBottom")) out.stackPaddingBottom = layout.padding.bottom ?? 0;
    if (!presentSet || presentSet.has("stackPaddingRight")) out.stackPaddingRight = layout.padding.right ?? 0;
  }
  if (layout.wrap !== void 0) out.layoutWrap = layout.wrap;
  if (isPlainObject(layout.grid)) {
    if (layout.grid.columns !== void 0 && (!presentSet || presentSet.has("gridColumnCount"))) {
      out.gridColumnCount = layout.grid.columns;
    }
    if (layout.grid.rows !== void 0 && (!presentSet || presentSet.has("gridRowCount"))) {
      out.gridRowCount = layout.grid.rows;
    }
    if (layout.grid.columnGap !== void 0 && (!presentSet || presentSet.has("gridColumnGap"))) {
      out.gridColumnGap = layout.grid.columnGap;
    }
    if (layout.grid.rowGap !== void 0 && (!presentSet || presentSet.has("gridRowGap"))) {
      out.gridRowGap = layout.grid.rowGap;
    }
    if (presentSet?.has("grid")) {
      const cleanGrid = { ...layout.grid };
      delete cleanGrid.columns;
      delete cleanGrid.rows;
      delete cleanGrid.columnGap;
      delete cleanGrid.rowGap;
      if (Object.keys(cleanGrid).length > 0) out.grid = cleanGrid;
    }
  }
  if (isPlainObject(cuiNode.nineSlice)) {
    const k = wire?.nineSliceKey ?? "nineSlice";
    out[k] = cloneJson(cuiNode.nineSlice);
  }
  if (isPlainObject(cuiNode.scroll)) {
    if (presentSet?.has("scroll")) {
      out.scroll = cloneJson(cuiNode.scroll);
    } else if (cuiNode.scroll.direction !== void 0) {
      out.overflowDirection = cuiNode.scroll.direction;
    }
    if (out.frameMaskDisabled === void 0 && cuiNode.scroll.clipsContent !== void 0) {
      out.frameMaskDisabled = !cuiNode.scroll.clipsContent;
    }
  }
  if (isPlainObject(cuiNode.slot) && (!presentSet || presentSet.has("slot"))) {
    if (!presentSet || presentSet.has("slot")) {
      if (presentSet?.has("slot") || !/^(?:slot:|\[slot\])/i.test(String(cuiNode.name ?? ""))) {
        out.slot = cloneJson(cuiNode.slot);
      }
    }
  }
  lowerRichText(cuiNode.richText, out, presentSet);
  if (isPlainObject(cuiNode.vector)) {
    if (cuiNode.vector.fillGeometry !== void 0) out.fillGeometry = cloneJson(cuiNode.vector.fillGeometry);
    if (cuiNode.vector.strokeGeometry !== void 0) out.strokeGeometry = cloneJson(cuiNode.vector.strokeGeometry);
    if (cuiNode.vector.vectorNetwork !== void 0) out.vectorNetwork = cloneJson(cuiNode.vector.vectorNetwork);
    if (cuiNode.vector.booleanOperation !== void 0) out.booleanOperation = cuiNode.vector.booleanOperation;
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
    guidPath: cloneJson(guidPath)
  };
  if (rest.name !== void 0) out.name = rest.name;
  if (rest.visible !== void 0) out.visible = rest.visible;
  if (rest.locked === true) out.locked = true;
  if (overriddenSymbolID !== void 0) out.overriddenSymbolId = cloneJson(overriddenSymbolID);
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
    guidPath: cloneJson(cuiOv.guidPath)
  };
  if (cuiOv.name !== void 0) out.name = cuiOv.name;
  lowerNodeAttributes(cuiOv, out);
  if (cuiOv.overriddenSymbolId !== void 0) {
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
    name: String(raw.name ?? ""),
    visible: raw.visible !== false
  };
  if (raw.locked === true) node.locked = true;
  if (Object.keys(attrs.layout).length > 0) node.layout = attrs.layout;
  if (Object.keys(attrs.style).length > 0) node.style = attrs.style;
  if (Object.keys(attrs.paints).length > 0) node.paints = attrs.paints;
  if (attrs.nineSlice) node.nineSlice = attrs.nineSlice;
  if (attrs.richText) node.richText = attrs.richText;
  if (attrs.vector) node.vector = attrs.vector;
  if (kind === "Image") {
    const imgPaint = (raw.fillPaints ?? []).find((p) => p?.type === "IMAGE");
    if (imgPaint) {
      node.image = {
        hash: imgPaint.image?.hash ?? imgPaint.imageHash ?? null,
        scaleMode: imgPaint.imageScaleMode ?? imgPaint.scaleMode ?? "FILL",
        ...imgPaint.transform ? { transform: cloneJson(imgPaint.transform) } : {}
      };
    }
  }
  if (attrs.mask) node.mask = attrs.mask;
  if (kind === "Scroll") {
    node.scroll = {
      direction: raw.overflowDirection ?? raw.scroll?.direction ?? "VERTICAL",
      clipsContent: raw.frameMaskDisabled !== void 0 ? !raw.frameMaskDisabled : raw.scroll?.clipsContent ?? true
    };
  }
  if (kind === "Component") {
    const comp = {};
    if (raw.componentKey !== void 0) comp.key = raw.componentKey;
    const variantProps = parseVariantProps(raw.name);
    if (variantProps) comp.variantProps = variantProps;
    if (Object.keys(comp).length > 0) node.component = comp;
  }
  if (kind === "Instance") {
    const inst = { componentId: raw.componentId };
    if (raw.componentKey !== void 0) inst.componentKey = raw.componentKey;
    if (Array.isArray(raw.symbolData?.symbolOverrides)) {
      inst.overrides = raw.symbolData.symbolOverrides.map(liftOverride);
    }
    node.instance = inst;
  }
  if (kind === "Slot") {
    node.slot = isPlainObject(raw.slot) ? cloneJson(raw.slot) : { name: String(raw.name ?? "").replace(/^(?:slot:|\[slot\])\s*/i, "") || "slot" };
  }
  if (kind === "StateAxis") {
    node.stateAxes = { axes: collectStateAxes(children) };
  }
  if (raw.overrideKey !== void 0) node.overrideKey = cloneJson(raw.overrideKey);
  node.children = children;
  if (Object.keys(attrs.wire).length > 0) node._wire = attrs.wire;
  return node;
}
function resolveLoweredFigmaType(cuiNode) {
  if (cuiNode._wire?.type) return cuiNode._wire.type;
  if (cuiNode.kind === "Vector" && cuiNode.vector?.shape && TYPE_BY_VECTOR_SHAPE[cuiNode.vector.shape]) {
    return TYPE_BY_VECTOR_SHAPE[cuiNode.vector.shape];
  }
  return DEFAULT_FIGMA_TYPE_BY_KIND[cuiNode.kind] ?? "FRAME";
}
function lowerNode(cuiNode) {
  const wire = isPlainObject(cuiNode._wire) ? cuiNode._wire : null;
  const presentSet = Array.isArray(wire?.present) ? new Set(wire.present) : null;
  let name = cuiNode.name ?? "";
  if (!name && cuiNode.kind === "Component" && isPlainObject(cuiNode.component?.variantProps)) {
    name = Object.entries(cuiNode.component.variantProps).map(([k, v]) => `${k}=${v}`).join(", ");
  }
  const out = {
    id: cuiNode.id,
    type: resolveLoweredFigmaType(cuiNode),
    name
  };
  lowerNodeAttributes(cuiNode, out);
  if (cuiNode.kind === "Component" && isPlainObject(cuiNode.component)) {
    if (cuiNode.component.key !== void 0) out.componentKey = cuiNode.component.key;
  }
  if (cuiNode.kind === "Instance" && isPlainObject(cuiNode.instance)) {
    out.componentId = cuiNode.instance.componentId;
    if (cuiNode.instance.componentKey !== void 0) out.componentKey = cuiNode.instance.componentKey;
    if (Array.isArray(cuiNode.instance.overrides)) {
      out.symbolData = {
        symbolOverrides: cuiNode.instance.overrides.map(lowerOverride)
      };
    }
  }
  if (cuiNode.overrideKey !== void 0) {
    out.overrideKey = cloneJson(cuiNode.overrideKey);
  }
  const children = Array.isArray(cuiNode.children) ? cuiNode.children : [];
  if (children.length > 0 || presentSet?.has("children")) {
    out.children = children.map(lowerNode);
  }
  return out;
}
function liftDesignToCui(designDoc) {
  if (!isPlainObject(designDoc) || !isPlainObject(designDoc.document) || !Array.isArray(designDoc.document.children)) {
    throw new Error("liftDesignToCui: expected design.json document with document.children");
  }
  const pages = designDoc.document.children.map((canvas) => {
    const page = {
      id: String(canvas.id),
      name: String(canvas.name ?? ""),
      ...canvas.id === "0:dependencies" ? { role: "dependencies" } : {},
      children: (Array.isArray(canvas.children) ? canvas.children : []).map(liftNode)
    };
    const extra = {};
    for (const key of Object.keys(canvas)) {
      if (key !== "id" && key !== "type" && key !== "name" && key !== "children") {
        extra[key] = cloneJson(canvas[key]);
      }
    }
    if (canvas.type && canvas.type !== "CANVAS" || Object.keys(extra).length > 0) {
      page._wire = {
        ...canvas.type && canvas.type !== "CANVAS" ? { type: canvas.type } : {},
        ...Object.keys(extra).length > 0 ? { extra } : {}
      };
    }
    return page;
  });
  const cui = {
    schema: CUI_SCHEMA,
    name: String(designDoc.name ?? designDoc.document.name ?? "Untitled"),
    documentId: String(designDoc.document.id ?? "0:0"),
    documentName: String(designDoc.document.name ?? designDoc.name ?? "Untitled"),
    pages
  };
  if (designDoc.images !== void 0) cui.images = cloneJson(designDoc.images);
  if (designDoc.rasters !== void 0) cui.rasters = cloneJson(designDoc.rasters);
  if (designDoc._origin !== void 0) cui.origin = cloneJson(designDoc._origin);
  if (designDoc._losses !== void 0) cui.losses = cloneJson(designDoc._losses);
  const topKnown = new Set(["name", "document", "images", "rasters", "_origin", "_losses"]);
  const topExtra = {};
  for (const key of Object.keys(designDoc)) {
    if (!topKnown.has(key)) topExtra[key] = cloneJson(designDoc[key]);
  }
  const docKnown = new Set(["id", "type", "name", "children"]);
  const docExtra = {};
  for (const key of Object.keys(designDoc.document)) {
    if (!docKnown.has(key)) docExtra[key] = cloneJson(designDoc.document[key]);
  }
  if (Object.keys(topExtra).length > 0 || Object.keys(docExtra).length > 0 || designDoc.document.type !== "DOCUMENT") {
    cui._wire = {
      ...designDoc.document.type !== "DOCUMENT" ? { documentType: designDoc.document.type } : {},
      ...Object.keys(topExtra).length > 0 ? { topExtra } : {},
      ...Object.keys(docExtra).length > 0 ? { docExtra } : {}
    };
  }
  return cui;
}
function lowerCuiToDesign(cuiDoc) {
  const parsed = parseCuiDoc(cuiDoc);
  if (!parsed.ok) {
    throw new Error(`lowerCuiToDesign: invalid cui/1 document: ${parsed.errors.join("; ")}`);
  }
  const canvases = cuiDoc.pages.map((page) => {
    const canvas = {
      id: page.id,
      type: page._wire?.type ?? "CANVAS",
      name: page.name,
      children: (page.children ?? []).map(lowerNode)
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
      id: cuiDoc.documentId ?? "0:0",
      type: cuiDoc._wire?.documentType ?? "DOCUMENT",
      name: cuiDoc.documentName ?? cuiDoc.name,
      children: canvases,
      ...isPlainObject(cuiDoc._wire?.docExtra) ? cloneJson(cuiDoc._wire.docExtra) : {}
    }
  };
  if (cuiDoc.images !== void 0) design.images = cloneJson(cuiDoc.images);
  if (cuiDoc.rasters !== void 0) design.rasters = cloneJson(cuiDoc.rasters);
  if (cuiDoc.origin !== void 0) design._origin = cloneJson(cuiDoc.origin);
  if (cuiDoc.losses !== void 0) design._losses = cloneJson(cuiDoc.losses);
  if (isPlainObject(cuiDoc._wire?.topExtra)) {
    for (const [key, val] of Object.entries(cuiDoc._wire.topExtra)) {
      design[key] = cloneJson(val);
    }
  }
  return design;
}
function validateNineSlice(value, path, errors) {
  if (!expectObject(value, path, errors)) return;
  for (const edge of ["left", "right", "top", "bottom"]) {
    if (typeof value[edge] !== "number" || !Number.isFinite(value[edge]) || value[edge] < 0) {
      addError(errors, fieldPath(path, edge), "expected non-negative finite number");
    }
  }
  if (hasOwn(value, "centerMode")) expectString(value.centerMode, fieldPath(path, "centerMode"), errors);
}
function validateCuiNode(node, path, errors) {
  if (!expectObject(node, path, errors)) return;
  expectString(node.id, fieldPath(path, "id"), errors);
  expectEnum(node.kind, CUI_KIND_SET, fieldPath(path, "kind"), errors);
  expectString(node.name, fieldPath(path, "name"), errors);
  if (hasOwn(node, "visible")) expectBoolean(node.visible, fieldPath(path, "visible"), errors);
  if (hasOwn(node, "locked")) expectBoolean(node.locked, fieldPath(path, "locked"), errors);
  if (hasOwn(node, "layout")) expectObject(node.layout, fieldPath(path, "layout"), errors);
  if (hasOwn(node, "style")) expectObject(node.style, fieldPath(path, "style"), errors);
  if (hasOwn(node, "paints")) expectObject(node.paints, fieldPath(path, "paints"), errors);
  if (hasOwn(node, "nineSlice")) validateNineSlice(node.nineSlice, fieldPath(path, "nineSlice"), errors);
  if (hasOwn(node, "richText")) {
    if (expectObject(node.richText, fieldPath(path, "richText"), errors) && hasOwn(node.richText, "characters")) {
      expectString(node.richText.characters, fieldPath(fieldPath(path, "richText"), "characters"), errors);
    }
  }
  if (hasOwn(node, "children")) {
    if (expectArray(node.children, fieldPath(path, "children"), errors)) {
      for (let i = 0; i < node.children.length; i += 1) {
        validateCuiNode(node.children[i], `${path}.children[${i}]`, errors);
      }
    }
  }
}
function parseCuiDoc(value) {
  const errors = validateJsonValue(value);
  if (errors.length > 0) return { ok: false, errors };
  if (!expectObject(value, "$", errors)) return { ok: false, errors };
  validateExactSchema(value.schema, CUI_SCHEMA, "$", errors);
  expectString(value.name, "$.name", errors);
  if (hasOwn(value, "documentId")) expectString(value.documentId, "$.documentId", errors);
  if (hasOwn(value, "documentName")) expectString(value.documentName, "$.documentName", errors);
  if (expectArray(value.pages, "$.pages", errors)) {
    for (let i = 0; i < value.pages.length; i += 1) {
      const pagePath = `$.pages[${i}]`;
      const page = value.pages[i];
      if (!expectObject(page, pagePath, errors)) continue;
      expectString(page.id, fieldPath(pagePath, "id"), errors);
      expectString(page.name, fieldPath(pagePath, "name"), errors);
      if (expectArray(page.children, fieldPath(pagePath, "children"), errors)) {
        for (let j = 0; j < page.children.length; j += 1) {
          validateCuiNode(page.children[j], `${pagePath}.children[${j}]`, errors);
        }
      }
    }
  }
  return finishParse(value, errors, "doc");
}
export {
  CUI_NODE_KINDS,
  CUI_SCHEMA,
  liftDesignToCui,
  lowerCuiToDesign,
  parseCuiDoc
};
