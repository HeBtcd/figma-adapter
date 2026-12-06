export function wireUnitToFigma(u) {
  if (!u || typeof u !== 'object') return undefined;
  const rawUnit = u.units ?? u.unit;
  if (rawUnit === 'PIXELS' || rawUnit === 'PERCENT') {
    return { value: Number(u.value ?? 0), unit: rawUnit };
  }
  if (rawUnit === 'AUTO') return { unit: 'AUTO' };
  if (rawUnit === 'RAW') {
    const val = Number(u.value ?? 0);
    return val === 0 ? { unit: 'AUTO' } : { value: val * 100, unit: 'PERCENT' };
  }
  return undefined;
}

export function wireTransformToArray(t) {
  if (!t || typeof t !== 'object') return undefined;
  if (Array.isArray(t)) return t;
  return [
    [Number(t.m00 ?? 1), Number(t.m01 ?? 0), Number(t.m02 ?? 0)],
    [Number(t.m10 ?? 0), Number(t.m11 ?? 1), Number(t.m12 ?? 0)],
  ];
}

export function wirePaintToFigma(paint, imageHashMap = null) {
  if (!paint || typeof paint !== 'object' || !paint.type) return null;
  const baseOpacity = paint.opacity === undefined ? 1 : Number(paint.opacity);
  const out = {
    type: String(paint.type),
    visible: paint.visible !== false,
    blendMode: String(paint.blendMode ?? 'NORMAL'),
  };

  if (out.type === 'SOLID') {
    const c = paint.color ?? { r: 0, g: 0, b: 0 };
    const colorAlpha = c.a === undefined ? 1 : Number(c.a);
    out.color = {
      r: Number(c.r ?? 0),
      g: Number(c.g ?? 0),
      b: Number(c.b ?? 0),
    };
    out.opacity = Math.max(0, Math.min(1, baseOpacity * colorAlpha));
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
    const mapped = imageHashMap && oldHash
      ? (imageHashMap instanceof Map ? imageHashMap.get(oldHash) : imageHashMap[oldHash])
      : oldHash;
    if (!mapped) return null;
    out.imageHash = mapped;
    out.opacity = Math.max(0, Math.min(1, baseOpacity));
    out.scaleMode = String(paint.imageScaleMode ?? paint.scaleMode ?? 'FILL');
    const it = wireTransformToArray(paint.transform ?? paint.imageTransform);
    if (it) out.imageTransform = it;
    return out;
  }

  return null;
}

export function wireEffectsToFigma(effects) {
  return (effects ?? []).map((e) => {
    const type = e.type === 'FOREGROUND_BLUR' ? 'LAYER_BLUR' : String(e.type);
    const out = {
      type,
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
    if (typeof e.showShadowBehindNode === 'boolean') out.showShadowBehindNode = e.showShadowBehindNode;
    if ((out.type === 'DROP_SHADOW' || out.type === 'INNER_SHADOW') && out.showShadowBehindNode === undefined) {
      out.showShadowBehindNode = true;
    }
    return out;
  });
}
