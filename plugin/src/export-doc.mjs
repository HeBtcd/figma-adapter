globalThis.__rtJob = async function (figma, options = {}) {
  const TYPE_MAP = {
    RECTANGLE: "ROUNDED_RECTANGLE", COMPONENT: "SYMBOL", COMPONENT_SET: "COMPONENT_SET",
    INSTANCE: "INSTANCE", FRAME: "FRAME", GROUP: "GROUP", TEXT: "TEXT", VECTOR: "VECTOR",
    ELLIPSE: "ELLIPSE", LINE: "LINE", BOOLEAN_OPERATION: "BOOLEAN_OPERATION",
    SECTION: "SECTION", SLICE: "SLICE", STAR: "STAR", POLYGON: "REGULAR_POLYGON",
  };
  const lose = (id, member, why) => {
    throw new Error(`export-doc: cannot export ${member} of ${id}: ${why}`);
  };

  let fileKey = null, fileKeyError = null, editorType = null, rootName = null;
  try { fileKey = figma.fileKey ?? null; } catch (e) { fileKeyError = String((e && e.message) || e); }
  try { editorType = figma.editorType ?? null; } catch (e) {  }
  try { rootName = figma.root.name ?? null; } catch (e) {  }
  let fileKeySource = fileKey ? "plugin" : "none";

  const onProgress = typeof globalThis.__rtOnProgress === "function" ? globalThis.__rtOnProgress : null;
  const onImageRaw = typeof globalThis.__rtOnImage === "function" ? globalThis.__rtOnImage : null;
  let done = 0;
  let total = 0;
  const progress = () => { if (onProgress) onProgress(done, total); };
  const emitImage = (imageFiles, path, b64) => {
    if (onImageRaw) onImageRaw(path, b64);
    else imageFiles.push({ path, b64 });
  };

  const sizeOf = (n) => 1 + (n.type === "INSTANCE" ? 0 : (n.children ?? []).reduce((a, c) => a + sizeOf(c), 0));
  const previewsOf = (n) => (n.type === "COMPONENT" ? 1 : 0) + (n.type === "INSTANCE" ? 0 : (n.children ?? []).reduce((a, c) => a + previewsOf(c), 0));

  const numUnits = (u) => {
    const unit = u?.unit;
    if (unit === "AUTO") return { units: "AUTO" };
    if (unit === "PIXELS" || unit === "PERCENT") return { value: u.value, units: unit };
    throw new Error(`export-doc: unknown NumberUnits variant ${JSON.stringify(u)}`);
  };
  const mapColor = (c, a) => (c ? { r: c.r, g: c.g, b: c.b, a: a ?? c.a ?? 1 } : undefined);
  const mapEffects = (arr) =>
    (arr ?? []).map((e) => {
      const out = { type: e.type, visible: e.visible !== false, blendMode: e.blendMode ?? "NORMAL" };
      if (e.color) out.color = mapColor(e.color);
      if (e.offset) out.offset = { x: e.offset.x, y: e.offset.y };
      if (e.radius !== undefined) out.radius = e.radius;
      if (e.spread !== undefined) out.spread = e.spread;
      if (e.type === "DROP_SHADOW" || e.type === "INNER_SHADOW") {
        out.showShadowBehindNode = typeof e.showShadowBehindNode === "boolean" ? e.showShadowBehindNode : true;
      }
      return out;
    });
  const relative = (p, c) => {
    const [[a, b, tx], [cc, d, ty]] = p, det = a * d - b * cc;
    const ia = d / det, ib = -b / det, ic = -cc / det, id = a / det;
    const itx = -(ia * tx + ib * ty), ity = -(ic * tx + id * ty);
    return [
      [ia * c[0][0] + ib * c[1][0], ia * c[0][1] + ib * c[1][1], ia * c[0][2] + ib * c[1][2] + itx],
      [ic * c[0][0] + id * c[1][0], ic * c[0][1] + id * c[1][1], ic * c[0][2] + id * c[1][2] + ity],
    ];
  };
  const guidOf = (s) => { const [a, b] = s.replace(/^I/, "").split(":").map(Number); return { sessionID: a, localID: b }; };
  const extOf = (b) => b?.[0] === 0x89 && b?.[1] === 0x50 ? ".png" : b?.[0] === 0xFF && b?.[1] === 0xD8 ? ".jpg" : b?.[0] === 0x47 && b?.[1] === 0x49 ? ".gif" : b?.[0] === 0x52 && b?.[1] === 0x49 ? ".webp" : ".png";

  const extractScope = async (inputs, wantPreviews) => {
    const images = {};
    const imageFiles = [];
    const masters = new Map();
    const masterNodes = new Map();
    const setOf = new Map();
    const emitted = new Set();
    const rasterNodes = [];
    const unsupported = [];

    const RASTER_TYPES = new Set(["VECTOR", "ELLIPSE", "STAR", "POLYGON", "LINE", "BOOLEAN_OPERATION"]);
    const visibleFill = (n) => (n.fills ?? []).some((p) => p && p.visible !== false && p.type);
    const radiiOf = (n) => {
      if (n.cornerRadius === figma.mixed)
        return [n.topLeftRadius, n.topRightRadius, n.bottomLeftRadius, n.bottomRightRadius];
      return [n.cornerRadius];
    };
    const needsRaster = (n) => {
      if (options?.disableRaster) return false;
      if (RASTER_TYPES.has(n.type)) return true;
      if (!["RECTANGLE", "FRAME"].includes(n.type)) return false;
      return visibleFill(n) && radiiOf(n).some((r) => typeof r === "number" && r > 0);
    };
    const queueRaster = (n) => { if (needsRaster(n)) rasterNodes.push(n); };

    const LOOK_KEYS = ["fills", "strokes", "strokeWeight", "width", "height",
      "cornerRadius", "topLeftRadius", "topRightRadius", "bottomLeftRadius", "bottomRightRadius"];
    const lookOf = (n) => {
      const o = { width: n.width, height: n.height };
      for (const k of LOOK_KEYS) if (k in n) o[k] = n[k] === figma.mixed ? "mixed" : n[k];
      return JSON.stringify(o);
    };
    const memberById = (mc, id) => mc.findOne((x) => x.id === id);
    const queueInstanceRasters = async (inst) => {
      const seen = new Set();
      for (const n of inst.findAll(() => true)) {
        if (n.type === "INSTANCE") continue;
        if (!needsRaster(n)) continue;
        const sid = n.id.split(";").pop();
        if (seen.has(sid)) continue;
        seen.add(sid);
        const mm = memberById(await inst.getMainComponentAsync(), sid);
        if (mm && lookOf(n) === lookOf(mm)) continue;
        rasterNodes.push({ node: n, key: n.id });
      }
    };

    const mapPaint = (p) => {
      if (!p || !p.type) return p;
      const out = { type: p.type };
      if (p.visible !== undefined) out.visible = p.visible;
      if (p.opacity !== undefined) out.opacity = p.opacity;
      out.blendMode = p.blendMode ?? "NORMAL";
      if (p.type === "SOLID") { out.color = mapColor(p.color); return out; }
      if (p.type === "IMAGE") {
        const h = p.imageHash;
        if (h) {
          out.image = { hash: h };
          images[h] = `images/${h}.png`;
        }
        if (p.scaleMode) out.imageScaleMode = p.scaleMode;
        if (p.imageTransform) out.transform = {
          m00: p.imageTransform[0][0], m01: p.imageTransform[0][1], m02: p.imageTransform[0][2],
          m10: p.imageTransform[1][0], m11: p.imageTransform[1][1], m12: p.imageTransform[1][2],
        };
        return out;
      }
      if (p.gradientStops)
        out.gradientStops = p.gradientStops.map((s) => ({ position: s.position, color: mapColor(s.color) }));
      if (p.gradientTransform) out.gradientTransform = {
        m00: p.gradientTransform[0][0], m01: p.gradientTransform[0][1], m02: p.gradientTransform[0][2],
        m10: p.gradientTransform[1][0], m11: p.gradientTransform[1][1], m12: p.gradientTransform[1][2],
      };
      return out;
    };

    const membersOf = (n) => {
      const d = {};
      d.type = TYPE_MAP[n.type] ?? n.type;
      if (!TYPE_MAP[n.type]) unsupported.push({ id: n.id, member: "type", detail: n.type });
      d.name = n.name;
      if ("relativeTransform" in n && n.relativeTransform) {
        const pa = n.parent && "absoluteTransform" in n.parent ? n.parent.absoluteTransform : null;
        const t = pa && n.absoluteTransform ? relative(pa, n.absoluteTransform) : n.relativeTransform;
        d.transform = { m00: t[0][0], m01: t[0][1], m02: t[0][2], m10: t[1][0], m11: t[1][1], m12: t[1][2] };
      }
      if (n.width !== undefined && n.height !== undefined) d.size = { x: n.width, y: n.height };
      if (n.opacity !== undefined) d.opacity = n.opacity;
      if (typeof n.blendMode === "string") d.blendMode = n.blendMode;
      if (n.visible !== undefined) d.visible = n.visible;
      if (n.locked) d.locked = true;
      if (Array.isArray(n.fills)) d.fillPaints = n.fills.map(mapPaint).filter(Boolean);
      if (Array.isArray(n.strokes)) d.strokePaints = n.strokes.map(mapPaint).filter(Boolean);
      if (n.strokeWeight === figma.mixed) {
        d.borderStrokeWeightsIndependent = true;
        d.borderTopWeight = n.strokeTopWeight;
        d.borderBottomWeight = n.strokeBottomWeight;
        d.borderLeftWeight = n.strokeLeftWeight;
        d.borderRightWeight = n.strokeRightWeight;
      } else if (n.strokeWeight !== undefined) d.strokeWeight = n.strokeWeight;
      if (n.strokeAlign) d.strokeAlign = n.strokeAlign;
      if (n.strokeJoin) d.strokeJoin = n.strokeJoin;
      if (typeof n.strokeCap === "string") d.strokeCap = n.strokeCap;
      if (typeof n.strokeMiterLimit === "number") d.strokeMiterLimit = n.strokeMiterLimit;
      if (Array.isArray(n.dashPattern) && n.dashPattern.length) d.dashPattern = n.dashPattern;
      if (Array.isArray(n.effects)) d.effects = mapEffects(n.effects);
      if (n.cornerRadius === figma.mixed) d.rectangleCornerRadiiIndependent = true;
      else if (n.cornerRadius !== undefined) d.cornerRadius = n.cornerRadius;
      for (const [api, wire] of [["topLeftRadius","rectangleTopLeftCornerRadius"],["topRightRadius","rectangleTopRightCornerRadius"],
        ["bottomLeftRadius","rectangleBottomLeftCornerRadius"],["bottomRightRadius","rectangleBottomRightCornerRadius"]])
        if (n[api] !== undefined) d[wire] = n[api];
      if (n.constraints) { d.horizontalConstraint = n.constraints.horizontal; d.verticalConstraint = n.constraints.vertical; }
      if ("clipsContent" in n) d.frameMaskDisabled = n.clipsContent === false;
      if ("isMask" in n) { d.mask = n.isMask === true; if (n.isMask && n.maskType) d.maskType = n.maskType; }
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
      if ("layoutMode" in n && n.layoutMode && n.layoutMode !== "NONE") {
        d.stackMode = n.layoutMode;
        if (n.itemSpacing !== undefined) d.stackSpacing = n.itemSpacing;
        if (n.layoutWrap !== undefined) d.layoutWrap = n.layoutWrap;
        if (n.counterAxisSpacing !== undefined && n.counterAxisSpacing !== null) d.counterAxisSpacing = n.counterAxisSpacing;
        if (n.primaryAxisAlignItems) d.stackPrimaryAlignItems = n.primaryAxisAlignItems;
        if (n.counterAxisAlignItems) d.stackCounterAlignItems = n.counterAxisAlignItems;
        const SIZE_MAP = { FIXED: "FIXED", AUTO: "RESIZE_TO_FIT_WITH_IMPLICIT_SIZE" };
        if (n.primaryAxisSizingMode) d.stackPrimarySizing = SIZE_MAP[n.primaryAxisSizingMode] ?? n.primaryAxisSizingMode;
        if (n.counterAxisSizingMode) d.stackCounterSizing = SIZE_MAP[n.counterAxisSizingMode] ?? n.counterAxisSizingMode;
        if (n.paddingLeft !== undefined) d.stackHorizontalPadding = n.paddingLeft;
        if (n.paddingTop !== undefined) d.stackVerticalPadding = n.paddingTop;
        if (n.paddingBottom !== undefined) d.stackPaddingBottom = n.paddingBottom;
        if (n.paddingRight !== undefined) d.stackPaddingRight = n.paddingRight;
      }
      if (n.arcData) d.arcData = n.arcData;
      if (typeof n.pointCount === "number") d.pointCount = n.pointCount;
      if (typeof n.innerRadius === "number") d.innerRadius = n.innerRadius;
      try { if (n.componentPropertyDefinitions) d.componentPropertyDefinitions = n.componentPropertyDefinitions; } catch {}
      try { if (n.componentPropertyReferences) d.componentPropertyReferences = n.componentPropertyReferences; } catch {}
      try { if (n.componentProperties) d.componentProperties = n.componentProperties; } catch {}
      if (n.type === "TEXT") {
        const chars = n.characters ?? "";
        d.textData = {
          characters: chars,
          lines: chars.split("\n").map(() => ({ lineType: "PLAIN", styleId: 0, indentationLevel: 0,
            sourceDirectionality: "AUTO", listStartOffset: 0, isFirstLineOfList: false })),
        };
        if (typeof n.paragraphIndent === "number") d.paragraphIndent = n.paragraphIndent;
        if (typeof n.paragraphSpacing === "number") d.paragraphSpacing = n.paragraphSpacing;
        if (typeof n.textDecoration === "string") d.textDecoration = n.textDecoration;
        const RANGED = {
          fontName: (v) => ({ family: v.family, style: v.style, postscript: `${v.family}-${v.style.replace(/\s+/g, "")}` }),
          fontSize: (v) => v,
          letterSpacing: numUnits,
          lineHeight: numUnits,
          textCase: (v) => v,
          fills: (v) => v.map(mapPaint).filter(Boolean),
        };
        const WIRE = { fills: "fillPaints" };
        const mixed = Object.keys(RANGED).filter((k) => n[k] === figma.mixed);
        const segs = mixed.length ? n.getStyledTextSegments(mixed) : [];
        for (const [k, map] of Object.entries(RANGED)) {
          if (k === "fills" && !mixed.includes(k)) continue;
          const v = mixed.includes(k) ? segs[0]?.[k] : n[k];
          if (v !== undefined && v !== null) d[WIRE[k] ?? k] = map(v);
        }
        if (segs.length)
          d.styledTextSegments = segs.map((s) => {
            const o = { start: s.start, end: s.end };
            for (const k of mixed) o[k] = RANGED[k](s[k]);
            return o;
          });
        if (n.textAlignHorizontal) d.textAlignHorizontal = n.textAlignHorizontal;
        if (n.textAlignVertical) d.textAlignVertical = n.textAlignVertical;
        if (n.textAutoResize) d.textAutoResize = n.textAutoResize;
      }
      if (n.type === "VECTOR" || n.type === "BOOLEAN_OPERATION") {
        let vp;
        try { vp = n.vectorPaths; } catch (e) { lose(n.id, "vectorPaths", e.message); }
        if (Array.isArray(vp) && vp.length)
          d.fillGeometry = vp.map((p) => ({ path: p.data, windingRule: p.windingRule === "ODD" ? "EVENODD" : "NONZERO", overrideID: 0 }));
        if (n.type === "BOOLEAN_OPERATION" && n.booleanOperation) d.booleanOperation = n.booleanOperation;
      }
      return d;
    };

    const birthIds = (view, inst) => {
      const vs = view.children ?? [], ns = inst.children ?? [];
      if (vs.length !== ns.length) lose(inst.id, "overrideKey", "instance and master differ in shape");
      vs.forEach((v, i) => {
        const born = ns[i].id.split(";").pop();
        if (born !== v.id) v.overrideKey = guidOf(born);
        if (v.type !== "INSTANCE") birthIds(v, ns[i]);
      });
    };

    const needMaster = async (mc, inst) => {
      if (masters.has(mc.id)) return;
      total += sizeOf(mc);
      const view = await toView(mc, true);
      birthIds(view, inst);
      masters.set(mc.id, view);
      masterNodes.set(mc.id, mc);
    };

    const overridesOf = async (inst) => {
      for (const { id, overriddenFields } of inst.overrides ?? [])
        if (overriddenFields.some((f) => f === "vectorNetwork" || f === "vectorPaths")) lose(id, "override", "vector geometry");
      const out = [];
      for (const node of inst.findAll(() => true)) {
        const { type, fillGeometry, booleanOperation, ...shown } = membersOf(node);
        const entry = { guidPath: { guids: node.id.split(";").slice(1).map(guidOf) }, ...shown };
        if (node.type === "INSTANCE") {
          const mc = await node.getMainComponentAsync();
          if (!mc) lose(node.id, "mainComponent", "nested instance has no main component");
          await needMaster(mc, node);
          entry.overriddenSymbolID = guidOf(mc.id);
        }
        out.push(entry);
      }
      return out;
    };

    const toViewRaw = async (n, forMaster) => {
      const d = { id: n.id, ...membersOf(n) };
      if (!forMaster) emitted.add(n.id);
      if (n.type === "COMPONENT") {
        if (n.key) d.componentKey = n.key;
        if (n.parent?.type === "COMPONENT_SET") setOf.set(n.id, { id: n.parent.id, name: n.parent.name });
        masterNodes.set(n.id, n);
      }
      if (n.type === "INSTANCE") {
        let mc;
        try { mc = await n.getMainComponentAsync(); } catch (e) { lose(n.id, "mainComponent", e.message); }
        if (!mc) lose(n.id, "mainComponent", "instance has no main component");
        d.componentId = mc.id;
        await needMaster(mc, n);
        const ov = await overridesOf(n);
        if (ov.length) d.symbolData = { symbolOverrides: ov };
        await queueInstanceRasters(n);
        return d;
      }
      queueRaster(n);
      if (Array.isArray(n.children) && n.children.length) {
        d.children = [];
        for (const c of n.children) d.children.push(await toView(c, forMaster));
      }
      return d;
    };

    const toView = async (n, forMaster) => {
      const d = await toViewRaw(n, forMaster);
      done += 1;
      progress();
      return d;
    };

    const exportedFlat = [];
    const children = [];
    for (const input of inputs) {
      const view = [];
      for (const r of input.roots) view.push(await toView(r, false));
      children.push({ id: input.id, type: "CANVAS", name: input.name, children: view });
      exportedFlat.push(...input.roots);
    }

    const imageTotal = Object.keys(images).length;
    total += imageTotal;
    progress();
    for (const h of Object.keys(images)) {
      const img = figma.getImageByHash(h);
      if (!img) lose(`image ${h}`, "bytes", "getImageByHash returned null");
      let bytes;
      try { bytes = await img.getBytesAsync(); } catch (e) { lose(`image ${h}`, "bytes", e.message); }
      images[h] = `images/${h}${extOf(bytes)}`;
      emitImage(imageFiles, images[h], figma.base64Encode(bytes));
      done += 1;
      progress();
    }

    const rasters = {};
    const rasterTotal = rasterNodes.length;
    total += rasterTotal;
    progress();
    for (const entry of rasterNodes) {
      const n = entry.node ?? entry, key = entry.key ?? n.id;
      let node = n, clone = null;
      if ((n.children ?? []).length) {
        clone = n.clone();
        for (const c of [...clone.children]) c.remove();
        node = clone;
      }
      let bytes;
      try { bytes = await node.exportAsync({ format: "PNG", constraint: { type: "SCALE", value: 2 } }); }
      catch (e) { clone?.remove(); lose(key, "raster", e.message); }
      clone?.remove();
      const p = `rasters/${key.replace(/[:;]/g, "-")}.png`;
      emitImage(imageFiles, p, figma.base64Encode(bytes));
      rasters[key] = p;
      done += 1;
      progress();
    }

    const previews = {};
    if (wantPreviews) {
      total += [...masterNodes.keys()].filter((id) => !exportedFlat.includes(masterNodes.get(id))).length + exportedFlat.length;
      progress();
      for (const [id, mc] of masterNodes) {
        if (exportedFlat.includes(mc)) continue;
        let bytes;
        try { bytes = await mc.exportAsync({ format: "PNG", constraint: { type: "WIDTH", value: Math.max(1, Math.min(480, Math.round(mc.width))) } }); }
        catch (e) { continue; }
        const path = `previews/${id.replace(/[:;]/g, "-")}.png`;
        emitImage(imageFiles, path, figma.base64Encode(bytes));
        previews[id] = path;
        done += 1;
        progress();
      }
      for (const r of exportedFlat) {
        if (typeof r.exportAsync !== "function") continue;
        let bytes;
        try { bytes = await r.exportAsync({ format: "PNG", constraint: { type: "WIDTH", value: Math.max(1, Math.min(1920, Math.round(r.width))) } }); }
        catch (e) { lose(r.id, "preview", e.message); }
        const path = `previews/${r.id.replace(/[:;]/g, "-")}.png`;
        emitImage(imageFiles, path, figma.base64Encode(bytes));
        previews[r.id] = path;
        done += 1;
        progress();
      }
    }

    const orphanMasters = [...masters.values()].filter((m) => !emitted.has(m.id));
    const deps = [], sets = new Map();
    for (const m of orphanMasters) {
      const s = setOf.get(m.id);
      if (!s) { deps.push(m); continue; }
      if (!sets.has(s.id)) { const node = { id: s.id, type: "COMPONENT_SET", name: s.name, children: [] }; sets.set(s.id, node); deps.push(node); }
      sets.get(s.id).children.push(m);
    }
    if (deps.length)
      children.push({ id: "0:dependencies", type: "CANVAS", name: "Internal Only Canvas", children: deps });

    return {
      children, images, rasters, previews, imageFiles, unsupported,
      masterIds: [...masters.keys()],
      selection: exportedFlat.map((r) => r.id),
    };
  };

  const assemble = (r, meta) => ({
    name: `${figma.root.name} (plugin export)`,
    document: { id: "0:0", type: "DOCUMENT", name: figma.root.name, children: r.children },
    images: r.images,
    ...(Object.keys(r.rasters).length ? { rasters: r.rasters } : {}),
    ...(r.unsupported?.length ? { unsupported: r.unsupported } : {}),
    _origin: {
      kind: "plugin", fileKey, fileKeySource, capturedAt: new Date().toISOString(),
      ...(fileKeyError ? { fileKeyError } : {}),
      editorType, rootName,
      scope: meta.scope, selection: r.selection, masters: r.masterIds, previews: r.previews,
      ...(meta.pages ? { pages: meta.pages } : {}),
    },
    ...(r.imageFiles.length ? { _imageFiles: r.imageFiles } : {}),
  });

  const payload = globalThis.__rtPayload ?? {};
  if (!fileKey && typeof payload.fileKey === "string" && payload.fileKey) {
    fileKey = payload.fileKey;
    fileKeySource = "link";
  }

  if (payload.scope === "document") {
    const allPages = [...figma.root.children];
    const inputs = [];
    for (const page of allPages) {
      if (page !== figma.currentPage) await page.loadAsync();
      inputs.push({ id: page.id, name: page.name, roots: [...page.children] });
    }
    total = inputs.reduce((a, input) => a + input.roots.reduce((x, r) => x + sizeOf(r), 0), 0);
    progress();
    const r = await extractScope(inputs, false);
    return assemble(r, { scope: "document", pages: inputs.map((i) => ({ id: i.id, name: i.name })) });
  }

  const wanted = payload.nodeIds ?? (payload.nodeId ? [payload.nodeId] : []);
  const picked = [];
  for (const id of wanted) {
    const n = await figma.getNodeByIdAsync(id);
    if (!n) lose(String(id), "nodeId", "not found");
    picked.push(n);
  }

  const selected = [...figma.currentPage.selection];
  let roots, scope;
  if (picked.length) {
    roots = picked;
    scope = "nodeIds";
  } else if (payload.scope === "selection") {
    if (!selected.length) lose("selection", "scope", "nothing selected");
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
  const previewEst = scope === "page" ? 0 : exported.reduce((a, r) => a + previewsOf(r) + 1, 0);
  bag: null;
  total = exported.reduce((a, r) => a + sizeOf(r), 0) + previewEst;
  progress();
  const input = { id: figma.currentPage.id, name: figma.currentPage.name, roots: exported };
  const r = await extractScope([input], scope !== "page");
  return assemble(r, { scope });
};
