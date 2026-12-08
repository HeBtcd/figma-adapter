import { wireUnitToFigma, wirePaintToFigma, wireEffectsToFigma } from './wire-figma.mjs';

globalThis.__figmaCodecBuild = function createDesignNodeBuilder(figma, options = {}) {
  const mark = typeof options.mark === 'function' ? options.mark : (node) => node;
  const notes = Array.isArray(options.notes) ? options.notes : [];
  const problems = Array.isArray(options.problems) ? options.problems : [];
  const stats = options.stats && typeof options.stats === 'object' ? options.stats : {};
  const bump = (key) => {
    stats[key] = (Number(stats[key]) || 0) + 1;
  };
  const tryApply = (label, spec, fn) => {
    try {
      fn();
      return true;
    } catch (err) {
      notes.push(`${label} refused on ${spec?.id ?? '?'}: ${String((err && err.message) || err)}`);
      return false;
    }
  };

  const decodeBase64 = (b64) => {
    const clean = String(b64 || '').replace(/[^A-Za-z0-9+/=]/g, '');
    if (typeof figma.base64Decode === 'function') return figma.base64Decode(clean);
    if (typeof atob === 'function') return Uint8Array.from(atob(clean), (c) => c.charCodeAt(0));
    if (typeof Buffer === 'function') return new Uint8Array(Buffer.from(clean, 'base64'));
    throw new Error('no base64 decoder available');
  };

  const loadedFonts = new Map();
  const fallbackFontNoteKeys = new Set();
  const extraFallbacks = Array.isArray(options.fallbackFonts) ? options.fallbackFonts : [];
  const defaultEnsureFont = async (fontSpec) => {
    const family = String(fontSpec?.family || 'Inter');
    const style = String(fontSpec?.style || 'Regular');
    const cacheKey = `${family}\u0000${style}`;
    if (loadedFonts.has(cacheKey)) return loadedFonts.get(cacheKey);

    const isBold = /bold|heavy|black|semibold|medium/i.test(style);
    const candidates = [
      { family, style },
      ...extraFallbacks,
      { family: 'Inter', style: isBold ? 'Bold' : 'Regular' },
      { family: 'Inter', style: 'Regular' },
    ];
    const errors = [];
    for (const candidate of candidates) {
      try {
        await figma.loadFontAsync(candidate);
        if ((candidate.family !== family || candidate.style !== style) && !fallbackFontNoteKeys.has(cacheKey)) {
          fallbackFontNoteKeys.add(cacheKey);
          notes.push(`font fallback ${family}/${style} -> ${candidate.family}/${candidate.style}`);
        }
        loadedFonts.set(cacheKey, candidate);
        return candidate;
      } catch (err) {
        errors.push(`${candidate.family}/${candidate.style}: ${String((err && err.message) || err)}`);
      }
    }
    throw new Error(`unable to load font ${family}/${style}: ${errors.join('; ')}`);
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

  const applyPaintsAndGeometry = (node, spec, ctx, skipDefaultClear = false) => {
    if (Array.isArray(spec.fillPaints)) {
      const fills = spec.fillPaints.map((p) => wirePaintToFigma(p, ctx.imageHashMap)).filter(Boolean);
      tryApply('fills', spec, () => { node.fills = fills; });
    } else if (!skipDefaultClear && 'fills' in node) {
      tryApply('clearFills', spec, () => { node.fills = []; });
    }

    if (Array.isArray(spec.strokePaints)) {
      const strokes = spec.strokePaints.map((p) => wirePaintToFigma(p, ctx.imageHashMap)).filter(Boolean);
      tryApply('strokes', spec, () => { node.strokes = strokes; });
    } else if ('strokes' in node) {
      tryApply('clearStrokes', spec, () => { node.strokes = []; });
    }

    if (spec.borderStrokeWeightsIndependent) {
      tryApply('strokeWeights', spec, () => {
        if (typeof spec.borderTopWeight === 'number') node.strokeTopWeight = spec.borderTopWeight;
        if (typeof spec.borderBottomWeight === 'number') node.strokeBottomWeight = spec.borderBottomWeight;
        if (typeof spec.borderLeftWeight === 'number') node.strokeLeftWeight = spec.borderLeftWeight;
        if (typeof spec.borderRightWeight === 'number') node.strokeRightWeight = spec.borderRightWeight;
      });
    } else if (typeof spec.strokeWeight === 'number' && 'strokeWeight' in node) {
      tryApply('strokeWeight', spec, () => { node.strokeWeight = spec.strokeWeight; });
    }
    if (spec.strokeAlign && 'strokeAlign' in node) tryApply('strokeAlign', spec, () => { node.strokeAlign = spec.strokeAlign; });
    if (spec.strokeJoin && 'strokeJoin' in node) tryApply('strokeJoin', spec, () => { node.strokeJoin = spec.strokeJoin; });
    if (spec.strokeCap && 'strokeCap' in node) tryApply('strokeCap', spec, () => { node.strokeCap = spec.strokeCap; });
    if (typeof spec.strokeMiterAngle === 'number' && 'strokeMiterLimit' in node) {
      tryApply('strokeMiterLimit', spec, () => { node.strokeMiterLimit = spec.strokeMiterAngle; });
    }
    if (Array.isArray(spec.dashPattern) && 'dashPattern' in node) {
      tryApply('dashPattern', spec, () => { node.dashPattern = spec.dashPattern; });
    }

    if (Array.isArray(spec.effects) && 'effects' in node) {
      tryApply('effects', spec, () => { node.effects = wireEffectsToFigma(spec.effects); });
    }

    if (spec.rectangleCornerRadiiIndependent) {
      tryApply('cornerRadii', spec, () => {
        if (typeof spec.rectangleTopLeftCornerRadius === 'number') node.topLeftRadius = spec.rectangleTopLeftCornerRadius;
        if (typeof spec.rectangleTopRightCornerRadius === 'number') node.topRightRadius = spec.rectangleTopRightCornerRadius;
        if (typeof spec.rectangleBottomLeftCornerRadius === 'number') node.bottomLeftRadius = spec.rectangleBottomLeftCornerRadius;
        if (typeof spec.rectangleBottomRightCornerRadius === 'number') node.bottomRightRadius = spec.rectangleBottomRightCornerRadius;
      });
    } else if (typeof spec.cornerRadius === 'number' && 'cornerRadius' in node) {
      tryApply('cornerRadius', spec, () => { node.cornerRadius = spec.cornerRadius; });
    }
    if (typeof spec.cornerSmoothing === 'number' && 'cornerSmoothing' in node) {
      tryApply('cornerSmoothing', spec, () => { node.cornerSmoothing = spec.cornerSmoothing; });
    }

    if (typeof spec.opacity === 'number' && 'opacity' in node) node.opacity = spec.opacity;
    if (typeof spec.blendMode === 'string' && 'blendMode' in node) {
      tryApply('blendMode', spec, () => { node.blendMode = spec.blendMode; });
    }
    if (typeof spec.visible === 'boolean') node.visible = spec.visible;
    if (spec.locked === true) node.locked = true;
    if (typeof spec.frameMaskDisabled === 'boolean' && 'clipsContent' in node) {
      node.clipsContent = !spec.frameMaskDisabled;
    }
    if (spec.mask === true && 'isMask' in node) {
      tryApply('mask', spec, () => {
        node.isMask = true;
        if (spec.maskType) node.maskType = spec.maskType;
      });
    }
    if (spec.horizontalConstraint && spec.verticalConstraint && 'constraints' in node) {
      tryApply('constraints', spec, () => {
        node.constraints = { horizontal: spec.horizontalConstraint, vertical: spec.verticalConstraint };
      });
    }
    if (typeof spec.overflowDirection === 'string' && 'overflowDirection' in node) {
      tryApply('overflowDirection', spec, () => { node.overflowDirection = spec.overflowDirection; });
    }
    if (typeof spec.minWidth === 'number' && 'minWidth' in node) tryApply('minWidth', spec, () => { node.minWidth = spec.minWidth; });
    if (typeof spec.maxWidth === 'number' && 'maxWidth' in node) tryApply('maxWidth', spec, () => { node.maxWidth = spec.maxWidth; });
    if (typeof spec.minHeight === 'number' && 'minHeight' in node) tryApply('minHeight', spec, () => { node.minHeight = spec.minHeight; });
    if (typeof spec.maxHeight === 'number' && 'maxHeight' in node) tryApply('maxHeight', spec, () => { node.maxHeight = spec.maxHeight; });
    if (typeof spec.layoutGrow === 'number' && 'layoutGrow' in node) tryApply('layoutGrow', spec, () => { node.layoutGrow = spec.layoutGrow; });
    if (typeof spec.layoutAlign === 'string' && 'layoutAlign' in node) tryApply('layoutAlign', spec, () => { node.layoutAlign = spec.layoutAlign; });
    if (spec.arcData && 'arcData' in node) tryApply('arcData', spec, () => { node.arcData = spec.arcData; });
    if (typeof spec.pointCount === 'number' && 'pointCount' in node) tryApply('pointCount', spec, () => { node.pointCount = spec.pointCount; });
    if (typeof spec.innerRadius === 'number' && 'innerRadius' in node) tryApply('innerRadius', spec, () => { node.innerRadius = spec.innerRadius; });
  };

  const applyTransformAndSize = (node, spec, parentHasAutoLayout, isLine = false, skipResize = false) => {
    if (!skipResize && spec.size && typeof node.resizeWithoutConstraints === 'function') {
      const w = Math.max(0.01, Number(spec.size.x ?? 1));
      const h = isLine ? 0 : Math.max(0.01, Number(spec.size.y ?? 1));
      tryApply('resizeWithoutConstraints', spec, () => { node.resizeWithoutConstraints(w, h); });
    }
    if (!parentHasAutoLayout && spec.transform) {
      node.x = Number(spec.transform.m02 ?? 0);
      node.y = Number(spec.transform.m12 ?? 0);
      const a = Number(spec.transform.m00 ?? 1);
      const b = Number(spec.transform.m01 ?? 0);
      if (Math.abs(a - 1) > 1e-4 || Math.abs(b) > 1e-4) {
        tryApply('rotation', spec, () => {
          node.rotation = (-Math.atan2(Number(spec.transform.m10 ?? 0), a) * 180) / Math.PI;
        });
      }
    }
  };

  const applyStackLayout = (container, spec, childNodes, childSpecs) => {
    const mode = spec.stackMode ?? (spec.layoutMode && spec.layoutMode !== 'NONE' ? spec.layoutMode : null);
    if (!mode || mode === 'NONE' || !('layoutMode' in container)) return;
    try {
      container.layoutMode = mode;
      const toSizing = (s) => (s === 'FIXED' ? 'FIXED' : 'AUTO');
      if (spec.stackPrimarySizing) container.primaryAxisSizingMode = toSizing(spec.stackPrimarySizing);
      if (spec.stackCounterSizing) container.counterAxisSizingMode = toSizing(spec.stackCounterSizing);
      if (typeof spec.stackSpacing === 'number') container.itemSpacing = spec.stackSpacing;
      if (typeof spec.layoutWrap === 'string' && 'layoutWrap' in container) container.layoutWrap = spec.layoutWrap;
      if (typeof spec.counterAxisSpacing === 'number' && 'counterAxisSpacing' in container) {
        container.counterAxisSpacing = spec.counterAxisSpacing;
      }
      if (typeof spec.counterAxisAlignContent === 'string' && 'counterAxisAlignContent' in container) {
        container.counterAxisAlignContent = spec.counterAxisAlignContent;
      }
      if (typeof spec.itemReverseZIndex === 'boolean' && 'itemReverseZIndex' in container) {
        container.itemReverseZIndex = spec.itemReverseZIndex;
      }
      if (typeof spec.strokesIncludedInLayout === 'boolean' && 'strokesIncludedInLayout' in container) {
        container.strokesIncludedInLayout = spec.strokesIncludedInLayout;
      }
      if (spec.stackPrimaryAlignItems) container.primaryAxisAlignItems = spec.stackPrimaryAlignItems;
      if (spec.stackCounterAlignItems) container.counterAxisAlignItems = spec.stackCounterAlignItems;
      if (typeof spec.stackHorizontalPadding === 'number') container.paddingLeft = spec.stackHorizontalPadding;
      if (typeof spec.stackPaddingRight === 'number') container.paddingRight = spec.stackPaddingRight;
      else if (typeof spec.stackHorizontalPadding === 'number') container.paddingRight = spec.stackHorizontalPadding;
      if (typeof spec.stackVerticalPadding === 'number') container.paddingTop = spec.stackVerticalPadding;
      if (typeof spec.stackPaddingBottom === 'number') container.paddingBottom = spec.stackPaddingBottom;
      else if (typeof spec.stackVerticalPadding === 'number') container.paddingBottom = spec.stackVerticalPadding;
      if (spec.stackMode === 'GRID') {
        if (typeof spec.gridColumnCount === 'number' && 'gridColumnCount' in container) container.gridColumnCount = spec.gridColumnCount;
        if (typeof spec.gridRowCount === 'number' && 'gridRowCount' in container) container.gridRowCount = spec.gridRowCount;
        if (typeof spec.gridColumnGap === 'number' && 'gridColumnGap' in container) container.gridColumnGap = spec.gridColumnGap;
        if (typeof spec.gridRowGap === 'number' && 'gridRowGap' in container) container.gridRowGap = spec.gridRowGap;
      }

      for (let idx = 0; idx < childNodes.length; idx += 1) {
        const child = childNodes[idx];
        const cSpec = childSpecs?.[idx];
        if (!child || !cSpec) continue;
        if (cSpec.layoutPositioning === 'ABSOLUTE') {
          tryApply('layoutPositioning', cSpec, () => {
            child.layoutPositioning = 'ABSOLUTE';
            child.x = Number(cSpec.transform?.m02 ?? 0);
            child.y = Number(cSpec.transform?.m12 ?? 0);
            if (cSpec.size && typeof child.resizeWithoutConstraints === 'function') {
              child.resizeWithoutConstraints(Math.max(0.01, Number(cSpec.size.x ?? 1)), Math.max(0.01, Number(cSpec.size.y ?? 1)));
            }
          });
        } else {
          tryApply('layoutSizing', cSpec, () => {
            if (cSpec.layoutSizingHorizontal) child.layoutSizingHorizontal = cSpec.layoutSizingHorizontal;
            if (cSpec.layoutSizingVertical) child.layoutSizingVertical = cSpec.layoutSizingVertical;
            if (typeof cSpec.layoutGrow === 'number') child.layoutGrow = cSpec.layoutGrow;
            if (cSpec.layoutAlign) child.layoutAlign = cSpec.layoutAlign;
          });
        }
      }
    } catch (e) {
      notes.push(`stackLayout refused on ${spec.id}: ${String(e.message || e)}`);
    }
  };

  const resizeNode = (node, width, height) => {
    const w = Math.max(0.01, Number(width));
    const h = Math.max(0.01, Number(height));
    const attempts = ['resizeWithoutConstraints', 'resize'];
    for (const name of attempts) {
      if (typeof node?.[name] !== 'function') continue;
      try {
        node[name](w, h);
        return true;
      } catch (err) {
        notes.push(`${name} refused: ${String((err && err.message) || err)}`);
      }
    }
    return false;
  };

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
        } catch (err) {
          notes.push(`rescale refused: ${String((err && err.message) || err)}`);
        }
      }
    }
    return resizeNode(inst, w, h);
  };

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
      if (cmd === 'A') {
        const arg = k % 7;
        if (arg === 0) return String(Math.abs(value * sx));
        if (arg === 1) return String(Math.abs(value * sy));
        if (arg === 2) return String(value);
        if (arg === 3) return value ? '1' : '0';
        if (arg === 4) {
          const flag = value ? 1 : 0;
          return String(sx * sy < 0 ? 1 - flag : flag);
        }
        if (arg === 5) return String(value * sx);
        return String(value * sy);
      }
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
    } catch (err) {
      notes.push(`vectorPaths scaling fallback: ${String((err && err.message) || err)}`);
    }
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
      } catch (err) {
        notes.push(`vectorNetwork scaling refused: ${String((err && err.message) || err)}`);
      }
    }
    return scaled;
  };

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
    } catch (err) {
      notes.push(`mainComponent lookup refused: ${String((err && err.message) || err)}`);
    }
    return null;
  };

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
          tryApply('swapComponent', spec, () => {
            target.swapComponent(swapMaster);
            swappedMasters.set((ov.guidPath?.guids ?? []).map(guidKey).join('/'), swapId);
            if (targetWidth > 0 && targetHeight > 0) fitInstanceToSize(target, targetWidth, targetHeight);
          });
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
        tryApply('overrideTransform', spec, () => {
          target.x = Number(ov.transform.m02 ?? target.x);
          target.y = Number(ov.transform.m12 ?? target.y);
          const a = Number(ov.transform.m00 ?? 1);
          const b = Number(ov.transform.m01 ?? 0);
          if ((Math.abs(a - 1) > 1e-4 || Math.abs(b) > 1e-4) && 'rotation' in target) {
            target.rotation = (-Math.atan2(Number(ov.transform.m10 ?? 0), a) * 180) / Math.PI;
          }
        });
      }
      const vectorLike = ['VECTOR', 'BOOLEAN_OPERATION', 'STAR', 'POLYGON', 'REGULAR_POLYGON', 'LINE'].includes(String(target.type));
      if (vectorLike && Array.isArray(ov.fillGeometry) && ov.fillGeometry.length > 0) {
        tryApply('overrideFillGeometry', spec, () => {
          target.vectorPaths = ov.fillGeometry.map((g) => ({
            windingRule: g.windingRule === 'ODD' || g.windingRule === 'EVENODD' ? 'EVENODD' : 'NONZERO',
            data: String(g.path ?? ''),
          }));
          bump('appliedOverrideGeometry');
        });
      }
      if (typeof ov.visible === 'boolean') target.visible = ov.visible;
      if (typeof ov.opacity === 'number' && 'opacity' in target) target.opacity = ov.opacity;
      if (typeof ov.blendMode === 'string' && 'blendMode' in target) {
        tryApply('overrideBlendMode', spec, () => { target.blendMode = ov.blendMode; });
      }
      if (typeof ov.cornerRadius === 'number' && 'cornerRadius' in target) {
        tryApply('overrideCornerRadius', spec, () => { target.cornerRadius = ov.cornerRadius; });
      }
      if (Array.isArray(ov.effects) && 'effects' in target) {
        tryApply('overrideEffects', spec, () => { target.effects = wireEffectsToFigma(ov.effects); });
      }
      if (typeof ov.strokeWeight === 'number' && 'strokeWeight' in target) {
        tryApply('overrideStrokeWeight', spec, () => { target.strokeWeight = ov.strokeWeight; });
      }
      if (typeof ov.strokeMiterAngle === 'number' && 'strokeMiterLimit' in target) {
        tryApply('overrideStrokeMiterLimit', spec, () => { target.strokeMiterLimit = ov.strokeMiterAngle; });
      }
      if (Array.isArray(ov.fillPaints) && 'fills' in target) {
        tryApply('overrideFills', spec, () => {
          target.fills = ov.fillPaints.map((p) => wirePaintToFigma(p, ctx.imageHashMap)).filter(Boolean);
        });
      }
      if (Array.isArray(ov.strokePaints) && 'strokes' in target) {
        tryApply('overrideStrokes', spec, () => {
          target.strokes = ov.strokePaints.map((p) => wirePaintToFigma(p, ctx.imageHashMap)).filter(Boolean);
        });
      }
      if (target.type === 'TEXT') {
        const hasTextOv = (ov.textData && typeof ov.textData.characters === 'string')
          || ov.fontName
          || typeof ov.fontSize === 'number'
          || ov.lineHeight
          || ov.letterSpacing
          || ov.textCase
          || Array.isArray(ov.styledTextSegments);
        if (hasTextOv) {
          try {
            const fn = await ensureFont(ov.fontName ?? target.fontName);
            target.fontName = fn;
            if (ov.textData && typeof ov.textData.characters === 'string') target.characters = ov.textData.characters;
            if (typeof ov.fontSize === 'number') target.fontSize = ov.fontSize;
            const olh = wireUnitToFigma(ov.lineHeight);
            if (olh) target.lineHeight = olh;
            const ols = wireUnitToFigma(ov.letterSpacing);
            if (ols) target.letterSpacing = ols;
            if (ov.textCase) target.textCase = ov.textCase;
            if (Array.isArray(ov.styledTextSegments) && target.characters.length > 0) {
              for (const seg of ov.styledTextSegments) {
                const start = Math.max(0, Math.min(target.characters.length, Number(seg.start ?? 0)));
                const end = Math.max(start, Math.min(target.characters.length, Number(seg.end ?? 0)));
                if (end <= start) continue;
                if (seg.fontName) target.setRangeFontName(start, end, await ensureFont(seg.fontName));
                if (typeof seg.fontSize === 'number') target.setRangeFontSize(start, end, seg.fontSize);
                if (Array.isArray(seg.fills)) {
                  const rf = seg.fills.map((p) => wirePaintToFigma(p, ctx.imageHashMap)).filter(Boolean);
                  if (rf.length) target.setRangeFills(start, end, rf);
                }
              }
            }
          } catch (err) {
            notes.push(`override text refused on ${spec.id}: ${String((err && err.message) || err)}`);
          }
        }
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
      if (spec.stackMode && spec.stackMode !== 'NONE') {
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
      if (spec.stackMode && spec.stackMode !== 'NONE') {
        applyStackLayout(comp, spec, childNodes, childSpecs);
      }
      if (spec.size) {
        if (spec.stackMode && spec.stackMode !== 'NONE' && spec.stackPrimarySizing) {
          tryApply('primaryAxisSizingMode', spec, () => { comp.primaryAxisSizingMode = spec.stackPrimarySizing === 'FIXED' ? 'FIXED' : 'AUTO'; });
        }
        if (spec.stackMode && spec.stackMode !== 'NONE' && spec.stackCounterSizing) {
          tryApply('counterAxisSizingMode', spec, () => { comp.counterAxisSizingMode = spec.stackCounterSizing === 'FIXED' ? 'FIXED' : 'AUTO'; });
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
        } catch (err) {
          notes.push(`importComponentByKeyAsync(${spec.componentKey}) failed: ${String((err && err.message) || err)}`);
        }
      }
      if (!master) {
        bump('missingMasters');
        const msg = `missing master ${spec.componentId} for instance ${spec.id}`;
        notes.push(`${msg}; rendered placeholder frame`);
        problems.push(msg);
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
      if (lh) tryApply('lineHeight', spec, () => { t.lineHeight = lh; });
      const ls = wireUnitToFigma(spec.letterSpacing);
      if (ls) tryApply('letterSpacing', spec, () => { t.letterSpacing = ls; });
      if (spec.textCase) tryApply('textCase', spec, () => { t.textCase = spec.textCase; });
      if (spec.textDecoration) tryApply('textDecoration', spec, () => { t.textDecoration = spec.textDecoration; });
      if (typeof spec.paragraphIndent === 'number') tryApply('paragraphIndent', spec, () => { t.paragraphIndent = spec.paragraphIndent; });
      if (typeof spec.paragraphSpacing === 'number') tryApply('paragraphSpacing', spec, () => { t.paragraphSpacing = spec.paragraphSpacing; });
      if (spec.textAlignHorizontal) tryApply('textAlignHorizontal', spec, () => { t.textAlignHorizontal = spec.textAlignHorizontal; });
      if (spec.textAlignVertical) tryApply('textAlignVertical', spec, () => { t.textAlignVertical = spec.textAlignVertical; });
      if (spec.textTruncation) tryApply('textTruncation', spec, () => { t.textTruncation = spec.textTruncation; });
      if (typeof spec.maxLines === 'number') tryApply('maxLines', spec, () => { t.maxLines = spec.maxLines; });
      if (spec.hyperlink) tryApply('hyperlink', spec, () => { t.hyperlink = spec.hyperlink; });

      applyPaintsAndGeometry(t, spec, ctx);

      if (Array.isArray(spec.styledTextSegments) && chars.length > 0) {
        for (const seg of spec.styledTextSegments) {
          const start = Math.max(0, Math.min(chars.length, Number(seg.start ?? 0)));
          const end = Math.max(start, Math.min(chars.length, Number(seg.end ?? 0)));
          if (end <= start) continue;
          if (seg.fontName) {
            const rf = await ensureFont(seg.fontName);
            tryApply('setRangeFontName', spec, () => { t.setRangeFontName(start, end, rf); });
          }
          if (typeof seg.fontSize === 'number') tryApply('setRangeFontSize', spec, () => { t.setRangeFontSize(start, end, seg.fontSize); });
          if (Array.isArray(seg.fills)) {
            const rf = seg.fills.map((p) => wirePaintToFigma(p, ctx.imageHashMap)).filter(Boolean);
            if (rf.length) tryApply('setRangeFills', spec, () => { t.setRangeFills(start, end, rf); });
          }
          const rlh = wireUnitToFigma(seg.lineHeight);
          if (rlh) tryApply('setRangeLineHeight', spec, () => { t.setRangeLineHeight(start, end, rlh); });
          const rls = wireUnitToFigma(seg.letterSpacing);
          if (rls) tryApply('setRangeLetterSpacing', spec, () => { t.setRangeLetterSpacing(start, end, rls); });
          if (seg.textCase) tryApply('setRangeTextCase', spec, () => { t.setRangeTextCase(start, end, seg.textCase); });
        }
      }

      if (spec.size && typeof t.resizeWithoutConstraints === 'function') {
        tryApply('textResize', spec, () => {
          t.resizeWithoutConstraints(Math.max(1, Number(spec.size.x ?? 1)), Math.max(1, Number(spec.size.y ?? 1)));
        });
      }
      if (spec.textAutoResize) tryApply('textAutoResize', spec, () => { t.textAutoResize = spec.textAutoResize; });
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
      const op = spec.booleanOperation;
      const OPS = {
        UNION: 'union',
        SUBTRACT: 'subtract',
        INTERSECT: 'intersect',
        EXCLUDE: 'exclude',
      };
      const fnName = OPS[op];
      if (!fnName) {
        const msg = `unsupported booleanOperation ${JSON.stringify(op)} on ${spec.id}`;
        notes.push(msg);
        problems.push(msg);
        for (const c of childNodes) {
          tryApply('cleanupBooleanChild', spec, () => { c.remove(); });
        }
      } else if (childNodes.length >= 1) {
        try {
          boolNode = figma[fnName](childNodes, parent);
          mark(boolNode);
        } catch (err) {
          notes.push(`boolean ${op} fallback on ${spec.id}: ${String(err.message || err)}`);
          for (const c of childNodes) {
            tryApply('cleanupBooleanChild', spec, () => { c.remove(); });
          }
        }
      }
      if (!boolNode) {
        boolNode = mark(figma.createVector());
        parent.appendChild(boolNode);
        boolNode.strokes = [];
        if (Array.isArray(spec.fillGeometry) && spec.fillGeometry.length > 0) {
          tryApply('booleanFallbackPaths', spec, () => {
            boolNode.vectorPaths = spec.fillGeometry.map((g) => ({
              windingRule: g.windingRule === 'EVENODD' ? 'EVENODD' : 'NONZERO',
              data: String(g.path || ''),
            }));
          });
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
        if (typeof spec.blendMode === 'string' && 'blendMode' in grp) {
          tryApply('groupBlendMode', spec, () => { grp.blendMode = spec.blendMode; });
        }
        if (Array.isArray(spec.effects) && 'effects' in grp) {
          tryApply('groupEffects', spec, () => { grp.effects = wireEffectsToFigma(spec.effects); });
        }
        if (spec.mask === true && 'isMask' in grp) {
          tryApply('groupMask', spec, () => {
            grp.isMask = true;
            if (spec.maskType) grp.maskType = spec.maskType;
          });
        }
        if (spec.horizontalConstraint && spec.verticalConstraint && 'constraints' in grp) {
          tryApply('groupConstraints', spec, () => {
            grp.constraints = { horizontal: spec.horizontalConstraint, vertical: spec.verticalConstraint };
          });
        }
        if (typeof spec.visible === 'boolean') grp.visible = spec.visible;
        if (spec.locked === true) grp.locked = true;
        return grp;
      }
      const emptyFrame = mark(figma.createFrame());
      emptyFrame.name = spec.name || 'Group';
      emptyFrame.fills = [];
      parent.appendChild(emptyFrame);
      applyPaintsAndGeometry(emptyFrame, spec, ctx);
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
      if (spec.stackMode && spec.stackMode !== 'NONE') {
        applyStackLayout(node, spec, builtKids, spec.children);
      }
    } else if (spec.stackMode && spec.stackMode !== 'NONE') {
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

  const VALID_REF_FIELDS = new Set(['characters', 'visible', 'mainComponent']);

  const collectComponentPropReferences = (rootSpec, aliases, idSuffix) => {
    const found = [];
    const seen = new Set();
    walkSpecTree(rootSpec, (candidate) => {
      const refs = candidate.componentPropertyReferences && typeof candidate.componentPropertyReferences === 'object'
        ? candidate.componentPropertyReferences
        : null;
      if (!refs) return;
      for (const [refField, rawTarget] of Object.entries(refs)) {
        if (!VALID_REF_FIELDS.has(refField)) continue;
        const targetStr = String(rawTarget ?? '');
        const targetId = targetStr.includes('#') ? targetStr.split('#').pop() : targetStr;
        const matched = aliases.has(targetStr) || (idSuffix && targetId === idSuffix);
        if (!matched) continue;
        const key = `${candidate.id ?? candidate.name ?? 'node'}:${refField}`;
        if (seen.has(key)) continue;
        seen.add(key);
        found.push({ spec: candidate, refField });
      }
    });
    return found;
  };

  const installComponentProperties = async (container, spec, rawCtx, propDefsOverride = null) => {
    const installed = {};
    if (!container || (container.type !== 'COMPONENT' && container.type !== 'COMPONENT_SET')) return installed;
    const propDefs = propDefsOverride ?? spec?.componentPropertyDefinitions;
    if (!propDefs || typeof propDefs !== 'object') return installed;
    if (typeof container.addComponentProperty !== 'function') return installed;
    const ctx = ensureCtx(rawCtx);

    for (const [rawKey, rawDef] of Object.entries(propDefs)) {
      const def = rawDef && typeof rawDef === 'object' ? rawDef : {};
      const type = String(def.type ?? '');
      if (type === 'VARIANT' || type === 'SLOT') continue;
      if (!['TEXT', 'BOOLEAN', 'INSTANCE_SWAP'].includes(type)) continue;
      const hashIdx = rawKey.indexOf('#');
      const idSuffix = hashIdx >= 0 ? rawKey.slice(hashIdx + 1) : '';
      const baseName = hashIdx >= 0 ? rawKey.slice(0, hashIdx) : rawKey;
      const propName = String(def.name ?? baseName).trim();
      if (!propName) continue;

      const aliases = new Set([rawKey, String(def.name ?? ''), baseName, idSuffix].filter(Boolean));
      const bindings = collectComponentPropReferences(spec, aliases, idSuffix);
      const first = bindings[0] ?? null;
      const firstNodes = first ? (ctx.builtNodesBySpecId.get(first.spec.id) ?? []) : [];
      const firstLive = firstNodes[0] ?? null;

      let defaultValue;
      if (type === 'TEXT') {
        defaultValue = typeof def.defaultValue === 'string'
          ? def.defaultValue
          : typeof firstLive?.characters === 'string'
            ? firstLive.characters
            : String(first?.spec?.textData?.characters ?? first?.spec?.characters ?? '');
      } else if (type === 'BOOLEAN') {
        defaultValue = typeof def.defaultValue === 'boolean'
          ? def.defaultValue
          : typeof firstLive?.visible === 'boolean'
            ? firstLive.visible
            : first?.spec?.visible !== false;
      } else {
        const fromDef = typeof def.defaultValue === 'string'
          ? (ctx.createdComponents.get(def.defaultValue)?.id ?? null)
          : null;
        defaultValue = fromDef ?? firstLive?.mainComponent?.id ?? null;
        if (!defaultValue) {
          notes.push(`component property skipped on ${spec.id}/${propName}: no local default instance swap component`);
          continue;
        }
      }

      const addOpts = {};
      if (type === 'INSTANCE_SWAP' && Array.isArray(def.preferredValues) && def.preferredValues.length > 0) {
        addOpts.preferredValues = def.preferredValues;
      }

      try {
        const fullName = container.addComponentProperty(propName, type, defaultValue, addOpts);
        let boundCount = 0;
        for (const binding of bindings) {
          for (const liveNode of ctx.builtNodesBySpecId.get(binding.spec.id) ?? []) {
            try {
              liveNode.componentPropertyReferences = {
                ...(liveNode.componentPropertyReferences ?? {}),
                [binding.refField]: fullName,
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

  return {
    decodeBase64,
    ensureFont,
    wirePaintToFigma,
    registerImages,
    buildDependencies,
    buildNode,
    installComponentProperties,
    scalePathData,
  };
};
