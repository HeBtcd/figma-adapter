import { IMAGE_UNIT_WEIGHT } from "./protocol.js";
export { IMAGE_UNIT_WEIGHT };

// Run async fn over items with bounded concurrency; results land in input order.
// Overlaps the native-side latency (render, byte transfer) that dominates exportAsync/getBytesAsync.
async function mapConcurrent(items, limit, fn) {
  const out = new Array(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const i = next;
      next += 1;
      out[i] = await fn(items[i], i);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, Math.max(1, items.length)) }, () => worker()));
  return out;
}

export async function exportDocument(figma, options = {}) {
  const TYPE_MAP = {
    RECTANGLE: "ROUNDED_RECTANGLE", COMPONENT: "SYMBOL", COMPONENT_SET: "COMPONENT_SET",
    INSTANCE: "INSTANCE", FRAME: "FRAME", GROUP: "GROUP", TEXT: "TEXT", VECTOR: "VECTOR",
    ELLIPSE: "ELLIPSE", LINE: "LINE", BOOLEAN_OPERATION: "BOOLEAN_OPERATION",
    SECTION: "SECTION", SLICE: "SLICE", STAR: "STAR", POLYGON: "REGULAR_POLYGON",
    SLOT: "SLOT", TEXT_PATH: "TEXT_PATH", TRANSFORM_GROUP: "TRANSFORM",
    TABLE: "TABLE", TABLE_CELL: "TABLE_CELL", CONNECTOR: "CONNECTOR",
    STICKY: "STICKY", SHAPE_WITH_TEXT: "SHAPE_WITH_TEXT", WIDGET: "WIDGET",
    CODE_BLOCK: "CODE_BLOCK", MEDIA: "MEDIA", STAMP: "STAMP",
    HIGHLIGHT: "HIGHLIGHT", WASHI_TAPE: "WASHI_TAPE",
    SLIDE: "SLIDE", SLIDE_ROW: "SLIDE_ROW", SLIDE_GRID: "SLIDE_GRID",
    MODULE: "MODULE", CODE_INSTANCE: "CODE_INSTANCE", REPEATER: "REPEATER",
    CMS_RICH_TEXT: "CMS_RICH_TEXT",
  };
  const KNOWN_BOOL_OPS = new Set(["UNION", "INTERSECT", "SUBTRACT", "EXCLUDE"]);
  const KNOWN_EFFECTS = new Set(["DROP_SHADOW", "INNER_SHADOW", "LAYER_BLUR", "BACKGROUND_BLUR"]);
  const KNOWN_PAINTS = new Set(["SOLID", "IMAGE", "GRADIENT_LINEAR", "GRADIENT_RADIAL", "GRADIENT_ANGULAR", "GRADIENT_DIAMOND"]);
  const HANDLED_API_KEYS = new Set([
    "id", "type", "name", "parent", "children", "removed", "visible", "locked", "opacity", "blendMode",
    "width", "height", "x", "y", "rotation", "relativeTransform", "absoluteTransform", "absoluteBoundingBox",
    "absoluteRenderBounds", "fills", "strokes", "strokeWeight", "strokeTopWeight", "strokeBottomWeight",
    "strokeLeftWeight", "strokeRightWeight", "strokeAlign", "strokeJoin", "strokeCap", "strokeMiterLimit",
    "dashPattern", "effects", "cornerRadius", "cornerSmoothing", "topLeftRadius", "topRightRadius",
    "bottomLeftRadius", "bottomRightRadius", "constraints", "clipsContent", "isMask", "maskType",
    "layoutPositioning", "layoutGrow", "layoutAlign", "layoutSizingHorizontal", "layoutSizingVertical",
    "minWidth", "maxWidth", "minHeight", "maxHeight", "overflowDirection", "layoutMode", "itemSpacing",
    "layoutWrap", "counterAxisSpacing", "counterAxisAlignContent", "primaryAxisAlignItems",
    "counterAxisAlignItems", "primaryAxisSizingMode", "counterAxisSizingMode", "paddingLeft", "paddingTop",
    "paddingBottom", "paddingRight", "itemReverseZIndex", "strokesIncludedInLayout", "layoutGrids",
    "guides", "backgrounds", "boundVariables", "fillStyleId", "strokeStyleId", "effectStyleId",
    "textStyleId", "reactions", "exportSettings", "description", "arcData", "pointCount", "innerRadius",
    "componentPropertyDefinitions", "componentPropertyReferences", "componentProperties",
    "characters", "paragraphIndent", "paragraphSpacing", "textDecoration", "fontName", "fontSize",
    "letterSpacing", "lineHeight", "textCase", "textAlignHorizontal", "textAlignVertical", "textAutoResize",
    "textTruncation", "maxLines", "hyperlink", "leadingTrim", "listSpacing", "vectorPaths", "vectorNetwork",
    "fillGeometry", "strokeGeometry", "booleanOperation", "mainComponent", "overrides", "key",
    "gridColumnCount", "gridRowCount", "gridColumnGap", "gridRowGap",
    "gridColumnAnchorIndex", "gridRowAnchorIndex", "gridColumnSpan", "gridRowSpan",
    "uniformScaleFactor", "scaleFactor", "overrideStash", "detachedSymbolId", "detachedInfo",
    "propsAreBubbled", "exposedInstances", "nestedInstanceResizeEnabled",
    "openTypeFeatures", "listOptions", "indentationLevel", "fontWeight",
    "isAsset", "isExposedInstance", "variantProperties", "handleMirroring",
    "annotations", "overlayPositionType", "overlayBackground", "overlayBackgroundInteraction",
    "connectorStart", "connectorEnd", "connectorLineType", "connectorStartStrokeCap",
    "connectorEndStrokeCap", "text", "textBackground",
  ]);
  const EXTRA_WATCH_KEYS = [
    "constrainProportions", "devStatus", "playbackSettings",
  ];
  const errMsg = (e) => String((e && e.message) || e);
  const payload = options?.payload ?? {};
  const disableRaster = Boolean(options?.disableRaster || payload?.disableRaster);
  const disableImages = Boolean(options?.disableImages || payload?.disableImages);
  const includeAbsoluteBounds = Boolean(options?.includeAbsoluteBounds || payload?.includeAbsoluteBounds);
  const expandInstances = Boolean(options?.expandInstances || payload?.expandInstances);
  const pluginNamespaces = Array.isArray(options?.pluginNamespaces)
    ? options.pluginNamespaces.filter((s) => typeof s === "string" && s.length > 0)
    : Array.isArray(payload?.pluginNamespaces)
      ? payload.pluginNamespaces.filter((s) => typeof s === "string" && s.length > 0)
      : [];

  const metaErrors = {};
  let fileKey = null;
  let editorType = null;
  let rootName = null;
  try { fileKey = figma.fileKey ?? null; } catch (e) { metaErrors.fileKey = errMsg(e); }
  try { editorType = figma.editorType ?? null; } catch (e) { metaErrors.editorType = errMsg(e); }
  try { rootName = figma.root?.name ?? null; } catch (e) { metaErrors.rootName = errMsg(e); }
  let fileKeySource = fileKey ? "plugin" : "none";

  const onProgress = typeof options?.onProgress === "function" ? options.onProgress : null;
  const onImageRaw = typeof options?.onImage === "function" ? options.onImage : null;
  const onSnapshot = typeof options?.onSnapshot === "function" ? options.onSnapshot : null;
  const isCancelledOpt = typeof options?.isCancelled === "function" ? options.isCancelled : null;
  const checkCancelled = () => {
    if (isCancelledOpt && isCancelledOpt()) {
      const err = new Error("Export cancelled");
      err.cancelled = true;
      throw err;
    }
  };
  // Cooperative 12ms time slice keeps QuickJS under a 16.6ms 60fps frame budget during heavy scans.
  const YIELD_BUDGET_MS = 12;
  let lastYield = Date.now();
  const maybeYield = async () => {
    checkCancelled();
    if (typeof setTimeout !== "function") return;
    const now = Date.now();
    if (now - lastYield < YIELD_BUDGET_MS) return;
    if (typeof options.yieldToHost === "function") await options.yieldToHost();
    else await new Promise((r) => setTimeout(r, 0));
    checkCancelled();
    lastYield = Date.now();
  };
  let phase = "scan";
  let stageDone = 0;
  let stageTotal = 0;
  let weightDone = 0;
  let weightTotal = 0;
  let scanNodes = 0;
  // Per-phase wall-clock timing: logged once at export end so real-document cost
  // distribution is measurable in production instead of guessed.
  const phaseMs = {};
  let phaseEnteredAt = Date.now();
  const exportStartedAt = phaseEnteredAt;
  const closePhase = () => {
    const now = Date.now();
    phaseMs[phase] = (phaseMs[phase] ?? 0) + (now - phaseEnteredAt);
    phaseEnteredAt = now;
  };
  // Throttle intermediate progress emission inside the sandbox: the object construction
  // and call chain cost is per node otherwise, while the UI only needs ~20Hz liveness.
  const PROGRESS_EMIT_MS = 50;
  let lastProgressEmit = 0;
  const progress = (label = "", force = false) => {
    if (!onProgress) return;
    const now = Date.now();
    // Throttle scan only: it emits per node (thousands/sec). Asset phases emit per
    // completed native render, naturally far below the throttle rate, and their final
    // events must not be dropped.
    if (!force && phase === "scan" && now - lastProgressEmit < PROGRESS_EMIT_MS) return;
    lastProgressEmit = now;
    onProgress({
      phase,
      done: stageDone,
      total: stageTotal,
      weightDone,
      weightTotal,
      ...(label ? { label } : {}),
    });
  };
  const enterPhase = (nextPhase, nextTotal = 0) => {
    closePhase();
    phase = nextPhase;
    stageDone = 0;
    stageTotal = nextTotal;
    progress("", true);
  };
  const emitImage = (imageFiles, path, b64) => {
    if (onImageRaw) onImageRaw(path, b64);
    else imageFiles.push({ path, b64 });
  };

  const mapColor = (c, a) => (c ? { r: c.r, g: c.g, b: c.b, a: a ?? c.a ?? 1 } : undefined);
  const relative = (p, c) => {
    const [[a, b, tx], [cc, d, ty]] = p;
    const det = a * d - b * cc;
    if (!Number.isFinite(det) || Math.abs(det) < 1e-12) return null;
    const ia = d / det;
    const ib = -b / det;
    const ic = -cc / det;
    const id = a / det;
    const itx = -(ia * tx + ib * ty);
    const ity = -(ic * tx + id * ty);
    return [
      [ia * c[0][0] + ib * c[1][0], ia * c[0][1] + ib * c[1][1], ia * c[0][2] + ib * c[1][2] + itx],
      [ic * c[0][0] + id * c[1][0], ic * c[0][1] + id * c[1][1], ic * c[0][2] + id * c[1][2] + ity],
    ];
  };
  const guidOf = (s) => {
    const [a, b] = s.replace(/^I/, "").split(":").map(Number);
    return { sessionID: a, localID: b };
  };
  const extOf = (b) =>
    b?.[0] === 0x89 && b?.[1] === 0x50 ? ".png"
    : b?.[0] === 0xff && b?.[1] === 0xd8 ? ".jpg"
    : b?.[0] === 0x47 && b?.[1] === 0x49 ? ".gif"
    : b?.[0] === 0x52 && b?.[1] === 0x49 ? ".webp"
    : ".png";

  const extractScope = async (inputs, wantPreviews) => {
    // getMainComponentAsync is a bridge call repeated for the same nested instance across
    // scan, overridesOf and queueInstanceRasters: memoize per node object, errors included.
    const mcCache = new WeakMap();
    const mainComponentOf = (n) => {
      if (!mcCache.has(n)) {
        mcCache.set(n, n.getMainComponentAsync().catch((e) => {
          recordUnsupported(n.id, "mainComponent", errMsg(e));
          return null;
        }));
      }
      return mcCache.get(n);
    };
    const images = {};
    const imageFiles = [];
    const masters = new Map();
    // Master member serializations are immutable snapshots, and the same master is compared
    // against every instance: cache the master side of each JSON.stringify comparison per member key.
    const jsonCache = new WeakMap();
    const cachedJson = (owner, key) => {
      let m = jsonCache.get(owner);
      if (!m) {
        m = new Map();
        jsonCache.set(owner, m);
      }
      if (!m.has(key)) m.set(key, JSON.stringify(owner[key]));
      return m.get(key);
    };
    const masterNodes = new Map();
    const birthStamped = new Set();
    const setOf = new Map();
    const emitted = new Set();
    const rasterNodes = [];
    const rasterKeys = new Set();
    const emittedPaths = new Set();
    const unsupported = [];

    const emitUniqueImage = (path, b64) => {
      if (emittedPaths.has(path)) return;
      emittedPaths.add(path);
      emitImage(imageFiles, path, b64);
    };

    const pruneOverlappingRoots = (roots) => {
      const unique = [];
      const seenIds = new Set();
      for (const r of roots ?? []) {
        if (!r || !r.id || seenIds.has(r.id)) continue;
        seenIds.add(r.id);
        unique.push(r);
      }
      return unique.filter((r) => {
        const visited = new Set([r.id]);
        let cur = r.parent;
        while (cur && cur.id && !visited.has(cur.id)) {
          if (seenIds.has(cur.id)) return false;
          visited.add(cur.id);
          cur = cur.parent;
        }
        return true;
      });
    };

    const recordUnsupported = (id, member, reason, detail) => {
      const entry = { id, member, reason };
      if (detail !== undefined) entry.detail = detail;
      unsupported.push(entry);
    };

    const numUnits = (u, id, member) => {
      const unit = u?.unit ?? u?.units;
      if (unit === "AUTO") return { units: "AUTO" };
      if (unit === "PIXELS" || unit === "PERCENT") return { value: u.value, units: unit };
      recordUnsupported(id, member, "unknown NumberUnits variant", u);
      return undefined;
    };

    const mapEffects = (arr, id) =>
      (arr ?? []).map((e) => {
        if (!e || typeof e !== "object") return e;
        if (!KNOWN_EFFECTS.has(e.type)) recordUnsupported(id, "effects", "unsupported effect type", e.type);
        const out = { type: e.type, visible: e.visible !== false };
        if (e.blendMode !== undefined) out.blendMode = e.blendMode;
        if (e.color) out.color = mapColor(e.color);
        if (e.offset) out.offset = { x: e.offset.x, y: e.offset.y };
        if (e.radius !== undefined) out.radius = e.radius;
        if (e.spread !== undefined) out.spread = e.spread;
        if (typeof e.showShadowBehindNode === "boolean") out.showShadowBehindNode = e.showShadowBehindNode;
        return out;
      });

    const RASTER_TYPES = new Set(["VECTOR", "ELLIPSE", "STAR", "POLYGON", "LINE", "BOOLEAN_OPERATION"]);
    const visibleFill = (n) => Array.isArray(n.fills) && n.fills.some((p) => p && p.visible !== false && p.type);
    const radiiOf = (n) => {
      if (n.cornerRadius === figma.mixed) {
        return [n.topLeftRadius, n.topRightRadius, n.bottomLeftRadius, n.bottomRightRadius];
      }
      return [n.cornerRadius];
    };
    const needsRaster = (n) => {
      if (disableRaster) return false;
      if (RASTER_TYPES.has(n.type)) return true;
      if (!["RECTANGLE", "FRAME"].includes(n.type)) return false;
      return visibleFill(n) && radiiOf(n).some((r) => typeof r === "number" && r > 0);
    };
    const queueRaster = (n, key = n.id) => {
      if (!needsRaster(n)) return;
      if (rasterKeys.has(key)) return;
      if ((n.children ?? []).length > 0 && n.type !== "BOOLEAN_OPERATION") {
        recordUnsupported(n.id, "raster", "container has children; skipped read-only raster to avoid document mutation");
        return;
      }
      rasterKeys.add(key);
      rasterNodes.push(key === n.id ? n : { node: n, key });
    };

    const LOOK_KEYS = [
      "fills", "strokes", "strokeWeight",
      "strokeTopWeight", "strokeBottomWeight", "strokeLeftWeight", "strokeRightWeight",
      "strokeAlign", "strokeJoin", "strokeCap", "dashPattern",
      "opacity", "blendMode", "effects", "rotation",
      "width", "height",
      "cornerRadius", "cornerSmoothing",
      "topLeftRadius", "topRightRadius", "bottomLeftRadius", "bottomRightRadius",
      "booleanOperation", "arcData", "pointCount", "innerRadius", "vectorPaths",
    ];
    const lookOf = (n) => {
      const o = { width: n.width, height: n.height };
      for (const k of LOOK_KEYS) {
        try {
          if (k in n) o[k] = n[k] === figma.mixed ? "mixed" : n[k];
        } catch (e) {
          recordUnsupported(n.id, `look.${k}`, errMsg(e));
          o[k] = "__throws__";
        }
      }
      return JSON.stringify(o);
    };
    const masterMemberIndex = new WeakMap();
    const memberById = (mc, id) => {
      if (!mc) return null;
      let idx = masterMemberIndex.get(mc);
      if (!idx) {
        idx = new Map();
        const indexTree = (node) => {
          for (const ch of node.children ?? []) {
            if (ch?.id) idx.set(ch.id, ch);
            indexTree(ch);
          }
        };
        indexTree(mc);
        masterMemberIndex.set(mc, idx);
      }
      return idx.get(id) ?? null;
    };
    const queueInstanceRasters = async (inst, mc) => {
      if (disableRaster || !mc) return;
      const walk = async (container, activeMc) => {
        for (const c of container.children ?? []) {
          await maybeYield();
          if (c.type === "INSTANCE") {
            let nestedMc = null;
            nestedMc = await mainComponentOf(c);
            if (nestedMc) await walk(c, nestedMc);
            continue;
          }
          if (needsRaster(c)) {
            if ((c.children ?? []).length > 0 && c.type !== "BOOLEAN_OPERATION") {
              recordUnsupported(c.id, "raster", "container has children; skipped read-only raster to avoid document mutation");
            } else if (!rasterKeys.has(c.id)) {
              const sid = c.id.split(";").pop();
              const mm = activeMc ? memberById(activeMc, sid) : null;
              if (!mm || lookOf(c) !== lookOf(mm)) {
                queueRaster(c, c.id);
              }
            }
          }
          if (c.type !== "BOOLEAN_OPERATION" && Array.isArray(c.children) && c.children.length) {
            await walk(c, activeMc);
          }
        }
      };
      await walk(inst, mc);
    };

    const mapPaint = (p, id) => {
      if (!p || !p.type) return p;
      if (!KNOWN_PAINTS.has(p.type)) recordUnsupported(id, "paints", "unsupported paint type", p.type);
      const out = { type: p.type };
      if (p.visible !== undefined) out.visible = p.visible;
      if (p.opacity !== undefined) out.opacity = p.opacity;
      if (p.blendMode !== undefined) out.blendMode = p.blendMode;
      if (p.type === "SOLID") {
        out.color = mapColor(p.color);
        return out;
      }
      if (p.type === "IMAGE") {
        const h = p.imageHash;
        if (h) {
          out.image = { hash: h };
          images[h] = `images/${h}.png`;
        }
        if (p.scaleMode) out.imageScaleMode = p.scaleMode;
        if (p.imageTransform) {
          out.transform = {
            m00: p.imageTransform[0][0], m01: p.imageTransform[0][1], m02: p.imageTransform[0][2],
            m10: p.imageTransform[1][0], m11: p.imageTransform[1][1], m12: p.imageTransform[1][2],
          };
        }
        return out;
      }
      if (p.gradientStops) {
        out.gradientStops = p.gradientStops.map((s) => ({ position: s.position, color: mapColor(s.color) }));
      }
      if (p.gradientTransform) {
        out.gradientTransform = {
          m00: p.gradientTransform[0][0], m01: p.gradientTransform[0][1], m02: p.gradientTransform[0][2],
          m10: p.gradientTransform[1][0], m11: p.gradientTransform[1][1], m12: p.gradientTransform[1][2],
        };
      }
      return out;
    };

    const mapPaths = (paths) =>
      paths.map((p) => ({
        path: p.data,
        windingRule: p.windingRule === "ODD" ? "EVENODD" : "NONZERO",
        ...(p.overrideID !== undefined ? { overrideID: p.overrideID } : {}),
      }));

    const pt = (p) => (p && Number.isFinite(p.x) && Number.isFinite(p.y) ? { x: p.x, y: p.y } : null);
    const mapConnectorEndpoint = (ep) => {
      if (!ep || typeof ep !== "object") return null;
      if (ep.mode === "position" && pt(ep.position)) return { mode: "position", position: pt(ep.position) };
      if (ep.mode === "node-magnet" && typeof ep.endpointNodeId === "string" && typeof ep.magnet === "string") {
        return { mode: "node-magnet", endpointNodeId: ep.endpointNodeId, magnet: ep.magnet };
      }
      if (ep.mode === "node-position" && typeof ep.endpointNodeId === "string" && pt(ep.position)) {
        return { mode: "node-position", endpointNodeId: ep.endpointNodeId, position: pt(ep.position) };
      }
      if (typeof ep.endpointNodeId === "string" && ep.endpointNodeId) {
        if (pt(ep.position) && (!ep.magnet || ep.magnet === "NONE")) {
          return { mode: "node-position", endpointNodeId: ep.endpointNodeId, position: pt(ep.position) };
        }
        if (typeof ep.magnet === "string") return { mode: "node-magnet", endpointNodeId: ep.endpointNodeId, magnet: ep.magnet };
        if (pt(ep.position)) return { mode: "node-position", endpointNodeId: ep.endpointNodeId, position: pt(ep.position) };
      }
      if (pt(ep.position)) return { mode: "position", position: pt(ep.position) };
      return null;
    };
    const readSharedPluginData = (n) => {
      if (!pluginNamespaces.length || typeof n?.getSharedPluginDataKeys !== "function" || typeof n?.getSharedPluginData !== "function") {
        return null;
      }
      const out = {};
      for (const ns of pluginNamespaces) {
        let keys;
        try { keys = [...n.getSharedPluginDataKeys(ns)].sort(); } catch (e) { recordUnsupported(n.id, `sharedPluginData.${ns}`, errMsg(e)); continue; }
        const rec = {};
        for (const k of keys) {
          let v;
          try { v = n.getSharedPluginData(ns, k); } catch (e) { recordUnsupported(n.id, `sharedPluginData.${ns}`, errMsg(e)); continue; }
          if (typeof v === "string" && v !== "") rec[k] = v;
        }
        if (Object.keys(rec).length) out[ns] = rec;
      }
      return Object.keys(out).length ? out : null;
    };

    const readMembers = (n) => {
      const d = {};
      const mixedFields = [];
      d.type = TYPE_MAP[n.type] ?? n.type;
      if (!TYPE_MAP[n.type]) recordUnsupported(n.id, "type", "unsupported node type", n.type);
      d.name = n.name;
      if ("relativeTransform" in n && n.relativeTransform) {
        const pa = n.parent && "absoluteTransform" in n.parent ? n.parent.absoluteTransform : null;
        let t = n.relativeTransform;
        if (pa && n.absoluteTransform) {
          const rel = relative(pa, n.absoluteTransform);
          if (rel) t = rel;
          else recordUnsupported(n.id, "transform", "singular parent matrix; used relativeTransform");
        }
        d.transform = { m00: t[0][0], m01: t[0][1], m02: t[0][2], m10: t[1][0], m11: t[1][1], m12: t[1][2] };
      }
      if (n.width !== undefined && n.height !== undefined) d.size = { x: n.width, y: n.height };
      if (n.opacity !== undefined) d.opacity = n.opacity;
      if (typeof n.blendMode === "string") d.blendMode = n.blendMode;
      if (n.visible !== undefined) d.visible = n.visible;
      if (n.locked) d.locked = true;
      if (Array.isArray(n.fills)) d.fillPaints = n.fills.map((p) => mapPaint(p, n.id)).filter(Boolean);
      else if (n.fills === figma.mixed) {
        mixedFields.push("fills");
        if (n.type !== "TEXT") recordUnsupported(n.id, "fills", "mixed fills outside TEXT");
      }
      if (Array.isArray(n.strokes)) d.strokePaints = n.strokes.map((p) => mapPaint(p, n.id)).filter(Boolean);
      else if (n.strokes === figma.mixed) {
        mixedFields.push("strokes");
        recordUnsupported(n.id, "strokes", "mixed strokes");
      }
      if (n.strokeWeight === figma.mixed) {
        mixedFields.push("strokeWeight");
        d.borderStrokeWeightsIndependent = true;
        d.borderTopWeight = n.strokeTopWeight;
        d.borderBottomWeight = n.strokeBottomWeight;
        d.borderLeftWeight = n.strokeLeftWeight;
        d.borderRightWeight = n.strokeRightWeight;
      } else if (n.strokeWeight !== undefined) d.strokeWeight = n.strokeWeight;
      if (n.strokeAlign === figma.mixed) mixedFields.push("strokeAlign");
      else if (typeof n.strokeAlign === "string") d.strokeAlign = n.strokeAlign;
      if (n.strokeJoin === figma.mixed) mixedFields.push("strokeJoin");
      else if (typeof n.strokeJoin === "string") d.strokeJoin = n.strokeJoin;
      if (n.strokeCap === figma.mixed) mixedFields.push("strokeCap");
      else if (typeof n.strokeCap === "string") d.strokeCap = n.strokeCap;
      if (typeof n.strokeMiterLimit === "number") d.strokeMiterAngle = n.strokeMiterLimit;
      if (Array.isArray(n.dashPattern) && n.dashPattern.length) d.dashPattern = n.dashPattern;
      if (Array.isArray(n.effects)) d.effects = mapEffects(n.effects, n.id);
      if (n.cornerRadius === figma.mixed) {
        mixedFields.push("cornerRadius");
        d.rectangleCornerRadiiIndependent = true;
      } else if (n.cornerRadius !== undefined) d.cornerRadius = n.cornerRadius;
      if (typeof n.cornerSmoothing === "number" && n.cornerSmoothing > 0) d.cornerSmoothing = n.cornerSmoothing;
      for (const [api, wire] of [
        ["topLeftRadius", "rectangleTopLeftCornerRadius"],
        ["topRightRadius", "rectangleTopRightCornerRadius"],
        ["bottomLeftRadius", "rectangleBottomLeftCornerRadius"],
        ["bottomRightRadius", "rectangleBottomRightCornerRadius"],
      ]) {
        if (n[api] !== undefined) d[wire] = n[api];
      }
      if (n.constraints) {
        d.horizontalConstraint = n.constraints.horizontal;
        d.verticalConstraint = n.constraints.vertical;
      }
      if ("clipsContent" in n) d.frameMaskDisabled = n.clipsContent === false;
      if ("isMask" in n) {
        d.mask = n.isMask === true;
        if (n.isMask && n.maskType) d.maskType = n.maskType;
      }
      if (typeof n.layoutPositioning === "string") d.layoutPositioning = n.layoutPositioning;
      if (typeof n.layoutGrow === "number") d.layoutGrow = n.layoutGrow;
      if (typeof n.layoutAlign === "string") d.layoutAlign = n.layoutAlign;
      if (typeof n.layoutSizingHorizontal === "string") d.layoutSizingHorizontal = n.layoutSizingHorizontal;
      if (typeof n.layoutSizingVertical === "string") d.layoutSizingVertical = n.layoutSizingVertical;
      if (typeof n.minWidth === "number") d.minWidth = n.minWidth;
      if (typeof n.maxWidth === "number") d.maxWidth = n.maxWidth;
      if (typeof n.minHeight === "number") d.minHeight = n.minHeight;
      if (typeof n.maxHeight === "number") d.maxHeight = n.maxHeight;
      if (typeof n.overflowDirection === "string") d.overflowDirection = n.overflowDirection;
      if ("layoutMode" in n && n.layoutMode) {
        d.layoutMode = n.layoutMode;
        if (n.layoutMode !== "NONE") {
          d.stackMode = n.layoutMode;
          if (n.itemSpacing !== undefined) {
            d.itemSpacing = n.itemSpacing;
            d.stackSpacing = n.itemSpacing;
          }
          if (n.layoutWrap !== undefined) d.layoutWrap = n.layoutWrap;
          if (n.counterAxisSpacing !== undefined && n.counterAxisSpacing !== null) d.counterAxisSpacing = n.counterAxisSpacing;
          if (typeof n.counterAxisAlignContent === "string") d.counterAxisAlignContent = n.counterAxisAlignContent;
          if (typeof n.itemReverseZIndex === "boolean") d.itemReverseZIndex = n.itemReverseZIndex;
          if (typeof n.strokesIncludedInLayout === "boolean") d.strokesIncludedInLayout = n.strokesIncludedInLayout;
          if (n.primaryAxisAlignItems) {
            d.primaryAxisAlignItems = n.primaryAxisAlignItems;
            d.stackPrimaryAlignItems = n.primaryAxisAlignItems;
          }
          if (n.counterAxisAlignItems) {
            d.counterAxisAlignItems = n.counterAxisAlignItems;
            d.stackCounterAlignItems = n.counterAxisAlignItems;
          }
          const SIZE_MAP = { FIXED: "FIXED", AUTO: "RESIZE_TO_FIT_WITH_IMPLICIT_SIZE" };
          if (n.primaryAxisSizingMode) {
            d.primaryAxisSizingMode = n.primaryAxisSizingMode;
            d.stackPrimarySizing = SIZE_MAP[n.primaryAxisSizingMode] ?? n.primaryAxisSizingMode;
          }
          if (n.counterAxisSizingMode) {
            d.counterAxisSizingMode = n.counterAxisSizingMode;
            d.stackCounterSizing = SIZE_MAP[n.counterAxisSizingMode] ?? n.counterAxisSizingMode;
          }
          if (n.paddingLeft !== undefined) {
            d.paddingLeft = n.paddingLeft;
            d.stackHorizontalPadding = n.paddingLeft;
          }
          if (n.paddingTop !== undefined) {
            d.paddingTop = n.paddingTop;
            d.stackVerticalPadding = n.paddingTop;
          }
          if (n.paddingBottom !== undefined) {
            d.paddingBottom = n.paddingBottom;
            d.stackPaddingBottom = n.paddingBottom;
          }
          if (n.paddingRight !== undefined) {
            d.paddingRight = n.paddingRight;
            d.stackPaddingRight = n.paddingRight;
          }
          if (n.layoutMode === "GRID") {
            if (typeof n.gridColumnCount === "number") d.gridColumnCount = n.gridColumnCount;
            if (typeof n.gridRowCount === "number") d.gridRowCount = n.gridRowCount;
            if (typeof n.gridColumnGap === "number") d.gridColumnGap = n.gridColumnGap;
            if (typeof n.gridRowGap === "number") d.gridRowGap = n.gridRowGap;
          }
        }
      }
      if (typeof n.gridColumnAnchorIndex === "number") d.gridColumnAnchorIndex = n.gridColumnAnchorIndex;
      if (typeof n.gridRowAnchorIndex === "number") d.gridRowAnchorIndex = n.gridRowAnchorIndex;
      if (typeof n.gridColumnSpan === "number") d.gridColumnSpan = n.gridColumnSpan;
      if (typeof n.gridRowSpan === "number") d.gridRowSpan = n.gridRowSpan;
      if (Array.isArray(n.layoutGrids) && n.layoutGrids.length > 0) { d.layoutGrids = n.layoutGrids; }
      if (Array.isArray(n.guides) && n.guides.length > 0) { d.guides = n.guides; }
      if (Array.isArray(n.backgrounds) && n.backgrounds.length > 0) {
        d.backgrounds = n.backgrounds.map((p) => mapPaint(p, n.id)).filter(Boolean);
      }
      if (n.boundVariables && Object.keys(n.boundVariables).length > 0) d.boundVariables = n.boundVariables;
      for (const styleKey of ["fillStyleId", "strokeStyleId", "effectStyleId", "textStyleId"]) {
        if (n[styleKey] === figma.mixed) {
          mixedFields.push(styleKey);
          recordUnsupported(n.id, styleKey, "mixed style id");
        } else if (typeof n[styleKey] === "string" && n[styleKey]) d[styleKey] = n[styleKey];
      }
      if (Array.isArray(n.reactions) && n.reactions.length > 0) { d.reactions = n.reactions; }
      if (Array.isArray(n.exportSettings) && n.exportSettings.length > 0) { d.exportSettings = n.exportSettings; }
      if (typeof n.description === "string" && n.description.length > 0) d.description = n.description;

      const scaleFactor = typeof n.uniformScaleFactor === "number"
        ? n.uniformScaleFactor
        : typeof n.scaleFactor === "number"
          ? n.scaleFactor
          : undefined;
      if (scaleFactor !== undefined) d.uniformScaleFactor = scaleFactor;
      if (n.overrideStash !== undefined && n.overrideStash !== null) d.overrideStash = n.overrideStash;
      if (n.detachedSymbolId !== undefined && n.detachedSymbolId !== null) d.detachedSymbolId = n.detachedSymbolId;
      if (n.detachedInfo !== undefined && n.detachedInfo !== null) d.detachedInfo = n.detachedInfo;
      if (typeof n.propsAreBubbled === "boolean") d.propsAreBubbled = n.propsAreBubbled;
      if (Array.isArray(n.exposedInstances) && n.exposedInstances.length > 0) {
        d.exposedInstanceIds = n.exposedInstances.map((x) => (typeof x === "string" ? x : x?.id)).filter(Boolean);
      }
      if (typeof n.nestedInstanceResizeEnabled === "boolean") {
        d.nestedInstanceResizeEnabled = n.nestedInstanceResizeEnabled;
      }

      if (n.arcData) d.arcData = n.arcData;
      if (typeof n.pointCount === "number") d.pointCount = n.pointCount;
      if (typeof n.innerRadius === "number") d.innerRadius = n.innerRadius;
      if (n.type === "COMPONENT" || n.type === "COMPONENT_SET") {
        try {
          if (n.componentPropertyDefinitions) d.componentPropertyDefinitions = n.componentPropertyDefinitions;
        } catch (e) {
          recordUnsupported(n.id, "componentPropertyDefinitions", String((e && e.message) || e));
        }
      }
      if (n.type !== "COMPONENT" && n.type !== "COMPONENT_SET") {
        try {
          if (n.componentPropertyReferences && Object.keys(n.componentPropertyReferences).length > 0) {
            d.componentPropertyReferences = n.componentPropertyReferences;
          }
        } catch (e) {
          recordUnsupported(n.id, "componentPropertyReferences", String((e && e.message) || e));
        }
      }
      if (n.type === "INSTANCE") {
        try {
          if (n.componentProperties && Object.keys(n.componentProperties).length > 0) {
            d.componentProperties = n.componentProperties;
          }
        } catch (e) {
          recordUnsupported(n.id, "componentProperties", String((e && e.message) || e));
        }
      }

      if (n.type === "TEXT") {
        const chars = n.characters ?? "";
        d.textData = { characters: chars };
        if (typeof n.paragraphIndent === "number") d.paragraphIndent = n.paragraphIndent;
        if (typeof n.paragraphSpacing === "number") d.paragraphSpacing = n.paragraphSpacing;
        if (typeof n.textDecoration === "string") d.textDecoration = n.textDecoration;
        if (typeof n.textTruncation === "string" && n.textTruncation !== "DISABLED") d.textTruncation = n.textTruncation;
        if (typeof n.maxLines === "number") d.maxLines = n.maxLines;
        if (n.hyperlink && n.hyperlink !== figma.mixed) d.hyperlink = n.hyperlink;
        if (typeof n.leadingTrim === "string") d.leadingTrim = n.leadingTrim;
        if (typeof n.listSpacing === "number") d.listSpacing = n.listSpacing;
        if (n.listOptions && n.listOptions !== figma.mixed) d.listOptions = n.listOptions;
        if (typeof n.indentationLevel === "number") d.indentationLevel = n.indentationLevel;
        if (n.openTypeFeatures && n.openTypeFeatures !== figma.mixed) d.openTypeFeatures = n.openTypeFeatures;
        if (typeof n.fontWeight === "number") d.fontWeight = n.fontWeight;
        const RANGED = {
          fontName: (v) => ({
            family: v.family,
            style: v.style,
            ...(v.postscript ? { postscript: v.postscript } : {}),
          }),
          fontSize: (v) => v,
          fontWeight: (v) => v,
          letterSpacing: (v) => numUnits(v, n.id, "letterSpacing"),
          lineHeight: (v) => numUnits(v, n.id, "lineHeight"),
          textCase: (v) => v,
          textDecoration: (v) => v,
          hyperlink: (v) => v,
          listOptions: (v) => v,
          indentationLevel: (v) => v,
          paragraphSpacing: (v) => v,
          paragraphIndent: (v) => v,
          openTypeFeatures: (v) => v,
          textStyleId: (v) => v,
          fillStyleId: (v) => v,
          fills: (v) => (Array.isArray(v) ? v.map((p) => mapPaint(p, n.id)).filter(Boolean) : undefined),
        };
        const WIRE = { fills: "fillPaints" };
        const mixed = Object.keys(RANGED).filter((k) => n[k] === figma.mixed);
        for (const mk of mixed) mixedFields.push(mk);
        let segs = [];
        if (mixed.length && typeof n.getStyledTextSegments === "function") {
          try {
            segs = n.getStyledTextSegments(mixed);
          } catch (firstErr) {
            const safeKeys = mixed.filter((k) => k !== "paragraphSpacing" && k !== "paragraphIndent");
            if (safeKeys.length > 0) {
              try {
                segs = n.getStyledTextSegments(safeKeys);
              } catch (e) {
                recordUnsupported(n.id, "styledTextSegments", errMsg(e));
              }
            } else {
              recordUnsupported(n.id, "styledTextSegments", errMsg(firstErr));
            }
          }
        }
        const SKIP_NON_MIXED_TEXT = new Set([
          "fills", "textDecoration", "hyperlink", "listOptions", "indentationLevel",
          "paragraphSpacing", "paragraphIndent", "openTypeFeatures", "textStyleId", "fillStyleId", "fontWeight",
        ]);
        for (const [k, map] of Object.entries(RANGED)) {
          if (SKIP_NON_MIXED_TEXT.has(k) && !mixed.includes(k)) continue;
          const v = mixed.includes(k) ? segs[0]?.[k] : n[k];
          if (v !== undefined && v !== null) {
            const mapped = map(v);
            if (mapped !== undefined) d[WIRE[k] ?? k] = mapped;
          }
        }
        if (segs.length) {
          d.styledTextSegments = segs.map((s) => {
            const o = { start: s.start, end: s.end };
            for (const k of mixed) {
              if (s[k] === undefined || s[k] === null) continue;
              const mv = RANGED[k](s[k]);
              if (mv !== undefined) o[k] = mv;
            }
            for (const [sk, sv] of Object.entries(s)) {
              if (sk === "start" || sk === "end" || sk === "characters" || sk in o || sv === undefined || sv === null) continue;
              o[sk] = RANGED[sk] ? RANGED[sk](sv) : sv;
            }
            return o;
          });
        }
        if (n.textAlignHorizontal) d.textAlignHorizontal = n.textAlignHorizontal;
        if (n.textAlignVertical) d.textAlignVertical = n.textAlignVertical;
        if (n.textAutoResize) d.textAutoResize = n.textAutoResize;
      }

      if (includeAbsoluteBounds && n.type !== "PAGE") {
        const b = n.absoluteBoundingBox;
        if (b && Number.isFinite(b.x) && Number.isFinite(b.y) && Number.isFinite(b.width) && Number.isFinite(b.height)) {
          d.absoluteBoundingBox = { x: b.x, y: b.y, width: b.width, height: b.height };
        }
        if ("absoluteTransform" in n && Array.isArray(n.absoluteTransform) && n.absoluteTransform.length >= 2) {
          const at = n.absoluteTransform;
          if (Array.isArray(at[0]) && Array.isArray(at[1])) {
            d.absoluteTransform = [at[0][0], at[0][1], at[0][2], at[1][0], at[1][1], at[1][2]];
          }
        }
      }
      if ("annotations" in n) {
        if (Array.isArray(n.annotations) && n.annotations.length > 0) {
          d.annotations = n.annotations.map((a) => ({
            label: typeof a?.label === "string" ? a.label : null,
            labelMarkdown: typeof a?.labelMarkdown === "string" ? a.labelMarkdown : null,
            categoryId: typeof a?.categoryId === "string" ? a.categoryId : null,
          }));
        }
      }
      if (typeof n.overlayPositionType === "string" && n.overlayPositionType) d.overlayPositionType = n.overlayPositionType;
      if (n.overlayBackground && typeof n.overlayBackground === "object") d.overlayBackground = n.overlayBackground;
      if (typeof n.overlayBackgroundInteraction === "string" && n.overlayBackgroundInteraction) {
        d.overlayBackgroundInteraction = n.overlayBackgroundInteraction;
      }
      if (n.type === "CONNECTOR") {
        const cs = mapConnectorEndpoint(n.connectorStart);
        if (cs) d.connectorStart = cs;
        const ce = mapConnectorEndpoint(n.connectorEnd);
        if (ce) d.connectorEnd = ce;
        if (typeof n.connectorLineType === "string") d.connectorLineType = n.connectorLineType;
        if (typeof n.connectorStartStrokeCap === "string") d.connectorStartStrokeCap = n.connectorStartStrokeCap;
        if (typeof n.connectorEndStrokeCap === "string") d.connectorEndStrokeCap = n.connectorEndStrokeCap;
        if (n.text && typeof n.text.characters === "string") {
          d.textData = { characters: n.text.characters };
          if (typeof n.text.fontSize === "number" && Number.isFinite(n.text.fontSize)) d.fontSize = n.text.fontSize;
          if (n.text.fontName && typeof n.text.fontName === "object" && typeof n.text.fontName.family === "string") {
            d.fontName = { family: n.text.fontName.family, style: n.text.fontName.style ?? "Regular" };
          }
        }
        try {
          const rawCp = figma.__sceneGraph?.get?.(n.id)?.connectorControlPoints;
          if (Array.isArray(rawCp)) {
            const cps = rawCp
              .filter((cp) => pt(cp?.position) && pt(cp?.axis))
              .map((cp) => ({ position: pt(cp.position), axis: pt(cp.axis) }));
            d.connectorControlPoints = cps;
          }
        } catch (e) {
          recordUnsupported(n.id, "connectorControlPoints", errMsg(e));
        }
      }
      const spd = readSharedPluginData(n);
      if (spd) d.sharedPluginData = spd;

      if (n.type === "VECTOR" || n.type === "BOOLEAN_OPERATION") {
        let vp;
        try {
          vp = n.vectorPaths;
        } catch (e) {
          recordUnsupported(n.id, "vectorPaths", String((e && e.message) || e));
        }
        if (Array.isArray(vp) && vp.length > 0) {
          d.fillGeometry = mapPaths(vp);
        }
        if (n.type === "VECTOR") {
          try {
            if (n.vectorNetwork && Array.isArray(n.vectorNetwork.vertices)) d.vectorNetwork = n.vectorNetwork;
          } catch (e) {
            recordUnsupported(n.id, "vectorNetwork", String((e && e.message) || e));
          }
        }
        if (n.type === "BOOLEAN_OPERATION" && n.booleanOperation) {
          d.booleanOperation = n.booleanOperation;
          if (!KNOWN_BOOL_OPS.has(n.booleanOperation)) {
            recordUnsupported(n.id, "booleanOperation", "unsupported booleanOperation", n.booleanOperation);
          }
        }
      }
      if (!d.fillGeometry) {
        try {
          if (Array.isArray(n.fillGeometry) && n.fillGeometry.length > 0) {
            d.fillGeometry = mapPaths(n.fillGeometry);
          }
        } catch (e) {
          recordUnsupported(n.id, "fillGeometry", String((e && e.message) || e));
        }
      }
      try {
        if (Array.isArray(n.strokeGeometry) && n.strokeGeometry.length > 0) {
          d.strokeGeometry = mapPaths(n.strokeGeometry);
        }
      } catch (e) {
        recordUnsupported(n.id, "strokeGeometry", String((e && e.message) || e));
      }

      for (const k of EXTRA_WATCH_KEYS) {
        try {
          const val = n[k];
          if (val !== undefined && val !== null && val !== false && val !== "" && (!Array.isArray(val) || val.length > 0)) {
            recordUnsupported(n.id, k, "unhandled Figma property", val);
          }
        } catch (e) {
          recordUnsupported(n.id, k, String((e && e.message) || e));
        }
      }
      for (const k of Object.keys(n)) {
        if (HANDLED_API_KEYS.has(k)) continue;
        try {
          const val = n[k];
          if (typeof val === "function" || val === undefined || val === null || val === false || val === "") continue;
          if (Array.isArray(val) && val.length === 0) continue;
          recordUnsupported(n.id, k, "unhandled node key", typeof val === "object" ? "[object]" : val);
        } catch (e) {
          recordUnsupported(n.id, k, String((e && e.message) || e));
        }
      }
      if (mixedFields.length) d.mixedFields = [...new Set(mixedFields)];
      return d;
    };

    // Opt in from the desktop plugin. Without this adapter the shared
    // exporter retains its original behavior. Only memoize inside the
    // current outermost instance, never by layer ID or across exports.
    const snapshotNode = typeof options.snapshotNode === "function" ? options.snapshotNode : null;
    let instanceReads = null;
    const membersOf = (source) => {
      if (!snapshotNode) return readMembers(source);
      const saved = instanceReads?.get(source);
      if (saved) {
        // Image references are already in the export's shared image table.
        // Keep diagnostics per visit, in the same order as uncached reads.
        for (const entry of saved.diagnostics) unsupported.push(entry);
        return saved.fields;
      }
      const first = unsupported.length;
      const fields = readMembers(snapshotNode(source));
      if (instanceReads) {
        instanceReads.set(source, { fields, diagnostics: unsupported.slice(first) });
      }
      return fields;
    };

    const OVERRIDE_FIELD_MAP = {
      fills: ["fillPaints", "mixedFields"],
      strokes: ["strokePaints", "mixedFields"],
      backgrounds: ["backgrounds"],
      strokeWeight: ["strokeWeight", "borderStrokeWeightsIndependent", "borderTopWeight", "borderBottomWeight", "borderLeftWeight", "borderRightWeight"],
      strokeTopWeight: ["borderStrokeWeightsIndependent", "borderTopWeight"],
      stokeTopWeight: ["borderStrokeWeightsIndependent", "borderTopWeight"],
      strokeBottomWeight: ["borderStrokeWeightsIndependent", "borderBottomWeight"],
      strokeLeftWeight: ["borderStrokeWeightsIndependent", "borderLeftWeight"],
      strokeRightWeight: ["borderStrokeWeightsIndependent", "borderRightWeight"],
      strokeMiterLimit: ["strokeMiterAngle"],
      cornerRadius: ["cornerRadius", "rectangleCornerRadiiIndependent", "rectangleTopLeftCornerRadius", "rectangleTopRightCornerRadius", "rectangleBottomLeftCornerRadius", "rectangleBottomRightCornerRadius"],
      topLeftRadius: ["rectangleCornerRadiiIndependent", "rectangleTopLeftCornerRadius"],
      topRightRadius: ["rectangleCornerRadiiIndependent", "rectangleTopRightCornerRadius"],
      bottomLeftRadius: ["rectangleCornerRadiiIndependent", "rectangleBottomLeftCornerRadius"],
      bottomRightRadius: ["rectangleCornerRadiiIndependent", "rectangleBottomRightCornerRadius"],
      width: ["size"],
      height: ["size"],
      x: ["transform"],
      y: ["transform"],
      rotation: ["transform"],
      relativeTransform: ["transform"],
      constraints: ["horizontalConstraint", "verticalConstraint"],
      clipsContent: ["frameMaskDisabled"],
      isMask: ["mask", "maskType"],
      characters: ["textData", "styledTextSegments"],
      textData: ["textData", "styledTextSegments"],
      styledTextSegments: ["styledTextSegments", "textData"],
      openTypeFeatures: ["openTypeFeatures", "styledTextSegments"],
      listOptions: ["listOptions", "styledTextSegments"],
      indentationLevel: ["indentationLevel", "styledTextSegments"],
      vectorPaths: ["fillGeometry"],
      vectorNetwork: ["vectorNetwork", "fillGeometry"],
      fillGeometry: ["fillGeometry"],
      strokeGeometry: ["strokeGeometry"],
      layoutMode: ["layoutMode", "stackMode"],
      itemSpacing: ["itemSpacing", "stackSpacing"],
      primaryAxisAlignItems: ["primaryAxisAlignItems", "stackPrimaryAlignItems"],
      counterAxisAlignItems: ["counterAxisAlignItems", "stackCounterAlignItems"],
      primaryAxisSizingMode: ["primaryAxisSizingMode", "stackPrimarySizing"],
      counterAxisSizingMode: ["counterAxisSizingMode", "stackCounterSizing"],
      paddingLeft: ["paddingLeft", "stackHorizontalPadding"],
      paddingTop: ["paddingTop", "stackVerticalPadding"],
      paddingRight: ["paddingRight", "stackPaddingRight"],
      paddingBottom: ["paddingBottom", "stackPaddingBottom"],
      fillStyleId: ["fillStyleId", "mixedFields"],
      strokeStyleId: ["strokeStyleId", "mixedFields"],
      effectStyleId: ["effectStyleId", "mixedFields"],
      textStyleId: ["textStyleId", "mixedFields"],
    };

    const hasStructuralDiff = (view, inst) => {
      if (!view || !inst) return false;
      const vs = view.children ?? [];
      const ns = inst.children ?? [];
      if (vs.length !== ns.length) return true;
      for (let i = 0; i < vs.length; i += 1) {
        if (vs[i].type !== "INSTANCE" && hasStructuralDiff(vs[i], ns[i])) return true;
      }
      return false;
    };

    const birthIds = (view, inst) => {
      // The live children of a slot may belong to a different component or to this instance.
      if (view.type === "SLOT") return;
      const vs = view.children ?? [];
      const ns = inst.children ?? [];
      if (vs.length !== ns.length) {
        recordUnsupported(inst.id, "overrideKey", "instance and master differ in child count", { master: vs.length, instance: ns.length });
      }
      const len = Math.min(vs.length, ns.length);
      for (let i = 0; i < len; i += 1) {
        const v = vs[i];
        const born = ns[i].id.split(";").pop();
        if (!v.overrideKey && born !== v.id) v.overrideKey = guidOf(born);
        if (v.type !== "INSTANCE") birthIds(v, ns[i]);
      }
    };

    const needMaster = async (mc, inst) => {
      if (!masters.has(mc.id)) {
        const view = await toView(mc, true);
        masters.set(mc.id, view);
        masterNodes.set(mc.id, mc);
      }
      if (inst && !birthStamped.has(mc.id)) {
        const view = masters.get(mc.id);
        birthIds(view, inst);
        if ((view.children ?? []).length === (inst.children ?? []).length) {
          birthStamped.add(mc.id);
        }
      }
    };

    const overridesOf = async (inst, rootMc) => {
      const hasApiOverrides = Array.isArray(inst.overrides);
      const ovByNodeId = new Map();
      for (const { id, overriddenFields } of inst.overrides ?? []) {
        const fields = Array.isArray(overriddenFields) ? overriddenFields : [];
        if (fields.some((f) => f === "vectorNetwork" || f === "vectorPaths")) {
          recordUnsupported(id, "overrides", "vector geometry override captured without full network diff");
        }
        ovByNodeId.set(id, fields);
      }

      const masterView = rootMc ? masters.get(rootMc.id) : null;
      const masterById = new Map();
      const indexMaster = (v) => {
        if (!v) return;
        if (v.id) masterById.set(v.id, v);
        if (v.overrideKey) masterById.set(`${v.overrideKey.sessionID}:${v.overrideKey.localID}`, v);
        for (const c of v.children ?? []) indexMaster(c);
      };
      indexMaster(masterView);

      const ovOut = [];
      const derivedOut = [];
      let hasSlot = false;
      const baseLen = inst.id.split(";").length;
      for (const node of inst.findAll(() => true)) {
        await maybeYield();
        if (node.type === "SLOT") hasSlot = true;
        let nestedMc = null;
        if (node.type === "INSTANCE") {
          nestedMc = await mainComponentOf(node);
          if (!nestedMc) {
            recordUnsupported(node.id, "mainComponent", "nested instance has no main component");
          } else {
            await needMaster(nestedMc, node);
            indexMaster(masters.get(nestedMc.id));
          }
        }

        const sid = node.id.split(";").pop();
        const masterChild = masterById.get(sid);
        const apiFields = hasApiOverrides ? (ovByNodeId.get(node.id) ?? null) : null;
        const swapped = Boolean(
          node.type === "INSTANCE"
          && nestedMc
          && (
            apiFields?.includes("mainComponent")
            || apiFields?.includes("overriddenSymbolID")
            || (masterChild?.componentId && masterChild.componentId !== nestedMc.id)
          ),
        );

        const guidPath = { guids: node.id.split(";").slice(baseLen).map(guidOf) };
        const shown = membersOf(node);
        const ovEntry = { guidPath };
        if (hasApiOverrides) {
          if (apiFields?.length || swapped) {
            for (const f of apiFields ?? []) {
              if (f === "mainComponent" || f === "overriddenSymbolID") continue;
              for (const wk of OVERRIDE_FIELD_MAP[f] ?? [f]) {
                if (shown[wk] !== undefined) ovEntry[wk] = shown[wk];
              }
            }
            if (swapped) ovEntry.overriddenSymbolID = guidOf(nestedMc.id);
            if (Object.keys(ovEntry).length > 1) ovOut.push(ovEntry);
          }
          const compareTarget = swapped && nestedMc ? (masters.get(nestedMc.id) ?? masterChild) : masterChild;
          if (compareTarget && guidPath.guids.length) {
            const derivedEntry = { guidPath };
            for (const [k, v] of Object.entries(shown)) {
              if (k === "fillGeometry" && (!Array.isArray(v) || !v.length)) continue;
              if (Object.prototype.hasOwnProperty.call(ovEntry, k)) continue;
              if (JSON.stringify(v) !== cachedJson(compareTarget, k)) derivedEntry[k] = v;
            }
            if (Object.keys(derivedEntry).length > 1) derivedOut.push(derivedEntry);
          }
        } else {
          if (masterChild) {
            for (const [k, v] of Object.entries(shown)) {
              if (k === "fillGeometry" && (!Array.isArray(v) || !v.length)) continue;
              if (JSON.stringify(v) !== cachedJson(masterChild, k)) ovEntry[k] = v;
            }
          } else {
            for (const [k, v] of Object.entries(shown)) {
              if (k === "fillGeometry" && (!Array.isArray(v) || !v.length)) continue;
              ovEntry[k] = v;
            }
          }
          if (swapped) ovEntry.overriddenSymbolID = guidOf(nestedMc.id);
          if (Object.keys(ovEntry).length > 1) ovOut.push(ovEntry);
        }
      }
      return { ov: ovOut, derived: derivedOut, hasSlot };
    };

    const toViewRaw = async (n, forMaster, expandChildren) => {
      if (n.type === "COMPONENT" && masters.has(n.id)) {
        if (!forMaster) emitted.add(n.id);
        return masters.get(n.id);
      }
      const d = { id: n.id, ...membersOf(n) };
      if (!forMaster) emitted.add(n.id);
      if (n.type === "COMPONENT") {
        if (n.key) d.componentKey = n.key;
        if (n.parent?.type === "COMPONENT_SET") {
          setOf.set(n.id, { id: n.parent.id, name: n.parent.name, key: n.parent.key });
        }
        masters.set(n.id, d);
        masterNodes.set(n.id, n);
      }
      if (n.type === "COMPONENT_SET" && n.key) {
        d.componentKey = n.key;
      }
      if (n.type === "INSTANCE") {
        if (Array.isArray(n.overrides) && n.overrides.length > 0) {
          d.overrides = n.overrides.map(({ id, overriddenFields }) => ({
            id,
            overriddenFields: [...(overriddenFields ?? [])],
          }));
        }
        let mc = null;
        mc = await mainComponentOf(n);
        if (expandInstances) {
          if (mc) d.componentId = mc.id;
          else if (!unsupported.some((u) => u.id === n.id && u.member === "mainComponent")) {
            d.componentExternal = true;
            recordUnsupported(n.id, "mainComponent", "instance has no main component");
          }
          d._childrenExpanded = true;
          d.children = [];
          for (const c of n.children ?? []) d.children.push(await toView(c, forMaster, true));
          return d;
        }
        if (!mc) {
          d["componentExternal"] = true;
          recordUnsupported(n.id, "mainComponent", "instance has no main component");
          if (Array.isArray(n.children) && n.children.length) {
            d.children = [];
            for (const c of n.children) d.children.push(await toView(c, forMaster, expandChildren));
          }
          return d;
        }
        d.componentId = mc.id;
        await needMaster(mc, n);
        const { ov, derived, hasSlot } = await overridesOf(n, mc);
        const symbolData = {};
        if (ov.length) symbolData.symbolOverrides = ov;
        if (typeof d.uniformScaleFactor === "number") symbolData.uniformScaleFactor = d.uniformScaleFactor;
        if (Object.keys(symbolData).length) d.symbolData = symbolData;
        if (derived.length) d.derivedSymbolData = derived;
        // SLOT assignments can replace even an equal-sized subtree below a nested instance.
        // Keep its live children and master identity so the importer can still bind overrides.
        const expanded = expandChildren || hasSlot;
        if (expanded || hasStructuralDiff(masters.get(mc.id), n)) {
          d._childrenExpanded = true;
          d.children = [];
          for (const c of n.children ?? []) d.children.push(await toView(c, forMaster, true));
        } else {
          await queueInstanceRasters(n, mc);
        }
        return d;
      }
      queueRaster(n);
      if (Array.isArray(n.children) && n.children.length) {
        d.children = [];
        for (const c of n.children) d.children.push(await toView(c, forMaster, expandChildren));
      }
      return d;
    };

    const toView = async (n, forMaster, expandChildren = false) => {
      const startsInstance = snapshotNode && !instanceReads && n.type === "INSTANCE";
      if (startsInstance) instanceReads = new WeakMap();
      let d;
      try {
        d = await toViewRaw(n, forMaster, expandChildren);
      } finally {
        if (startsInstance) instanceReads = null;
      }
      scanNodes += 1;
      if (!forMaster) stageDone += 1;
      progress();
      await maybeYield();
      return d;
    };

    const exportedFlat = [];
    const children = [];
    checkCancelled();
    const MAX_STAGE_SNAPSHOTS = 4;
    const SINGLE_SNAP_MAX_W = 560;
    const MULTI_SNAP_MAX_W = 280;
    // Snapshots render independent input roots: float the batch so scan starts immediately,
    // and join it right after traversal. Errors inside are per-item; the outer catch only
    // sees cancellation, which the scan side reports on its own.
    const snapDone = (async () => {
      if (!onSnapshot) return;
      const snapRoots = [];
      const seenSnapIds = new Set();
      const preferredId = figma.currentPage?.id;
      const orderedInputs = preferredId
        ? [...inputs.filter((inp) => inp.id === preferredId), ...inputs.filter((inp) => inp.id !== preferredId)]
        : inputs;
      for (const inp of orderedInputs) {
        for (const r of pruneOverlappingRoots(inp.roots ?? [])) {
          if (
            r
            && r.id
            && !seenSnapIds.has(r.id)
            && r.visible !== false
            && typeof r.exportAsync === "function"
            && Number.isFinite(r.width)
            && Number.isFinite(r.height)
            && r.width > 0
            && r.height > 0
          ) {
            seenSnapIds.add(r.id);
            snapRoots.push(r);
            if (snapRoots.length >= MAX_STAGE_SNAPSHOTS) break;
          }
        }
        if (snapRoots.length >= MAX_STAGE_SNAPSHOTS) break;
      }
      if (!snapRoots.length) return;
      const maxW = snapRoots.length === 1 ? SINGLE_SNAP_MAX_W : MULTI_SNAP_MAX_W;
      const snaps = await mapConcurrent(snapRoots, MAX_STAGE_SNAPSHOTS, async (r, i) => {
        checkCancelled();
        try {
          const snapW = Math.max(1, Math.min(maxW, Math.round(r.width * 2)));
          const snapBytes = await r.exportAsync({ format: "PNG", constraint: { type: "WIDTH", value: snapW } });
          return { b64: figma.base64Encode(snapBytes), w: r.width, h: r.height, i };
        } catch (err) {
          if (err && err.cancelled) throw err;
          recordUnsupported(r.id, "snapshot", errMsg(err));
          return null;
        }
      });
      for (const s of snaps) {
        if (!s) continue;
        checkCancelled();
        onSnapshot(s.b64, s.w, s.h, { index: s.i, total: snapRoots.length });
      }
    })().catch((e) => {
      if (!e || !e.cancelled) recordUnsupported("snapshots", "snapshot", errMsg(e));
    });
    enterPhase("scan", 0);
    for (let i = 0; i < inputs.length; i += 1) {
      const input = inputs[i];
      const prunedRoots = pruneOverlappingRoots(input.roots);
      const view = [];
      for (const r of prunedRoots) view.push(await toView(r, false));
      const canvasSpd = input.page ? readSharedPluginData(input.page) : null;
      children.push({
        id: input.id,
        type: "CANVAS",
        name: input.name,
        ...(canvasSpd ? { sharedPluginData: canvasSpd } : {}),
        children: view,
      });
      exportedFlat.push(...prunedRoots);
    }
    await snapDone;

    const imageTotal = disableImages ? 0 : Object.keys(images).length;
    const rasterTotal = rasterNodes.length;
    const exportedRootIds = new Set(exportedFlat.map((r) => r.id));
    const previewCandidates = new Set();
    if (wantPreviews) {
      for (const id of masterNodes.keys()) {
        if (!exportedRootIds.has(id)) previewCandidates.add(id);
      }
      for (const r of exportedFlat) {
        if (typeof r.exportAsync === "function") previewCandidates.add(r.id);
      }
    }
    const previewTotal = previewCandidates.size;
    weightDone = 0;
    weightTotal = IMAGE_UNIT_WEIGHT * imageTotal + rasterTotal + previewTotal;

    // Start small component previews alongside asset work. Publish them only
    // during the normal preview phase, in original order. Root previews can
    // be much larger and remain on demand. Stop admitting speculative work
    // once 12 MiB has completed, plus at most four in-flight previews.
    const prepared = new Map();
    const PREVIEW_PREFETCH_BYTES = 12 * 1024 * 1024;
    let stopPreparing = false;
    const renderPreview = async (job) => {
      try {
        const bytes = await job.n.exportAsync({ format: "PNG", constraint: { type: "WIDTH", value: Math.max(1, Math.min(job.cap, Math.round(job.n.width))) } });
        return { bytes };
      } catch (error) {
        return { error };
      }
    };
    if (wantPreviews && options.prefetchPreviews === true && rasterTotal > 0) {
      let retained = 0;
      const jobs = [];
      for (const [id, mc] of masterNodes) {
        if (!exportedRootIds.has(id)) jobs.push({ id, n: mc, cap: 480 });
      }
      void mapConcurrent(jobs, 4, async (job) => {
        if (stopPreparing || retained >= PREVIEW_PREFETCH_BYTES || isCancelledOpt?.()) return;
        const task = renderPreview(job);
        prepared.set(job.id, task);
        const result = await task;
        retained += result.bytes?.length ?? 0;
      }).catch(() => {
        // Prepared render failures are values, reported in the normal loop.
        // If scheduling itself breaks, leave all unqueued jobs on demand.
        stopPreparing = true;
      });
    }

    if (imageTotal > 0) enterPhase("images", imageTotal);
    if (!disableImages) {
      // Batches overlap native byte-fetch latency within a batch while emission order and peak memory stay bounded.
      const IMAGE_BATCH = 8;
      const hashes = Object.keys(images);
      const bumpImage = () => {
        weightDone += IMAGE_UNIT_WEIGHT;
        stageDone += 1;
        progress();
      };
      for (let start = 0; start < hashes.length; start += IMAGE_BATCH) {
        checkCancelled();
        const batch = await mapConcurrent(hashes.slice(start, start + IMAGE_BATCH), IMAGE_BATCH, async (h) => {
          const img = figma.getImageByHash(h);
          if (!img) {
            recordUnsupported(h, "image.bytes", "getImageByHash returned null");
            delete images[h];
            bumpImage();
            return null;
          }
          let bytes;
          try {
            bytes = await img.getBytesAsync();
          } catch (e) {
            recordUnsupported(h, "image.bytes", String((e && e.message) || e));
            delete images[h];
            bumpImage();
            return null;
          }
          const path = `images/${h}${extOf(bytes)}`;
          images[h] = path;
          const b64 = figma.base64Encode(bytes);
          bumpImage();
          return { path, b64 };
        });
        for (const f of batch) {
          if (f) emitUniqueImage(f.path, f.b64);
        }
      }
    }

    const rasters = {};
    if (rasterTotal > 0) enterPhase("rasters", rasterTotal);
    const RASTER_BATCH = 4;
    for (let start = 0; start < rasterNodes.length; start += RASTER_BATCH) {
      checkCancelled();
      const batch = await mapConcurrent(rasterNodes.slice(start, start + RASTER_BATCH), RASTER_BATCH, async (entry) => {
        const n = entry.node ?? entry;
        const key = entry.key ?? n.id;
        const layerName = n.name ?? "";
        const bump = () => {
          weightDone += 1;
          stageDone += 1;
          progress(layerName);
        };
        let bytes;
        try {
          bytes = await n.exportAsync({ format: "PNG", constraint: { type: "SCALE", value: 2 } });
        } catch (e) {
          recordUnsupported(key, "raster", String((e && e.message) || e));
          bump();
          return null;
        }
        const p = `rasters/${key.replace(/[:;]/g, "-")}.png`;
        const b64 = figma.base64Encode(bytes);
        bump();
        return { p, b64, key };
      });
      for (const f of batch) {
        if (!f) continue;
        emitUniqueImage(f.p, f.b64);
        rasters[f.key] = f.p;
      }
    }

    stopPreparing = true;
    const previews = {};
    if (wantPreviews) {
      const previewedIds = new Set();
      if (previewTotal > 0) enterPhase("previews", previewTotal);
      const jobs = [];
      for (const [id, mc] of masterNodes) {
        if (exportedRootIds.has(id) || previewedIds.has(id)) continue;
        previewedIds.add(id);
        jobs.push({ id, n: mc, cap: 480 });
      }
      for (const r of exportedFlat) {
        if (previewedIds.has(r.id) || typeof r.exportAsync !== "function") continue;
        previewedIds.add(r.id);
        jobs.push({ id: r.id, n: r, cap: 1920 });
      }
      const PREVIEW_BATCH = 4;
      for (let start = 0; start < jobs.length; start += PREVIEW_BATCH) {
        checkCancelled();
        const batch = await mapConcurrent(jobs.slice(start, start + PREVIEW_BATCH), PREVIEW_BATCH, async (job) => {
          const bump = () => {
            weightDone += 1;
            stageDone += 1;
            progress(job.n.name ?? "");
          };
          let bytes;
          try {
            const result = await (prepared.get(job.id) ?? renderPreview(job));
            prepared.delete(job.id);
            if ("error" in result) throw result.error;
            bytes = result.bytes;
          } catch (e) {
            recordUnsupported(job.id, "preview", String((e && e.message) || e));
            bump();
            return null;
          }
          const path = `previews/${job.id.replace(/[:;]/g, "-")}.png`;
          const b64 = figma.base64Encode(bytes);
          bump();
          return { path, b64, id: job.id };
        });
        for (const f of batch) {
          if (!f) continue;
          emitUniqueImage(f.path, f.b64);
          previews[f.id] = f.path;
        }
      }
    }

    const orphanMasters = [...masters.values()].filter((m) => !emitted.has(m.id));
    const deps = [];
    const sets = new Map();
    for (const m of orphanMasters) {
      const s = setOf.get(m.id);
      if (!s) {
        deps.push(m);
        continue;
      }
      if (!sets.has(s.id)) {
        const node = {
          id: s.id,
          type: "COMPONENT_SET",
          name: s.name,
          ...(s.key ? { componentKey: s.key } : {}),
          children: [],
        };
        sets.set(s.id, node);
        deps.push(node);
      }
      sets.get(s.id).children.push(m);
    }
    if (deps.length) {
      children.push({ id: "0:dependencies", type: "CANVAS", name: "Internal Only Canvas", internalOnly: true, children: deps });
    }

    return {
      children, images, rasters, previews, imageFiles, unsupported,
      masterIds: [...masters.keys()],
      selection: exportedFlat.map((r) => r.id),
    };
  };

  const assemble = (r, meta) => {
    closePhase();
    const totalMs = Date.now() - exportStartedAt;
    const parts = Object.entries(phaseMs).map(([p, ms]) => `${p} ${(ms / 1000).toFixed(1)}s`);
    try {
      console.log(`[roundtrip] export timing: ${parts.join(" · ")} · total ${(totalMs / 1000).toFixed(1)}s · ${scanNodes} nodes scanned`);
    } catch (e) { /* console unavailable: timing is diagnostics only */ }
    return {
    name: `${rootName ?? "Document"} (plugin export)`,
    document: { id: "0:0", type: "DOCUMENT", name: rootName ?? "Document", children: r.children },
    images: r.images,
    ...(Object.keys(r.rasters).length ? { rasters: r.rasters } : {}),
    ...(r.unsupported?.length ? { unsupported: r.unsupported } : {}),
    _origin: {
      kind: "plugin",
      fileKey,
      fileKeySource,
      capturedAt: new Date().toISOString(),
      timing: { phases: phaseMs, totalMs, scanNodes },
      ...(Object.keys(metaErrors).length ? { metaErrors } : {}),
      editorType,
      rootName,
      scope: meta.scope,
      selection: r.selection,
      masters: r.masterIds,
      previews: r.previews,
      ...(meta.pages ? { pages: meta.pages } : {}),
    },
    ...(r.imageFiles.length ? { _imageFiles: r.imageFiles } : {}),
    };
  };

  if (!fileKey && typeof payload.fileKey === "string" && payload.fileKey) {
    fileKey = payload.fileKey;
    fileKeySource = "link";
  }

  if (payload.scope === "document") {
    // A headless page may expose loadAsync while its sections are still incomplete.
    const loadDocument = typeof figma.loadAllPagesAsync === "function";
    if (loadDocument) await figma.loadAllPagesAsync();
    const allPages = [...figma.root.children];
    const inputs = [];
    for (const page of allPages) {
      if (!loadDocument && page !== figma.currentPage && typeof page.loadAsync === "function") await page.loadAsync();
      inputs.push({ id: page.id, name: page.name, page, roots: [...page.children] });
    }
    const r = await extractScope(inputs, false);
    return assemble(r, { scope: "document", pages: inputs.map((i) => ({ id: i.id, name: i.name })) });
  }

  const wanted = payload.nodeIds ?? (payload.nodeId ? [payload.nodeId] : []);
  const picked = [];
  for (const id of wanted) {
    const n = await figma.getNodeByIdAsync(id);
    if (!n) throw new Error(`export-doc: nodeId ${id} not found`);
    picked.push(n);
  }

  const selected = [...figma.currentPage.selection];
  let roots;
  let scope;
  if (picked.length) {
    roots = picked;
    scope = "nodeIds";
  } else if (payload.scope === "selection") {
    if (!selected.length) throw new Error("export-doc: scope is selection but nothing is selected");
    roots = selected;
    scope = "selection";
  } else if (payload.scope === "page") {
    roots = [];
    scope = "page";
  } else {
    roots = selected;
    scope = selected.length ? "selection" : "page";
  }
  const exported = roots.length ? roots : [...figma.currentPage.children];
  const input = { id: figma.currentPage.id, name: figma.currentPage.name, page: figma.currentPage, roots: exported };
  const r = await extractScope([input], scope !== "page");
  return assemble(r, { scope });
}
