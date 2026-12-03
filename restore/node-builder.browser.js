// Generic browser-side Figma Plugin API node reconstruction runtime (Contract A).
// Plain browser JS only: no imports, no fs, no network.
globalThis.__figmaCodecBuild = function createDesignNodeBuilder(figma, options = {}) {
  const mark = typeof options.mark === 'function' ? options.mark : (node) => node;
  const notes = Array.isArray(options.notes) ? options.notes : [];
  const stats = options.stats && typeof options.stats === 'object' ? options.stats : {};
  const bump = (key) => {
    stats[key] = (Number(stats[key]) || 0) + 1;
  };

  // Base64 decoder without assuming browser atob for binary byte fidelity
  const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const decodeBase64 = (b64) => {
    const clean = String(b64 || '').replace(/[^A-Za-z0-9+/=]/g, '');
    const len = clean.length;
    let pad = 0;
    if (len >= 2 && clean[len - 1] === '=') pad += 1;
    if (len >= 2 && clean[len - 2] === '=') pad += 1;
    const out = new Uint8Array((len * 3) / 4 - pad);
    let o = 0;
    for (let i = 0; i < len; i += 4) {
      const c0 = B64.indexOf(clean[i]);
      const c1 = B64.indexOf(clean[i + 1]);
      const c2 = clean[i + 2] === '=' ? 0 : B64.indexOf(clean[i + 2]);
      const c3 = clean[i + 3] === '=' ? 0 : B64.indexOf(clean[i + 3]);
      const n = (c0 << 18) | (c1 << 12) | (c2 << 6) | c3;
      if (o < out.length) out[o++] = (n >> 16) & 255;
      if (o < out.length) out[o++] = (n >> 8) & 255;
      if (o < out.length) out[o++] = n & 255;
    }
    return out;
  };

  const loadedFonts = new Map();
  const fallbackFontNoteKeys = new Set();
  const defaultEnsureFont = async (fontSpec) => {
    const family = String(fontSpec?.family || 'Inter');
    const style = String(fontSpec?.style || 'Regular');
    const cacheKey = `${family}\u0000${style}`;
    if (loadedFonts.has(cacheKey)) return loadedFonts.get(cacheKey);

    const isBold = /bold|heavy|black|semibold|medium/i.test(style);
    const candidates = [
      { family, style },
      { family: 'Microsoft YaHei', style: isBold ? 'Bold' : 'Regular' },
      { family: 'Inter', style: isBold ? 'Bold' : 'Regular' },
      { family: 'Inter', style: 'Regular' },
    ];
    for (const candidate of candidates) {
      try {
        await figma.loadFontAsync(candidate);
        if ((candidate.family !== family || candidate.style !== style) && !fallbackFontNoteKeys.has(cacheKey)) {
          fallbackFontNoteKeys.add(cacheKey);
          notes.push(`font fallback ${family}/${style} -> ${candidate.family}/${candidate.style}`);
        }
        loadedFonts.set(cacheKey, candidate);
        return candidate;
      } catch {}
    }
    throw new Error(`unable to load font ${family}/${style} or fallback`);
  };
  const ensureFont = typeof options.ensureFont === 'function' ? options.ensureFont : defaultEnsureFont;

  const ensureCtx = (ctx) => {
    const target = ctx && typeof ctx === 'object' ? ctx : {};
    if (!(target.imageHashMap instanceof Map)) target.imageHashMap = new Map();
    if (!(target.createdComponents instanceof Map)) target.createdComponents = new Map();
    if (!(target.masterChildPaths instanceof Map)) target.masterChildPaths = new Map();
    if (!(target.builtNodesBySpecId instanceof Map)) target.builtNodesBySpecId = new Map();
    if (!(target.componentSpecIdByLiveId instanceof Map)) target.componentSpecIdByLiveId = new Map();
    return target;
  };

  const wireUnitToFigma = (u) => {
    if (!u || typeof u !== 'object') return undefined;
    const rawUnit = u.units ?? u.unit;
    if (rawUnit === 'PIXELS' || rawUnit === 'PERCENT') return { value: Number(u.value ?? 0), unit: rawUnit };
    if (rawUnit === 'AUTO') return { unit: 'AUTO' };
    return undefined;
  };

  const wireTransformToArray = (t) => {
    if (!t || typeof t !== 'object') return undefined;
    if (Array.isArray(t)) return t;
    return [
      [Number(t.m00 ?? 1), Number(t.m01 ?? 0), Number(t.m02 ?? 0)],
      [Number(t.m10 ?? 0), Number(t.m11 ?? 1), Number(t.m12 ?? 0)],
    ];
  };

  const wirePaintToFigma = (paint, imageHashMap) => {
    if (!paint || typeof paint !== 'object' || !paint.type) return null;
    const baseOpacity = paint.opacity === undefined ? 1 : Number(paint.opacity);
    const out = {
      type: String(paint.type),
      visible: paint.visible !== false,
      blendMode: String(paint.blendMode ?? 'NORMAL'),
    };
    if (out.type === 'SOLID') {
      const c = paint.color ?? { r: 0, g: 0, b: 0 };
      const alpha = c.a === undefined ? 1 : Number(c.a);
      out.color = { r: Number(c.r ?? 0), g: Number(c.g ?? 0), b: Number(c.b ?? 0) };
      out.opacity = Math.max(0, Math.min(1, baseOpacity * alpha));
      return out;
    }
    if (out.type.startsWith('GRADIENT_')) {
      out.opacity = Math.max(0, Math.min(1, baseOpacity));
      out.gradientStops = (paint.gradientStops ?? []).map((stop) => ({
        position: Number(stop.position ?? 0),
        color: {
          r: Number(stop.color?.r ?? 0),
          g: Number(stop.color?.g ?? 0),
          b: Number(stop.color?.b ?? 0),
          a: stop.color?.a === undefined ? 1 : Number(stop.color.a),
        },
      }));
      const gt = wireTransformToArray(paint.gradientTransform);
      if (gt) out.gradientTransform = gt;
      return out;
    }
    if (out.type === 'IMAGE') {
      const oldHash = paint.image?.hash ?? paint.imageHash ?? null;
      const mapped = oldHash
        ? (imageHashMap instanceof Map ? imageHashMap.get(oldHash) : imageHashMap?.[oldHash])
        : null;
      if (!mapped) return null;
      out.imageHash = mapped;
      out.opacity = Math.max(0, Math.min(1, baseOpacity));
      out.scaleMode = String(paint.imageScaleMode ?? paint.scaleMode ?? 'FILL');
      const it = wireTransformToArray(paint.transform ?? paint.imageTransform);
      if (it) out.imageTransform = it;
      return out;
    }
    return null;
  };

  const mapEffects = (effects) => (effects ?? []).map((e) => {
    const out = {
      type: String(e.type),
      visible: e.visible !== false,
      blendMode: String(e.blendMode ?? 'NORMAL'),
    };
    if (e.color) {
      out.color = {
        r: Number(e.color.r ?? 0),
        g: Number(e.color.g ?? 0),
        b: Number(e.color.b ?? 0),
        a: e.color.a === undefined ? 1 : Number(e.color.a),
      };
    }
    if (e.offset) out.offset = { x: Number(e.offset.x ?? 0), y: Number(e.offset.y ?? 0) };
    if (e.radius !== undefined) out.radius = Number(e.radius);
    if (e.spread !== undefined) out.spread = Number(e.spread);
    if ((out.type === 'DROP_SHADOW' || out.type === 'INNER_SHADOW') && out.showShadowBehindNode === undefined) {
      out.showShadowBehindNode = true;
    }
    return out;
  });

  const applyPaintsAndGeometry = (node, spec, ctx, skipDefaultClear = false) => {
    if (Array.isArray(spec.fillPaints)) {
      const fills = spec.fillPaints.map((p) => wirePaintToFigma(p, ctx.imageHashMap)).filter(Boolean);
      try { node.fills = fills; } catch (e) { notes.push(`fills refused on ${spec.id}: ${String(e.message || e)}`); }
    } else if (!skipDefaultClear && 'fills' in node) {
      try { node.fills = []; } catch {}
    }

    if (Array.isArray(spec.strokePaints)) {
      const strokes = spec.strokePaints.map((p) => wirePaintToFigma(p, ctx.imageHashMap)).filter(Boolean);
      try { node.strokes = strokes; } catch (e) { notes.push(`strokes refused on ${spec.id}: ${String(e.message || e)}`); }
    } else if ('strokes' in node) {
      try { node.strokes = []; } catch {}
    }

    if (spec.borderStrokeWeightsIndependent) {
      try {
        if (typeof spec.borderTopWeight === 'number') node.strokeTopWeight = spec.borderTopWeight;
        if (typeof spec.borderBottomWeight === 'number') node.strokeBottomWeight = spec.borderBottomWeight;
        if (typeof spec.borderLeftWeight === 'number') node.strokeLeftWeight = spec.borderLeftWeight;
        if (typeof spec.borderRightWeight === 'number') node.strokeRightWeight = spec.borderRightWeight;
      } catch {}
    } else if (typeof spec.strokeWeight === 'number' && 'strokeWeight' in node) {
      try { node.strokeWeight = spec.strokeWeight; } catch {}
    }
    if (spec.strokeAlign && 'strokeAlign' in node) { try { node.strokeAlign = spec.strokeAlign; } catch {} }
    if (spec.strokeJoin && 'strokeJoin' in node) { try { node.strokeJoin = spec.strokeJoin; } catch {} }
    if (spec.strokeCap && 'strokeCap' in node) { try { node.strokeCap = spec.strokeCap; } catch {} }
    if (Array.isArray(spec.dashPattern) && 'dashPattern' in node) { try { node.dashPattern = spec.dashPattern; } catch {} }

    if (Array.isArray(spec.effects) && 'effects' in node) {
      try { node.effects = mapEffects(spec.effects); } catch {}
    }

    if (spec.rectangleCornerRadiiIndependent) {
      try {
        if (typeof spec.rectangleTopLeftCornerRadius === 'number') node.topLeftRadius = spec.rectangleTopLeftCornerRadius;
        if (typeof spec.rectangleTopRightCornerRadius === 'number') node.topRightRadius = spec.rectangleTopRightCornerRadius;
        if (typeof spec.rectangleBottomLeftCornerRadius === 'number') node.bottomLeftRadius = spec.rectangleBottomLeftCornerRadius;
        if (typeof spec.rectangleBottomRightCornerRadius === 'number') node.bottomRightRadius = spec.rectangleBottomRightCornerRadius;
      } catch {}
    } else if (typeof spec.cornerRadius === 'number' && 'cornerRadius' in node) {
      try { node.cornerRadius = spec.cornerRadius; } catch {}
    }

    if (typeof spec.opacity === 'number' && 'opacity' in node) node.opacity = spec.opacity;
    if (typeof spec.visible === 'boolean') node.visible = spec.visible;
    if (spec.locked === true) node.locked = true;
    if (typeof spec.frameMaskDisabled === 'boolean' && 'clipsContent' in node) {
      node.clipsContent = !spec.frameMaskDisabled;
    }
    if (spec.mask === true && 'isMask' in node) {
      try {
        node.isMask = true;
        if (spec.maskType) node.maskType = spec.maskType;
      } catch {}
    }
    if (spec.horizontalConstraint && spec.verticalConstraint && 'constraints' in node) {
      try {
        node.constraints = { horizontal: spec.horizontalConstraint, vertical: spec.verticalConstraint };
      } catch {}
    }
  };

  const applyTransformAndSize = (node, spec, parentHasAutoLayout, isLine = false, skipResize = false) => {
    if (!skipResize && spec.size && typeof node.resizeWithoutConstraints === 'function') {
      const w = Math.max(0.01, Number(spec.size.x ?? 1));
      const h = isLine ? 0 : Math.max(0.01, Number(spec.size.y ?? 1));
      try { node.resizeWithoutConstraints(w, h); } catch {}
    }
    if (!parentHasAutoLayout && spec.transform) {
      node.x = Number(spec.transform.m02 ?? 0);
      node.y = Number(spec.transform.m12 ?? 0);
      const a = Number(spec.transform.m00 ?? 1);
      const b = Number(spec.transform.m01 ?? 0);
      if (Math.abs(a - 1) > 1e-4 || Math.abs(b - 1e-4)) {
        try {
          node.rotation = (-Math.atan2(Number(spec.transform.m10 ?? 0), a) * 180) / Math.PI;
        } catch {}
      }
    }
  };

  const childrenOverlapInExport = (childSpecs, parentSpec) => {
    if (!Array.isArray(childSpecs) || childSpecs.length < 2) return new Set();
    const absIndices = new Set();
    const parentW = Math.max(1, Number(parentSpec?.size?.x ?? 0));
    const parentH = Math.max(1, Number(parentSpec?.size?.y ?? 0));
    const boxes = childSpecs.map((c, idx) => {
      if (c?.layoutPositioning === 'ABSOLUTE') absIndices.add(idx);
      const x = Number(c?.transform?.m02 ?? 0);
      const y = Number(c?.transform?.m12 ?? 0);
      const w = Math.max(0, Number(c?.size?.x ?? 0));
      const h = Math.max(0, Number(c?.size?.y ?? 0));
      return { x, y, w, h, r: x + w, b: y + h, area: w * h };
    });
    for (let i = 0; i < boxes.length; i += 1) {
      for (let j = i + 1; j < boxes.length; j += 1) {
        const ix = Math.max(0, Math.min(boxes[i].r, boxes[j].r) - Math.max(boxes[i].x, boxes[j].x));
        const iy = Math.max(0, Math.min(boxes[i].b, boxes[j].b) - Math.max(boxes[i].y, boxes[j].y));
        if (ix > 1 && iy > 1) {
          // Only mark a child ABSOLUTE when it is a container-sized backdrop layer,
          // so normal flow siblings with approximate/touching bounds remain in flow.
          const iIsBackdrop = parentW > 1 && boxes[i].w >= parentW * 0.85 && boxes[i].h >= parentH * 0.85;
          const jIsBackdrop = parentW > 1 && boxes[j].w >= parentW * 0.85 && boxes[j].h >= parentH * 0.85;
          if (iIsBackdrop && !jIsBackdrop) absIndices.add(i);
          else if (jIsBackdrop && !iIsBackdrop) absIndices.add(j);
        }
      }
    }
    return absIndices;
  };

  const applyStackLayout = (container, spec, childNodes, childSpecs) => {
    if (!spec.stackMode || !('layoutMode' in container)) return;
    const absIndices = childrenOverlapInExport(childSpecs, spec);
    try {
      container.layoutMode = spec.stackMode;
      const toSizing = (s) => (s === 'FIXED' ? 'FIXED' : 'AUTO');
      if (spec.stackPrimarySizing) container.primaryAxisSizingMode = toSizing(spec.stackPrimarySizing);
      if (spec.stackCounterSizing) container.counterAxisSizingMode = toSizing(spec.stackCounterSizing);
      if (typeof spec.stackSpacing === 'number') container.itemSpacing = spec.stackSpacing;
      if (spec.stackPrimaryAlignItems) container.primaryAxisAlignItems = spec.stackPrimaryAlignItems;
      if (spec.stackCounterAlignItems) container.counterAxisAlignItems = spec.stackCounterAlignItems;
      if (typeof spec.stackHorizontalPadding === 'number') container.paddingLeft = spec.stackHorizontalPadding;
      if (typeof spec.stackPaddingRight === 'number') container.paddingRight = spec.stackPaddingRight;
      else if (typeof spec.stackHorizontalPadding === 'number') container.paddingRight = spec.stackHorizontalPadding;
      if (typeof spec.stackVerticalPadding === 'number') container.paddingTop = spec.stackVerticalPadding;
      if (typeof spec.stackPaddingBottom === 'number') container.paddingBottom = spec.stackPaddingBottom;
      else if (typeof spec.stackVerticalPadding === 'number') container.paddingBottom = spec.stackVerticalPadding;

      for (let idx = 0; idx < childNodes.length; idx += 1) {
        const child = childNodes[idx];
        const cSpec = childSpecs?.[idx];
        if (!child || !cSpec) continue;
        if (absIndices.has(idx)) {
          try {
            child.layoutPositioning = 'ABSOLUTE';
            child.x = Number(cSpec.transform?.m02 ?? 0);
            child.y = Number(cSpec.transform?.m12 ?? 0);
            if (cSpec.size && typeof child.resizeWithoutConstraints === 'function') {
              child.resizeWithoutConstraints(Math.max(0.01, Number(cSpec.size.x ?? 1)), Math.max(0.01, Number(cSpec.size.y ?? 1)));
            }
          } catch {}
        } else {
          try {
            if (cSpec.layoutSizingHorizontal) child.layoutSizingHorizontal = cSpec.layoutSizingHorizontal;
            if (cSpec.layoutSizingVertical) child.layoutSizingVertical = cSpec.layoutSizingVertical;
          } catch {}
        }
      }
    } catch (e) {
      notes.push(`stackLayout refused on ${spec.id}: ${String(e.message || e)}`);
    }
  };

  // InstanceNode exposes resize() rather than resizeWithoutConstraints(), so probe both instead of
  // silently dropping the size when one API is unavailable.
  const resizeNode = (node, width, height) => {
    const w = Math.max(0.01, Number(width));
    const h = Math.max(0.01, Number(height));
    const attempts = ['resizeWithoutConstraints', 'resize'];
    for (const name of attempts) {
      if (typeof node?.[name] !== 'function') continue;
      try {
        node[name](w, h);
        return true;
      } catch {}
    }
    return false;
  };

  // Resizing an INSTANCE only changes its box; nested layers keep master-space sizes. Use the
  // uniform scale factor when the target is a proportional blit of the master, else fall back.
  const fitInstanceToSize = (inst, width, height) => {
    const w = Math.max(0.01, Number(width));
    const h = Math.max(0.01, Number(height));
    const fromW = Number(inst?.width ?? 0);
    const fromH = Number(inst?.height ?? 0);
    if (fromW > 0 && fromH > 0 && typeof inst.rescale === 'function') {
      const sx = w / fromW;
      const sy = h / fromH;
      if (Math.abs(sx - 1) > 1e-3 && Math.abs(sx - sy) < 1e-3) {
        try {
          inst.rescale(sx);
          bump('rescaledInstances');
          return true;
        } catch {}
      }
    }
    return resizeNode(inst, w, h);
  };

  // Vector geometry from an export is authored in the master's coordinate space; resizing a
  // vector-like layer does not rescale its path data, so scale painted paths explicitly.
  const PATH_ARGS = 'MLHVCSQTAZ';
  const scalePathData = (data, sx, sy) => {
    let cmd = '';
    let idx = 0;
    return String(data ?? '').replace(/[A-Za-z]|[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/g, (tok) => {
      if (/^[A-Za-z]$/.test(tok)) {
        cmd = tok.toUpperCase();
        idx = 0;
        return tok;
      }
      const value = Number(tok);
      if (!Number.isFinite(value)) return tok;
      const k = idx;
      idx += 1;
      if (!PATH_ARGS.includes(cmd)) return tok;
      if (cmd === 'H') return String(value * sx);
      if (cmd === 'V') return String(value * sy);
      if (cmd === 'A') return k % 7 === 0 || k % 7 === 5 ? String(value) : (k % 7 === 1 || k % 7 === 2 ? String(value * sx) : String(value * sy));
      return String(k % 2 === 0 ? value * sx : value * sy);
    });
  };

  const geometryExtent = (target) => {
    let maxX = 0;
    let maxY = 0;
    const scan = (list) => {
      for (const item of Array.isArray(list) ? list : []) {
        for (const value of item?.vertices ?? []) {
          maxX = Math.max(maxX, Number(value.x) || 0);
          maxY = Math.max(maxY, Number(value.y) || 0);
        }
      }
    };
    scan([target.vectorNetwork]);
    return { width: maxX, height: maxY };
  };

  const scaleVectorGeometry = (target, fromW, fromH, toW, toH) => {
    const extent = geometryExtent(target);
    if (!(fromW > 0) || !(fromH > 0) || Math.abs(fromW - extent.width) > Math.max(1, fromW * 0.05)) {
      if (extent.width > 0) fromW = extent.width;
    }
    if (!(fromH > 0) || Math.abs(fromH - extent.height) > Math.max(1, fromH * 0.05)) {
      if (extent.height > 0) fromH = extent.height;
    }
    if (!(fromW > 0) || !(fromH > 0)) return false;
    const sx = toW / fromW;
    const sy = toH / fromH;
    if (Math.abs(sx - 1) < 1e-4 && Math.abs(sy - 1) < 1e-4) return false;
    let scaled = false;
    try {
      const vp = target.vectorPaths;
      if (Array.isArray(vp) && vp.length > 0) {
        target.vectorPaths = vp.map((p) => ({ windingRule: p.windingRule, data: scalePathData(p.data, sx, sy) }));
        scaled = true;
      }
    } catch {}
    if (!scaled) {
      try {
        if (target.vectorNetwork && Array.isArray(target.vectorNetwork.vertices)) {
          const vn = target.vectorNetwork;
          target.vectorNetwork = {
            ...vn,
            vertices: vn.vertices.map((v) => ({ ...v, x: Number(v.x) * sx, y: Number(v.y) * sy })),
          };
          scaled = true;
        }
      } catch {}
    }
    return scaled;
  };

  // Index master descendants by spec id AND exported overrideKey: plugin exports address
  // instance sublayers by the master's birth id (overrideKey), which may differ from its node id.
  const guidKey = (g) => (g && typeof g === 'object' ? `${g.sessionID}:${g.localID}` : null);

  const recordMasterChildPaths = (specNode, pathPrefix, mapOut) => {
    const kids = specNode.children ?? [];
    for (let i = 0; i < kids.length; i += 1) {
      const child = kids[i];
      const nextPath = [...pathPrefix, i];
      const info = {
        path: nextPath,
        name: child.name,
        componentId: child.type === 'INSTANCE' ? child.componentId ?? null : null,
      };
      if (child.id) mapOut.set(String(child.id), info);
      const ok = guidKey(child.overrideKey);
      if (ok && !mapOut.has(ok)) mapOut.set(ok, info);
      if (child.type !== 'INSTANCE') recordMasterChildPaths(child, nextPath, mapOut);
    }
  };

  const liveMasterSpecId = (node, ctx) => {
    try {
      const mc = node?.mainComponent;
      if (mc && mc.id && ctx.componentSpecIdByLiveId.has(String(mc.id))) {
        return ctx.componentSpecIdByLiveId.get(String(mc.id));
      }
    } catch {}
    return null;
  };

  // Walk a multi-level guidPath: each guid addresses a sublayer of the master of the
  // instance reached so far (the outer instance first, then nested instances).
  const resolveChildByGuidPath = (inst, guidPath, rootMasterId, ctx, swappedMasters) => {
    const guids = guidPath?.guids ?? [];
    if (guids.length === 0) return null;
    let cur = inst;
    let masterId = rootMasterId;
    const prefix = [];
    for (let level = 0; level < guids.length; level += 1) {
      const gid = guidKey(guids[level]);
      prefix.push(gid);
      const meta = masterId ? ctx.masterChildPaths.get(masterId) : null;
      const info = meta?.get(gid);
      if (!info) return null;
      let next = cur;
      for (const idx of info.path) {
        if (!next || !Array.isArray(next.children) || idx >= next.children.length) {
          next = null;
          break;
        }
        next = next.children[idx];
      }
      if (!next && info.name && typeof cur.findOne === 'function') {
        next = cur.findOne((n) => n.name === info.name);
      }
      if (!next) return null;
      cur = next;
      if (level < guids.length - 1) {
        masterId = liveMasterSpecId(cur, ctx)
          ?? swappedMasters.get(prefix.join('/'))
          ?? info.componentId;
      }
    }
    return cur;
  };

  const applySymbolOverrides = async (inst, spec, ctx) => {
    const overrides = spec.symbolData?.symbolOverrides;
    if (!Array.isArray(overrides) || overrides.length === 0) return;
    const swappedMasters = new Map();
    // Overrides are applied top-down: rescaling an ancestor already carries its descendants to the
    // exported size, so a descendant size that is a proportional consequence must not be re-applied.
    for (const ov of overrides) {
      const target = resolveChildByGuidPath(inst, ov.guidPath, spec.componentId, ctx, swappedMasters);
      if (!target) {
        bump('unresolvedSymbolOverrides');
        notes.push(`unresolved symbol override on ${spec.id}: ${(ov.guidPath?.guids ?? []).map(guidKey).join('/')} (${ov.name ?? '?'})`);
        continue;
      }
      bump('appliedSymbolOverrides');
      if (ov.overriddenSymbolID && target.type === 'INSTANCE' && typeof target.swapComponent === 'function') {
        const swapId = guidKey(ov.overriddenSymbolID);
        const swapMaster = ctx.createdComponents.get(swapId);
        if (swapMaster) {
          const targetWidth = Number(target.width ?? 0);
          const targetHeight = Number(target.height ?? 0);
          try {
            target.swapComponent(swapMaster);
            swappedMasters.set((ov.guidPath?.guids ?? []).map(guidKey).join('/'), swapId);
            if (targetWidth > 0 && targetHeight > 0) fitInstanceToSize(target, targetWidth, targetHeight);
          } catch {}
        }
      }
      if (ov.size) {
        const nextW = Math.max(0.01, Number(ov.size.x ?? 1));
        const nextH = Math.max(0.01, Number(ov.size.y ?? 1));
        const fromW = Number(target.width ?? 0);
        const fromH = Number(target.height ?? 0);
        if (Math.abs(fromW - nextW) <= 0.5 && Math.abs(fromH - nextH) <= 0.5) {
          bump('inheritedSymbolSizes');
        } else {
          const ok = target.type === 'INSTANCE' ? fitInstanceToSize(target, nextW, nextH) : resizeNode(target, nextW, nextH);
          if (ok) bump('resizedSymbolOverrides');
          else notes.push(`resize refused on override ${spec.id}/${ov.name ?? '?'}`);
          if (['VECTOR', 'BOOLEAN_OPERATION', 'STAR', 'POLYGON', 'REGULAR_POLYGON', 'LINE'].includes(String(target.type))
            && !(Array.isArray(ov.fillGeometry) && ov.fillGeometry.length > 0)) {
            if (scaleVectorGeometry(target, fromW, fromH, nextW, nextH)) bump('scaledVectorOverrides');
          }
        }
      }
      if (ov.transform) {
        try { target.x = Number(ov.transform.m02 ?? target.x); } catch {}
        try { target.y = Number(ov.transform.m12 ?? target.y); } catch {}
      }
      const vectorLike = ['VECTOR', 'BOOLEAN_OPERATION', 'STAR', 'POLYGON', 'REGULAR_POLYGON', 'LINE'].includes(String(target.type));
      if (vectorLike && Array.isArray(ov.fillGeometry) && ov.fillGeometry.length > 0) {
        // Export carries the override geometry in instance space: apply it directly.
        try {
          target.vectorPaths = ov.fillGeometry.map((g) => ({
            windingRule: g.windingRule === 'ODD' || g.windingRule === 'EVENODD' ? 'EVENODD' : 'NONZERO',
            data: String(g.path ?? ''),
          }));
          bump('appliedOverrideGeometry');
        } catch {}
      }
      if (typeof ov.visible === 'boolean') target.visible = ov.visible;
      if (typeof ov.opacity === 'number' && 'opacity' in target) target.opacity = ov.opacity;
      // Stroke width is exported in the instance's own (already scaled) space, so it must be
      // applied after the resize/rescale above; setting it first lets the scale multiply it.
      if (typeof ov.strokeWeight === 'number' && 'strokeWeight' in target) {
        try { target.strokeWeight = ov.strokeWeight; } catch {}
      }
      if (Array.isArray(ov.fillPaints) && 'fills' in target) {
        try {
          target.fills = ov.fillPaints.map((p) => wirePaintToFigma(p, ctx.imageHashMap)).filter(Boolean);
        } catch {}
      }
      if (Array.isArray(ov.strokePaints) && 'strokes' in target) {
        try {
          target.strokes = ov.strokePaints.map((p) => wirePaintToFigma(p, ctx.imageHashMap)).filter(Boolean);
        } catch {}
      }
      if (target.type === 'TEXT' && ov.textData && typeof ov.textData.characters === 'string') {
        try {
          const fn = await ensureFont(ov.fontName ?? target.fontName);
          target.fontName = fn;
          target.characters = ov.textData.characters;
        } catch {}
      }
    }
  };

  const buildNodeInner = async (spec, parent, rawCtx, parentHasAutoLayout = false) => {
    const ctx = ensureCtx(rawCtx);
    const type = String(spec.type || 'FRAME');

    if (type === 'COMPONENT_SET') {
      const childComps = [];
      const childSpecs = spec.children ?? [];
      const stagingNodes = [];
      for (const childSpec of childSpecs) {
        const comp = await buildNode(childSpec, parent, ctx, false);
        stagingNodes.push({ comp, childSpec });
        if (comp.type === 'COMPONENT') childComps.push(comp);
      }
      let setNode = null;
      if (childComps.length >= 1 && typeof figma.combineAsVariants === 'function') {
        try {
          setNode = figma.combineAsVariants(childComps, parent);
          mark(setNode);
          bump('restoredComponentSets');
        } catch (err) {
          notes.push(`combineAsVariants fallback on ${spec.id} (${spec.name}): ${String(err.message || err)}`);
        }
      }
      if (!setNode) {
        setNode = mark(figma.createFrame());
        parent.appendChild(setNode);
        for (const { comp, childSpec } of stagingNodes) {
          setNode.appendChild(comp);
          comp.x = Number(childSpec.transform?.m02 ?? 0);
          comp.y = Number(childSpec.transform?.m12 ?? 0);
        }
      }
      setNode.name = spec.name || 'ComponentSet';
      applyPaintsAndGeometry(setNode, spec, ctx);
      if (spec.stackMode) {
        applyStackLayout(setNode, spec, childComps, childSpecs);
      } else {
        applyTransformAndSize(setNode, spec, parentHasAutoLayout, false, false);
        for (const { comp, childSpec } of stagingNodes) {
          comp.x = Number(childSpec.transform?.m02 ?? 0);
          comp.y = Number(childSpec.transform?.m12 ?? 0);
        }
      }
      if (!parentHasAutoLayout && spec.transform) {
        setNode.x = Number(spec.transform.m02 ?? 0);
        setNode.y = Number(spec.transform.m12 ?? 0);
      }
      return setNode;
    }

    if (type === 'SYMBOL' || type === 'COMPONENT') {
      const comp = mark(figma.createComponent());
      comp.name = spec.name || 'Component';
      parent.appendChild(comp);
      if (spec.id) {
        ctx.createdComponents.set(spec.id, comp);
        if (comp.id) ctx.componentSpecIdByLiveId.set(String(comp.id), spec.id);
        const pathMap = new Map();
        recordMasterChildPaths(spec, [], pathMap);
        ctx.masterChildPaths.set(spec.id, pathMap);
      }
      bump('restoredComponents');

      applyPaintsAndGeometry(comp, spec, ctx);
      applyTransformAndSize(comp, spec, parentHasAutoLayout, false, false);

      const childSpecs = spec.children ?? [];
      const childNodes = [];
      for (const childSpec of childSpecs) {
        childNodes.push(await buildNode(childSpec, comp, ctx, false));
      }
      if (spec.stackMode) {
        applyStackLayout(comp, spec, childNodes, childSpecs);
      }
      // Auto-layout sizing modes are authoritative and would otherwise collapse an exported
      // container back to its hugs content, so re-assert the exported box after layout is on.
      if (spec.size) {
        if (spec.stackMode && spec.stackPrimarySizing) {
          try { comp.primaryAxisSizingMode = spec.stackPrimarySizing === 'FIXED' ? 'FIXED' : 'AUTO'; } catch {}
        }
        if (spec.stackMode && spec.stackCounterSizing) {
          try { comp.counterAxisSizingMode = spec.stackCounterSizing === 'FIXED' ? 'FIXED' : 'AUTO'; } catch {}
        }
        resizeNode(comp, spec.size.x, spec.size.y);
      }
      return comp;
    }

    if (type === 'INSTANCE') {
      bump('restoredInstances');
      let master = ctx.createdComponents.get(spec.componentId) ?? null;
      if (!master && spec.componentKey && typeof figma.importComponentByKeyAsync === 'function') {
        try {
          master = await figma.importComponentByKeyAsync(spec.componentKey);
        } catch {}
      }
      if (!master) {
        notes.push(`missing master ${spec.componentId} for instance ${spec.id}; rendered placeholder frame`);
        const ph = mark(figma.createFrame());
        ph.name = `[Missing Master] ${spec.name || spec.componentId}`;
        parent.appendChild(ph);
        applyPaintsAndGeometry(ph, spec, ctx);
        applyTransformAndSize(ph, spec, parentHasAutoLayout, false, false);
        return ph;
      }
      const inst = mark(master.createInstance());
      inst.name = spec.name || master.name;
      parent.appendChild(inst);
      applyPaintsAndGeometry(inst, spec, ctx, true);
      if (spec.size) fitInstanceToSize(inst, spec.size.x, spec.size.y);
      applyTransformAndSize(inst, spec, parentHasAutoLayout, false, true);
      await applySymbolOverrides(inst, spec, ctx);
      return inst;
    }

    if (type === 'TEXT') {
      bump('restoredTexts');
      const t = mark(figma.createText());
      t.name = spec.name || 'Text';
      parent.appendChild(t);
      const baseFont = await ensureFont(spec.fontName);
      t.fontName = baseFont;
      const chars = String(spec.textData?.characters ?? '');
      t.characters = chars;
      if (typeof spec.fontSize === 'number') t.fontSize = spec.fontSize;
      const lh = wireUnitToFigma(spec.lineHeight);
      if (lh) { try { t.lineHeight = lh; } catch {} }
      const ls = wireUnitToFigma(spec.letterSpacing);
      if (ls) { try { t.letterSpacing = ls; } catch {} }
      if (spec.textCase) { try { t.textCase = spec.textCase; } catch {} }
      if (spec.textAlignHorizontal) { try { t.textAlignHorizontal = spec.textAlignHorizontal; } catch {} }
      if (spec.textAlignVertical) { try { t.textAlignVertical = spec.textAlignVertical; } catch {} }

      applyPaintsAndGeometry(t, spec, ctx);

      if (Array.isArray(spec.styledTextSegments) && chars.length > 0) {
        for (const seg of spec.styledTextSegments) {
          const start = Math.max(0, Math.min(chars.length, Number(seg.start ?? 0)));
          const end = Math.max(start, Math.min(chars.length, Number(seg.end ?? 0)));
          if (end <= start) continue;
          if (seg.fontName) {
            try { t.setRangeFontName(start, end, await ensureFont(seg.fontName)); } catch {}
          }
          if (typeof seg.fontSize === 'number') { try { t.setRangeFontSize(start, end, seg.fontSize); } catch {} }
          if (Array.isArray(seg.fills)) {
            const rf = seg.fills.map((p) => wirePaintToFigma(p, ctx.imageHashMap)).filter(Boolean);
            if (rf.length) { try { t.setRangeFills(start, end, rf); } catch {} }
          }
          const rlh = wireUnitToFigma(seg.lineHeight);
          if (rlh) { try { t.setRangeLineHeight(start, end, rlh); } catch {} }
          const rls = wireUnitToFigma(seg.letterSpacing);
          if (rls) { try { t.setRangeLetterSpacing(start, end, rls); } catch {} }
          if (seg.textCase) { try { t.setRangeTextCase(start, end, seg.textCase); } catch {} }
        }
      }

      if (spec.size && typeof t.resizeWithoutConstraints === 'function') {
        try {
          t.resizeWithoutConstraints(Math.max(1, Number(spec.size.x ?? 1)), Math.max(1, Number(spec.size.y ?? 1)));
        } catch {}
      }
      if (spec.textAutoResize) { try { t.textAutoResize = spec.textAutoResize; } catch {} }
      applyTransformAndSize(t, spec, parentHasAutoLayout, false, true);
      return t;
    }

    if (type === 'VECTOR') {
      bump('restoredVectors');
      let vec = null;
      let loadedGeo = false;

      if (spec.vectorNetwork && Array.isArray(spec.vectorNetwork.vertices) && spec.vectorNetwork.vertices.length > 0) {
        vec = mark(figma.createVector());
        parent.appendChild(vec);
        try {
          vec.strokes = [];
          const vn = {
            vertices: spec.vectorNetwork.vertices.map((v) => ({
              x: Number(v.x ?? 0),
              y: Number(v.y ?? 0),
              ...(v.strokeCap ? { strokeCap: v.strokeCap } : {}),
              ...(v.strokeJoin ? { strokeJoin: v.strokeJoin } : {}),
              ...(v.cornerRadius !== undefined ? { cornerRadius: v.cornerRadius } : {}),
              ...(v.handleMirroring ? { handleMirroring: v.handleMirroring } : {}),
            })),
            segments: (spec.vectorNetwork.segments ?? []).map((s) => ({
              start: s.start,
              end: s.end,
              ...(s.tangentStart ? { tangentStart: { x: Number(s.tangentStart.x), y: Number(s.tangentStart.y) } } : {}),
              ...(s.tangentEnd ? { tangentEnd: { x: Number(s.tangentEnd.x), y: Number(s.tangentEnd.y) } } : {}),
            })),
            ...(Array.isArray(spec.vectorNetwork.regions) ? {
              regions: spec.vectorNetwork.regions.map((r) => ({
                windingRule: r.windingRule === 'EVENODD' ? 'EVENODD' : 'NONZERO',
                loops: (r.loops ?? []).map((loop) => [...loop]),
              })),
            } : {}),
          };
          await vec.setVectorNetworkAsync(vn);
          loadedGeo = true;
        } catch (err) {
          notes.push(`setVectorNetworkAsync fallback on ${spec.id}: ${String(err.message || err)}`);
        }
      }

      if (!loadedGeo && Array.isArray(spec.fillGeometry) && spec.fillGeometry.length > 0) {
        if (!vec) {
          vec = mark(figma.createVector());
          parent.appendChild(vec);
        }
        try {
          vec.strokes = [];
          vec.vectorPaths = spec.fillGeometry.map((g) => ({
            windingRule: g.windingRule === 'EVENODD' ? 'EVENODD' : 'NONZERO',
            data: String(g.path || ''),
          }));
          loadedGeo = true;
        } catch (err) {
          notes.push(`vectorPaths failed on ${spec.id}: ${String(err.message || err)}`);
        }
      }

      if (!vec) {
        vec = mark(figma.createVector());
        parent.appendChild(vec);
        vec.strokes = [];
      }

      vec.name = spec.name || 'Vector';
      applyPaintsAndGeometry(vec, spec, ctx);
      const needsSize = !loadedGeo || vec.width < 0.01 || vec.height < 0.01;
      applyTransformAndSize(vec, spec, parentHasAutoLayout, false, !needsSize);
      return vec;
    }

    if (type === 'BOOLEAN_OPERATION') {
      const childNodes = [];
      for (const childSpec of spec.children ?? []) {
        childNodes.push(await buildNode(childSpec, parent, ctx, false));
      }
      let boolNode = null;
      const op = String(spec.booleanOperation || 'UNION');
      if (childNodes.length >= 1) {
        try {
          if (op === 'SUBTRACT') boolNode = figma.subtract(childNodes, parent);
          else if (op === 'INTERSECT') boolNode = figma.intersect(childNodes, parent);
          else if (op === 'EXCLUDE') boolNode = figma.exclude(childNodes, parent);
          else boolNode = figma.union(childNodes, parent);
          mark(boolNode);
        } catch (err) {
          notes.push(`boolean ${op} fallback on ${spec.id}: ${String(err.message || err)}`);
          for (const c of childNodes) { try { c.remove(); } catch {} }
        }
      }
      if (!boolNode) {
        boolNode = mark(figma.createVector());
        parent.appendChild(boolNode);
        boolNode.strokes = [];
        if (Array.isArray(spec.fillGeometry) && spec.fillGeometry.length > 0) {
          try {
            boolNode.vectorPaths = spec.fillGeometry.map((g) => ({
              windingRule: g.windingRule === 'EVENODD' ? 'EVENODD' : 'NONZERO',
              data: String(g.path || ''),
            }));
          } catch {}
        }
      }
      boolNode.name = spec.name || 'BooleanOperation';
      applyPaintsAndGeometry(boolNode, spec, ctx);
      applyTransformAndSize(boolNode, spec, parentHasAutoLayout, false, true);
      return boolNode;
    }

    if (type === 'GROUP') {
      const childNodes = [];
      for (const childSpec of spec.children ?? []) {
        childNodes.push(await buildNode(childSpec, parent, ctx, false));
      }
      if (childNodes.length > 0 && typeof figma.group === 'function') {
        const grp = mark(figma.group(childNodes, parent));
        grp.name = spec.name || 'Group';
        if (typeof spec.opacity === 'number') grp.opacity = spec.opacity;
        if (typeof spec.visible === 'boolean') grp.visible = spec.visible;
        if (spec.locked === true) grp.locked = true;
        return grp;
      }
      const emptyFrame = mark(figma.createFrame());
      emptyFrame.name = spec.name || 'Group';
      emptyFrame.fills = [];
      parent.appendChild(emptyFrame);
      applyTransformAndSize(emptyFrame, spec, parentHasAutoLayout, false, false);
      return emptyFrame;
    }

    let node = null;
    if (type === 'ROUNDED_RECTANGLE' || type === 'RECTANGLE') node = figma.createRectangle();
    else if (type === 'ELLIPSE') node = figma.createEllipse();
    else if (type === 'LINE') node = figma.createLine();
    else if (type === 'STAR') node = figma.createStar();
    else if (type === 'REGULAR_POLYGON' || type === 'POLYGON') node = figma.createPolygon();
    else node = figma.createFrame();

    mark(node);
    node.name = spec.name || type;
    parent.appendChild(node);
    applyPaintsAndGeometry(node, spec, ctx);
    applyTransformAndSize(node, spec, parentHasAutoLayout, type === 'LINE', false);

    if ('children' in node && Array.isArray(spec.children) && spec.children.length > 0) {
      const builtKids = [];
      for (const childSpec of spec.children) {
        builtKids.push(await buildNode(childSpec, node, ctx, false));
      }
      if (spec.stackMode) {
        applyStackLayout(node, spec, builtKids, spec.children);
      }
    } else if (spec.stackMode) {
      applyStackLayout(node, spec, [], []);
    }
    return node;
  };

  const buildNode = async (spec, parent, rawCtx, parentHasAutoLayout = false) => {
    const node = await buildNodeInner(spec, parent, rawCtx, parentHasAutoLayout);
    const ctx = ensureCtx(rawCtx);
    if (spec && typeof spec === 'object' && typeof spec.id === 'string') {
      const existing = ctx.builtNodesBySpecId.get(spec.id) ?? [];
      existing.push(node);
      ctx.builtNodesBySpecId.set(spec.id, existing);
    }
    return node;
  };

  const walkSpecTree = (spec, visit) => {
    if (!spec || typeof spec !== 'object') return;
    visit(spec);
    for (const child of spec.children ?? []) walkSpecTree(child, visit);
  };

  const COMPONENT_BINDING_REFS = {
    characters: 'characters',
    visible: 'visible',
    component: 'mainComponent',
  };

  const collectComponentPropBindings = (rootSpec, aliases) => {
    const found = [];
    const seen = new Set();
    walkSpecTree(rootSpec, (candidate) => {
      const bindings = candidate.bindings && typeof candidate.bindings === 'object' ? candidate.bindings : null;
      if (!bindings) return;
      for (const field of Object.keys(COMPONENT_BINDING_REFS)) {
        const rawValue = bindings[field];
        if (!aliases.has(String(rawValue ?? ''))) continue;
        const key = `${candidate.id ?? candidate.name ?? 'node'}:${field}`;
        if (seen.has(key)) continue;
        seen.add(key);
        found.push({ spec: candidate, field });
      }
    });
    return found;
  };

  const installComponentProperties = async (container, spec, rawCtx, propDefs) => {
    const installed = {};
    if (!container || (container.type !== 'COMPONENT' && container.type !== 'COMPONENT_SET')) return installed;
    if (!propDefs || typeof propDefs !== 'object') return installed;
    if (typeof container.addComponentProperty !== 'function') return installed;
    const ctx = ensureCtx(rawCtx);

    for (const [rawKey, rawDef] of Object.entries(propDefs)) {
      const def = rawDef && typeof rawDef === 'object' ? rawDef : {};
      const type = String(def.type ?? '');
      if (type === 'VARIANT' || type === 'SLOT') continue;
      if (!['TEXT', 'BOOLEAN', 'INSTANCE_SWAP'].includes(type)) continue;
      const propName = String(def.name ?? rawKey.split('#')[0] ?? '').trim();
      if (!propName) continue;

      const aliases = new Set([rawKey, String(def.name ?? ''), rawKey.split('#')[0]].filter(Boolean));
      const bindings = collectComponentPropBindings(spec, aliases);
      const first = bindings[0] ?? null;
      const firstNodes = first ? (ctx.builtNodesBySpecId.get(first.spec.id) ?? []) : [];
      const firstLive = firstNodes[0] ?? null;

      let defaultValue;
      if (type === 'TEXT') {
        defaultValue = typeof firstLive?.characters === 'string'
          ? firstLive.characters
          : String(first?.spec?.textData?.content ?? first?.spec?.characters ?? '');
      } else if (type === 'BOOLEAN') {
        defaultValue = typeof firstLive?.visible === 'boolean'
          ? firstLive.visible
          : first?.spec?.visible !== false;
      } else {
        defaultValue = firstLive?.mainComponent?.id ?? null;
        if (!defaultValue) {
          notes.push(`component property skipped on ${spec.id}/${propName}: no local default instance swap component`);
          continue;
        }
      }

      const options = {};
      if (type === 'INSTANCE_SWAP' && Array.isArray(def.preferredValues) && def.preferredValues.length > 0) {
        options.preferredValues = def.preferredValues;
      }

      try {
        const fullName = container.addComponentProperty(propName, type, defaultValue, options);
        let boundCount = 0;
        for (const binding of bindings) {
          const refField = COMPONENT_BINDING_REFS[binding.field];
          if (!refField) continue;
          for (const liveNode of ctx.builtNodesBySpecId.get(binding.spec.id) ?? []) {
            try {
              liveNode.componentPropertyReferences = {
                ...(liveNode.componentPropertyReferences ?? {}),
                [refField]: fullName,
              };
              boundCount += 1;
            } catch (err) {
              notes.push(`component property binding warning on ${spec.id}/${propName}: ${String((err && err.message) || err)}`);
            }
          }
        }
        installed[fullName] = { type, boundCount };
        bump('restoredComponentProperties');
      } catch (err) {
        notes.push(`addComponentProperty warning on ${spec.id}/${propName}: ${String((err && err.message) || err)}`);
      }
    }
    return installed;
  };

  const registerImages = (imagesB64, rawCtx) => {
    const ctx = ensureCtx(rawCtx);
    for (const [oldHash, b64] of Object.entries(imagesB64 ?? {})) {
      try {
        const bytes = decodeBase64(b64);
        const img = figma.createImage(bytes);
        ctx.imageHashMap.set(oldHash, img.hash);
        bump('restoredImages');
      } catch (e) {
        notes.push(`createImage failed for ${oldHash}: ${String(e.message || e)}`);
      }
    }
    return ctx;
  };

  const buildDependencies = async (depSpecs, depParent, rawCtx) => {
    const ctx = ensureCtx(rawCtx);
    const parentHasAutoLayout = Boolean(depParent && depParent.layoutMode && depParent.layoutMode !== 'NONE');
    const built = [];
    for (const depSpec of depSpecs ?? []) {
      bump('restoredDependencies');
      built.push(await buildNode(depSpec, depParent, ctx, parentHasAutoLayout));
    }
    return built;
  };

  const applyInstanceOverrides = async (inst, overrides) => {
    if (!inst || !overrides || typeof overrides !== 'object') return inst;
    if (overrides.properties && typeof overrides.properties === 'object' && typeof inst.setProperties === 'function') {
      const avail = inst.componentProperties && typeof inst.componentProperties === 'object' ? inst.componentProperties : null;
      const toSet = {};
      for (const [rawKey, rawVal] of Object.entries(overrides.properties)) {
        let matchedKey = rawKey;
        if (avail && !(rawKey in avail)) {
          const candidate = Object.keys(avail).find((k) => k === rawKey || k.startsWith(`${rawKey}#`));
          if (candidate) matchedKey = candidate;
        }
        toSet[matchedKey] = rawVal;
      }
      if (Object.keys(toSet).length > 0) {
        try {
          inst.setProperties(toSet);
        } catch (err) {
          notes.push(`setProperties warning on ${inst.name}: ${String((err && err.message) || err)}`);
        }
      }
    }

    if (overrides.texts && typeof overrides.texts === 'object') {
      const textNodes = [];
      const walkTexts = (n) => {
        if (!n || typeof n !== 'object') return;
        if (n.type === 'TEXT') textNodes.push(n);
        for (const c of n.children ?? []) walkTexts(c);
      };
      walkTexts(inst);
      for (const [targetName, nextChars] of Object.entries(overrides.texts)) {
        const target = targetName === '*' || targetName === 'default'
          ? textNodes[0]
          : (textNodes.find((t) => t.name === targetName) ?? textNodes[0]);
        if (!target) continue;
        try {
          const loaded = await ensureFont(target.fontName);
          target.fontName = loaded;
          target.characters = String(nextChars ?? '');
        } catch (err) {
          notes.push(`text override warning on ${inst.name}/${targetName}: ${String((err && err.message) || err)}`);
        }
      }
    }

    if (typeof overrides.scale === 'number' && overrides.scale > 0 && overrides.scale !== 1 && typeof inst.rescale === 'function') {
      try { inst.rescale(overrides.scale); } catch {}
    } else if (typeof overrides.width === 'number' && typeof overrides.height === 'number' && typeof inst.resize === 'function') {
      try { inst.resize(Math.max(1, overrides.width), Math.max(1, overrides.height)); } catch {}
    }
    return inst;
  };

  return {
    decodeBase64,
    wirePaintToFigma,
    registerImages,
    buildDependencies,
    buildNode,
    installComponentProperties,
    applyInstanceOverrides,
  };
};