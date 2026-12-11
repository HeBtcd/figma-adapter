import { STAGE_WIDTH, STAGE_HEIGHT, RADIUS_OUTER } from './panel.js';

export const FINISH_DURATION_MS = 650;

// Settle grace past FINISH_DURATION_MS (~2.4 frames @ 60Hz) to guarantee final cleared sweep before halting rAF (ms).
export const FINISH_SETTLE_BUFFER_MS = 40;

// FNV-1a 32-bit hash -> deterministic [0, 1000) float seed (referentially transparent).
export function hashSeed(input) {
  const s = String(input ?? 'document');
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return ((h >>> 0) % 100000) / 100;
}

const PALETTE_DARK = {
  a: [0.84, 0.87, 0.93],
  b: [0.64, 0.68, 0.76],
  c: [0.76, 0.79, 0.86],
  d: [0.52, 0.57, 0.66],
};

const PALETTE_LIGHT = {
  a: [0.18, 0.20, 0.25],
  b: [0.34, 0.37, 0.44],
  c: [0.24, 0.27, 0.33],
  d: [0.44, 0.48, 0.55],
};

function clamp01(x) {
  const n = Number(x);
  if (!Number.isFinite(n)) return 0;
  return n <= 0 ? 0 : n >= 1 ? 1 : n;
}

function easeOutCubic(x) {
  return 1 - (1 - clamp01(x)) ** 3;
}

function smoothstep(e0, e1, x) {
  if (e1 === e0) return x >= e1 ? 1 : 0;
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
}

export function computeMaxFront(w, h) {
  const minDim = Math.max(1, Math.min(Number(w) || 0, Number(h) || 0));
  const cx = ((Number(w) || minDim) / minDim) * 0.45 + 0.55;
  const cy = ((Number(h) || minDim) / minDim) * 0.45 + 0.55;
  return Math.hypot(cx, cy) * 1.10 + 0.22;
}

export function computeCollageRects(items, stageW, stageH, pad = 10, gap = 8) {
  const n = Math.min(4, Array.isArray(items) ? items.length : 0);
  if (n <= 0) return [];
  const availW = Math.max(1, stageW - pad * 2);
  const availH = Math.max(1, stageH - pad * 2);
  if (n === 1) {
    return [{ x: pad, y: pad, w: availW, h: availH }];
  }
  const arOf = (it) => Math.max(1, Number(it && it.w) || 1) / Math.max(1, Number(it && it.h) || 1);
  if (n === 2) {
    const avgAr = (arOf(items[0]) + arOf(items[1])) / 2;
    if (avgAr > 1.8) {
      const cellH = (availH - gap) / 2;
      return [
        { x: pad, y: pad, w: availW, h: cellH },
        { x: pad, y: pad + cellH + gap, w: availW, h: cellH },
      ];
    }
    const cellW = (availW - gap) / 2;
    return [
      { x: pad, y: pad, w: cellW, h: availH },
      { x: pad + cellW + gap, y: pad, w: cellW, h: availH },
    ];
  }
  const cellW = (availW - gap) / 2;
  const cellH = (availH - gap) / 2;
  if (n === 3) {
    return [
      { x: pad, y: pad, w: cellW, h: cellH },
      { x: pad + cellW + gap, y: pad, w: cellW, h: cellH },
      { x: (stageW - cellW) / 2, y: pad + cellH + gap, w: cellW, h: cellH },
    ];
  }
  return [
    { x: pad, y: pad, w: cellW, h: cellH },
    { x: pad + cellW + gap, y: pad, w: cellW, h: cellH },
    { x: pad, y: pad + cellH + gap, w: cellW, h: cellH },
    { x: pad + cellW + gap, y: pad + cellH + gap, w: cellW, h: cellH },
  ];
}

export function computeLoaderUniforms({
  phase = 'scan',
  ratio = null,
  elapsedMs = 0,
  hasTex = false,
  texElapsedMs = 0,
  finishMs = null,
  startFront = null,
  maxFront = 1.65,
  reducedMotion = false,
} = {}) {
  const mf = Number.isFinite(Number(maxFront)) && Number(maxFront) > 0 ? Number(maxFront) : 1.65;
  const fadeIn = easeOutCubic(elapsedMs / 450);

  if (finishMs != null && Number.isFinite(finishMs) && finishMs >= 0) {
    const ft = clamp01(finishMs / FINISH_DURATION_MS);
    const ef = easeOutCubic(ft);
    const sf = startFront != null && Number.isFinite(startFront)
      ? startFront
      : (-0.08 + Math.pow(0.96, 0.72) * (mf * 0.88));
    return {
      uFront: sf + (mf + 0.25 - sf) * ef,
      uLoad: (1.0 - easeOutCubic(ft / 0.45)) * 0.85,
      uPre: 0.0,
      uK: (reducedMotion ? 0.2 : 0.6) * (1.0 - smoothstep(0.25, 1.0, ft)),
    };
  }

  if (phase === 'scan' || ratio === null || ratio === undefined) {
    return {
      uLoad: fadeIn,
      uPre: hasTex ? 0.35 * easeOutCubic(texElapsedMs / 700) : 0,
      uFront: -1.0,
      uK: 1.0,
    };
  }

  const p = Math.min(0.96, clamp01(ratio));
  return {
    uFront: -0.08 + Math.pow(p, 0.72) * (mf * 0.88),
    uPre: hasTex ? smoothstep(0.0, 0.35, p) * 0.85 * (1.0 - smoothstep(0.85, 1.0, p)) : 0,
    uLoad: fadeIn * (1.0 - 0.15 * p),
    uK: reducedMotion ? 0.2 : (0.78 - 0.18 * p),
  };
}

const VERT_SRC = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAG_SRC = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 uRes;
uniform vec2 uMouse;
uniform float uHover;
uniform float uDpr, uT, uAge, uPulse, uLoad, uPre, uFront, uK, uSeed, uRadius, uDark;
uniform vec3 uA, uB, uC, uD;
uniform sampler2D uTex;
uniform float uHasTex;

float sq(float x) { return x * x; }
vec3 sq3(vec3 x) { return x * x; }
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

float sdBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

float field(vec2 q, float t, float wall, float th) {
  float l = length(q);
  vec2 w = rot(t * 0.16 + 0.5 * sin(t * 0.23 + l * 1.6)) * q;
  float n = sin(w.x * 2.2 + 1.2 * sin(w.y * 1.6 + t * 0.45) + t * 0.6);
  float m = sin(w.y * 1.8 - t * 0.38 + 1.0 * sin(w.x * 1.4 - t * 0.3));
  float f = n * 0.6 + m * 0.4;
  float e = sin(th - t * 0.65 + 1.2 * sin(t * 0.27));
  f = mix(f, e * 0.9 + f * 0.25, wall);
  return smoothstep(-0.8, 1.0, f);
}

float dots(vec2 p, float pitch, float r, float soft) {
  vec2 g = vec2(pitch, pitch * 1.7320508);
  vec2 a = mod(p, g) - g * 0.5;
  vec2 b = mod(p + g * 0.5, g) - g * 0.5;
  float d = min(length(a), length(b));
  return 1.0 - smoothstep(r - soft, r + soft, d);
}

vec3 picture(vec2 uv, float s) {
  vec2 p = uv * 2.0 - 1.0;
  float a = sin(p.x * 1.7 + s * 3.1 + 1.3 * sin(p.y * 1.3 + s));
  float b = sin(p.y * 2.1 - s * 2.3 + 1.1 * sin(p.x * 1.9 - s * 1.7));
  float c = sin((p.x + p.y) * 1.2 + s * 5.0);
  vec3 col = mix(uA, uB, a * 0.5 + 0.5);
  col = mix(col, uC, smoothstep(-0.2, 0.8, b) * 0.7);
  col = mix(col, uD, smoothstep(0.2, 1.0, c) * 0.6);
  float d = length(p - vec2(sin(s * 4.0) * 0.4, cos(s * 2.7) * 0.35));
  col += (1.0 - smoothstep(0.0, 0.9, d)) * 0.22;
  col *= 0.78 + 0.22 * uv.y;
  return clamp(col, 0.0, 1.0);
}

float h1(float n) { return fract(sin(n * 1.731 + 0.37) * 143.758); }

float ringShape(vec2 q, float seed, float t) {
  vec2 o = (vec2(h1(seed), h1(seed + 3.1)) - 0.5) * 0.34;
  vec2 p = q - o;
  float a = atan(p.y, p.x);
  return length(p) * (1.0
    + (0.03 + 0.05 * h1(seed + 5.3)) * sin(2.0 * a + 6.28 * h1(seed + 7.7) + t * 0.45)
    + (0.02 + 0.04 * h1(seed + 9.1)) * sin(3.0 * a + 6.28 * h1(seed + 1.9) + t * 0.7)
    + 0.018 * sin(5.0 * a + 6.28 * h1(seed + 4.4) - t * 1.1));
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = h1(i.x + i.y * 57.0);
  float b = h1(i.x + 1.0 + i.y * 57.0);
  float c = h1(i.x + (i.y + 1.0) * 57.0);
  float d = h1(i.x + 1.0 + (i.y + 1.0) * 57.0);
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float w = 0.5;
  for (int i = 0; i < 5; i++) {
    v += w * vnoise(p);
    p = rot(0.6) * p * 2.03 + 11.7;
    w *= 0.5;
  }
  return v;
}

float depth(vec2 uv) {
  float s = 0.0;
  for (int i = 0; i < 8; i++) {
    float a = float(i) * 0.7854;
    vec4 tex = texture2D(uTex, uv + vec2(cos(a), sin(a)) * 0.022);
    s += dot(tex.rgb, vec3(0.3, 0.59, 0.11)) * tex.a;
  }
  return 1.0 - s / 8.0;
}

vec4 photoRgba(vec2 uv, float k) {
  float d = depth(uv);
  vec2 dir = uv - 0.5;
  vec2 p = uv - dir * k * (0.1 + 0.22 * d);
  vec2 ca = dir * 0.008 * k;
  vec4 cG = texture2D(uTex, p);
  float r = texture2D(uTex, p - ca).r;
  float b = texture2D(uTex, p + ca).b;
  return vec4(r, cG.g, b, cG.a);
}

void main() {
  vec2 res = uRes / uDpr;
  vec2 px = gl_FragCoord.xy / uDpr;
  vec2 c = px - res * 0.5;
  vec2 q = c / (min(res.x, res.y) * 0.5);
  float t = uT;

  float inside = -sdBox(c, res * 0.5, uRadius);
  float edge = smoothstep(0.0, 10.0, inside);
  float span = min(res.x, res.y) * 0.5;
  float rim = -sdBox(c, res * 0.5, span * 0.9) / span;
  float wall = 1.0 - smoothstep(0.0, 0.55, rim);
  vec2 ed = (res * 0.5 - abs(c)) / span;
  float corner = (1.0 - smoothstep(0.0, 0.6, ed.x)) * (1.0 - smoothstep(0.0, 0.6, ed.y));
  float th = atan(c.y / res.y, c.x / res.x);

  float pitch = 3.2;
  float P = 1.45;
  float age = mod(uAge, P);
  float age2 = age + P;
  float seedBase = floor(uSeed * 17.0);
  float n1 = floor(uAge / P) + seedBase;
  float n2 = n1 - 1.0;
  float R = age * (0.85 + 0.25 * h1(n1 + 2.2)) - 0.15;
  float R2 = age2 * (0.85 + 0.25 * h1(n2 + 2.2)) - 0.15;
  float w1 = 0.26 + 0.16 * h1(n1 + 8.8);
  float w2 = 0.26 + 0.16 * h1(n2 + 8.8);
  float fade = (1.0 - smoothstep(1.6, 2.9, age)) * smoothstep(0.0, 0.7, age);
  float fade2 = (1.0 - smoothstep(1.6, 2.9, age2)) * step(P, uAge);

  vec2 qr = mix(q, c / (res * 0.5), 0.55);
  float qrl = length(qr);
  float qra = atan(qr.y, qr.x);
  float qn = qrl * (1.0
    + 0.045 * sin(2.0 * qra + uT * 0.45 + 4.1 + uSeed * 1.7)
    + 0.03 * sin(3.0 * qra + uT * 0.7 + uSeed * 2.3)
    + 0.015 * sin(5.0 * qra - uT * 1.1 + 1.7 + uSeed * 3.1));

  vec2 dm = q - uMouse;
  float mh = exp(-dot(dm, dm) / 0.16) * uHover;
  float s1 = ringShape(q, n1, uT) - mh * 0.6;
  float s2 = ringShape(q, n2, uT) - mh * 0.6;
  float ring = exp(-sq((s1 - R) / w1)) * fade
    + exp(-sq((s2 - R2) / w2)) * fade2;
  float tilt = 0.38 + (h1(uSeed * 0.37) - 0.5) * 0.52;
  vec2 lp = rot(tilt) * (c - normalize(c + 1e-4) * ring * 10.0 + normalize(dm + 1e-4) * mh * 14.0);
  lp += 4.2 * vec2(
    sin(q.y * 1.8 + t * 0.32) + sin(q.x * 1.2 - t * 0.2),
    cos(q.x * 1.7 - t * 0.28) + sin(q.y * 1.4 + t * 0.22)
  );
  float soft = 0.55 + (1.0 - edge) * 1.5;

  float fr = field(q, t, wall, th);
  float fg = field(q, t + 0.03, wall, th);
  float fb = field(q, t + 0.06, wall, th);
  vec3 Rc = R + vec3(-0.018, 0.0, 0.018);
  vec3 R2c = R2 + vec3(-0.018, 0.0, 0.018);
  vec3 bend = (vec3(fr, fg, fb) - 0.5) * 0.85;
  vec3 qw1 = vec3(s1) + bend;
  vec3 qw2 = vec3(s2) + bend;
  vec3 rings = min(vec3(1.0), 1.2 * (
    exp(-sq3((qw1 - Rc) / w1)) * fade +
    exp(-sq3((qw2 - R2c) / w2)) * fade2));
  rings *= mix(0.65, 1.0, uPulse);
  fr = rings.r;
  fg = rings.g;
  fb = rings.b;
  vec2 o1 = vec2(pitch * 0.5, pitch * 0.2887);
  vec2 o2 = vec2(0.0, pitch * 0.5774);
  vec3 f = max(vec3(fr, fg, fb), vec3(0.08 * fade));
  vec3 r = pitch * 0.32 * (0.35 + 0.65 * f);
  vec3 dd = vec3(
    dots(lp + o1, pitch, r.r, soft),
    dots(lp, pitch, r.g, soft),
    dots(lp + o2, pitch, r.b, soft)
  );
  dd = mix(vec3(dot(dd, vec3(0.333))), dd, 0.28);
  vec3 load = (dd * 0.55 + 0.25) * f * sqrt(f) * (1.0 + 0.65 * corner) * (1.0 + 1.8 * mh)
    * (1.0 + mix(0.35, 0.9, uDark) * (1.0 - smoothstep(0.0, span * 0.32, inside)))
    * edge * uLoad;

  vec2 uv = px / res;
  vec2 wob = vec2(
    sin(uv.y * 7.0 + t * 3.0) + sin(uv.x * 4.3 - t * 2.0),
    cos(uv.x * 6.0 - t * 2.5) + sin(uv.y * 5.1 + t * 1.7)
  );
  float show = (1.0 - smoothstep(uFront - 0.14, uFront + 0.04, qn)) * step(-0.2, uFront);
  float K = exp(-sq((qrl - uFront) / 0.18)) * uK;
  vec2 uw = 0.5 + (uv - 0.5) * (1.0 - 0.12 * K) + wob * 0.018 * K;
  vec4 picSample = uHasTex > 0.5
    ? photoRgba(0.5 + (uv - 0.5) + wob * 0.008 * K, K)
    : vec4(picture(uw, uSeed), 1.0);
  float hd = dots(lp, pitch * 1.15, pitch * 0.36, 1.0);
  vec3 tintLift = mix(vec3(-0.02), vec3(0.06), uDark);
  vec3 pic = clamp(mix(picSample.rgb, picSample.rgb * (0.68 + 0.44 * hd) + tintLift * hd, K * 0.55), 0.0, 1.0);
  pic *= mix(1.0, edge, K * 0.45);
  float picAlpha = clamp(picSample.a, 0.0, 1.0);

  float la = max(load.r, max(load.g, load.b));
  vec3 lightInk = vec3(0.11, 0.12, 0.15) + (load - vec3(la)) * 0.18;
  vec3 lrgb = mix(lightInk, load, uDark);
  float lal = mix(la * 0.62, la, uDark);

  if (uHasTex > 0.5 && uPre > 0.0) {
    vec4 srcSample = texture2D(uTex, uv);
    vec3 src = srcSample.rgb;
    vec2 e = vec2(0.004, 0.0);
    float l0 = dot(src, vec3(0.3, 0.59, 0.11));
    float gx = dot(texture2D(uTex, uv + e.xy).rgb - texture2D(uTex, uv - e.xy).rgb, vec3(0.33));
    float gy = dot(texture2D(uTex, uv + e.yx).rgb - texture2D(uTex, uv - e.yx).rgb, vec3(0.33));
    float detail = smoothstep(0.03, 0.25, length(vec2(gx, gy))) * (1.0 - smoothstep(0.85, 0.97, l0));
    float n = fbm(uv * vec2(3.2, 4.0) + vec2(uT * 0.05, -uT * 0.03));
    float vis = smoothstep(0.45, 1.0, detail + (n - 0.5) * 0.45) * uPre * edge * srcSample.a;
    float dotMask = dot(dd, vec3(0.333));
    vec3 darkPre = max(lrgb, src * (0.45 + 0.55 * vis));
    vec3 lightPre = mix(lrgb, src, vis * dotMask * 0.42);
    lrgb = mix(lightPre, darkPre, uDark);
    lal = max(lal, vis * mix(dotMask * 0.16, 0.38, uDark));
  }

  vec4 outc = mix(vec4(clamp(lrgb, 0.0, 1.0), clamp(lal, 0.0, 1.0)), vec4(pic, picAlpha), show);
  vec3 Fc = uFront + vec3(-0.022, 0.0, 0.022);
  vec3 fring = exp(-sq3((vec3(qn) - Fc) / 0.11)) * uK * edge
    * step(-0.2, uFront) * (0.45 + 0.85 * dot(dd, vec3(0.333)));
  float fmax = max(fring.r, max(fring.g, fring.b));
  float darkA = min(1.0, fmax * 0.72);
  float lightA = min(0.55, fmax * 0.55);
  vec3 darkRgb = outc.rgb + fring * 0.72;
  vec3 lightRgb = mix(outc.rgb, vec3(0.84, 0.86, 0.90), lightA * 0.55);
  outc.rgb = mix(lightRgb, darkRgb, uDark);
  outc.a = clamp(max(outc.a, mix(lightA, darkA, uDark)), 0.0, 1.0);
  gl_FragColor = vec4(clamp(outc.rgb, 0.0, 1.0) * outc.a, outc.a);
}
`;

export function createDotFieldLoader(
  canvas,
  { orbCircles = [], getDark = () => true, defaultWidth = STAGE_WIDTH, defaultHeight = STAGE_HEIGHT } = {},
) {
  let gl = null;
  let glReady = false;
  let program = null;
  let locs = null;
  let tex = null;
  let ctx2d = null;
  let stageEntries = [];

  let active = false;
  let completed = false;
  let rafId = 0;
  let startMs = 0;
  let lastFrameMs = 0;
  let finishStartMs = 0;
  let texStartMs = 0;
  let hasTex = false;
  let phase = 'scan';
  let targetRatio = null;
  let smoothRatio = 0;
  let startFront = null;
  let runSeed = 0;
  let orbAngle = 0;
  let orbSpeed = 1.0;
  let dpr = 1;
  let clearGen = 0;
  let lastFront = -1;

  const pointer = { x: 0, y: 0, on: 0 };
  const pointerSmooth = { x: 0, y: 0, on: 0 };

  const reducedMotionQuery = typeof window !== 'undefined' && window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null;

  function isReducedMotion() {
    return Boolean(reducedMotionQuery && reducedMotionQuery.matches);
  }

  function initGL() {
    if (!canvas) return false;
    try {
      gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
    } catch (e) {
      console.error('[plugin:canvas]', e);
      gl = null;
    }
    if (!gl) return false;

    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      gl = null;
      return false;
    }

    program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      program = null;
      gl = null;
      return false;
    }

    gl.useProgram(program);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(program, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    locs = {};
    for (const name of [
      'uRes', 'uMouse', 'uHover', 'uDpr', 'uT', 'uAge', 'uPulse',
      'uLoad', 'uPre', 'uFront', 'uK', 'uSeed', 'uRadius', 'uDark',
      'uA', 'uB', 'uC', 'uD', 'uTex', 'uHasTex',
    ]) {
      locs[name] = gl.getUniformLocation(program, name);
    }

    syncTheme();
    gl.uniform1f(locs.uHasTex, 0);
    return true;
  }

  function syncTheme() {
    if (!glReady || !gl || !locs) return;
    const dark = Boolean(getDark());
    const pal = dark ? PALETTE_DARK : PALETTE_LIGHT;
    gl.useProgram(program);
    gl.uniform3fv(locs.uA, pal.a);
    gl.uniform3fv(locs.uB, pal.b);
    gl.uniform3fv(locs.uC, pal.c);
    gl.uniform3fv(locs.uD, pal.d);
    gl.uniform1f(locs.uDark, dark ? 1 : 0);
  }

  function resize() {
    if (!canvas) return;
    dpr = Math.min(2, (typeof window !== 'undefined' && window.devicePixelRatio) || 1);
    const w = Math.max(1, Math.round((canvas.clientWidth || defaultWidth) * dpr));
    const h = Math.max(1, Math.round((canvas.clientHeight || defaultHeight) * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    if (glReady && gl) gl.viewport(0, 0, canvas.width, canvas.height);
  }

  glReady = initGL();
  if (!glReady && canvas) {
    try {
      ctx2d = canvas.getContext('2d');
    } catch (e) {
      console.error('[plugin:canvas]', e);
      ctx2d = null;
    }
  }
  resize();

  if (canvas) {
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      glReady = false;
      gl = null;
      program = null;
      locs = null;
      tex = null;
    });
  }

  if (typeof MutationObserver !== 'undefined' && typeof document !== 'undefined') {
    new MutationObserver(syncTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style'] });
  }

  const onPointerMove = (e) => {
    if (!active || !canvas) return;
    const rect = canvas.getBoundingClientRect();
    const span = Math.max(1, Math.min(rect.width, rect.height) / 2);
    pointer.x = (e.clientX - rect.left - rect.width / 2) / span;
    pointer.y = -(e.clientY - rect.top - rect.height / 2) / span;
    pointer.on = (
      e.clientX >= rect.left && e.clientX <= rect.right &&
      e.clientY >= rect.top && e.clientY <= rect.bottom
    ) ? 1 : 0;
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('pointermove', onPointerMove);
  }

  function stepOrb(dtSec) {
    if (!orbCircles || !orbCircles.length) return;
    orbSpeed += (1.0 - orbSpeed) * Math.min(1, 1.5 * dtSec);
    orbAngle += dtSec * orbSpeed;
    for (let i = 0; i < orbCircles.length; i += 1) {
      const circle = orbCircles[i];
      if (!circle) continue;
      if (isReducedMotion()) {
        const a = (i * Math.PI) / 2;
        circle.setAttribute('cx', (7 + Math.cos(a) * 3.6).toFixed(2));
        circle.setAttribute('cy', (7 + Math.sin(a) * 3.6).toFixed(2));
        circle.setAttribute('r', '1.05');
        continue;
      }
      const a = 1.6 * orbAngle + (i * Math.PI) / 2;
      const rad = 3.6 + 1.6 * Math.sin(2.2 * orbAngle + 1.3 * i);
      circle.setAttribute('cx', (7 + Math.cos(a) * rad).toFixed(2));
      circle.setAttribute('cy', (7 + Math.sin(a) * rad).toFixed(2));
      circle.setAttribute('r', (1.05 + 0.35 * Math.sin(2.2 * orbAngle + 1.3 * i + 1.6)).toFixed(2));
    }
  }

  function fillRoundedTile(c, cx, cy, cardW, cardH, rad, dark) {
    c.save();
    c.beginPath();
    c.moveTo(cx + rad, cy);
    c.arcTo(cx + cardW, cy, cx + cardW, cy + cardH, rad);
    c.arcTo(cx + cardW, cy + cardH, cx, cy + cardH, rad);
    c.arcTo(cx, cy + cardH, cx, cy, rad);
    c.arcTo(cx, cy, cx + cardW, cy, rad);
    c.closePath();
    c.fillStyle = dark ? 'rgba(255, 255, 255, 0.045)' : 'rgba(0, 0, 0, 0.035)';
    c.fill();
    c.lineWidth = dpr;
    c.strokeStyle = dark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)';
    c.stroke();
    c.restore();
  }

  function renderImageStage(img, srcW, srcH, targetCanvas) {
    const cw = targetCanvas.width;
    const ch = targetCanvas.height;
    const c = targetCanvas.getContext('2d');
    c.clearRect(0, 0, cw, ch);

    const iw = Math.max(1, Number(srcW) || img.naturalWidth || cw);
    const ih = Math.max(1, Number(srcH) || img.naturalHeight || ch);
    const ar = iw / ih;
    const useContain = Math.max(iw, ih) < 160 || ar < 0.9 || ar > 2.6;

    if (useContain) {
      const dark = Boolean(getDark());
      const pad = 12 * dpr;
      const availW = Math.max(1, cw - pad * 2);
      const availH = Math.max(1, ch - pad * 2);
      const small = Math.max(iw, ih) < 64;
      const maxNative = small
        ? Math.max(2 * dpr, (img.naturalWidth || iw) / iw)
        : Math.max(1, (img.naturalWidth || iw) / iw);
      const cap = small ? 2.2 * dpr : 1.5 * dpr;
      const scale = Math.min(cap, maxNative, availW / iw, availH / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      if (Math.max(iw, ih) < 160) {
        const cardPad = 14 * dpr;
        const cardW = dw + cardPad * 2;
        const cardH = dh + cardPad * 2;
        fillRoundedTile(c, (cw - cardW) / 2, (ch - cardH) / 2, cardW, cardH, 12 * dpr, dark);
      }
      c.drawImage(img, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
    } else {
      const scale = Math.max(cw / iw, ch / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      c.drawImage(img, (cw - dw) / 2, Math.min(0, (ch - dh) * 0.25), dw, dh);
    }
  }

  function renderCollageStage(entries, targetCanvas) {
    const cw = targetCanvas.width;
    const ch = targetCanvas.height;
    const c = targetCanvas.getContext('2d');
    c.clearRect(0, 0, cw, ch);

    const dark = Boolean(getDark());
    const rects = computeCollageRects(entries, cw, ch, 10 * dpr, 8 * dpr);
    const rad = 8 * dpr;
    const innerPad = 4 * dpr;

    for (let i = 0; i < rects.length; i += 1) {
      const entry = entries[i];
      const cell = rects[i];
      if (!entry || !cell) continue;
      fillRoundedTile(c, cell.x, cell.y, cell.w, cell.h, rad, dark);
      const availW = Math.max(1, cell.w - innerPad * 2);
      const availH = Math.max(1, cell.h - innerPad * 2);
      const iw = Math.max(1, Number(entry.w) || entry.img.naturalWidth || availW);
      const ih = Math.max(1, Number(entry.h) || entry.img.naturalHeight || availH);
      const scale = Math.min(2.2 * dpr, availW / iw, availH / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      c.drawImage(entry.img, cell.x + (cell.w - dw) / 2, cell.y + (cell.h - dh) / 2, dw, dh);
    }
  }

  function renderStageEntries(entries, targetCanvas) {
    if (!entries || !entries.length) return;
    if (entries.length === 1) {
      const e = entries[0];
      renderImageStage(e.img, e.w, e.h, targetCanvas);
      return;
    }
    renderCollageStage(entries, targetCanvas);
  }

  function draw2DFallback(nowMs, uniforms, maxFront) {
    if (!ctx2d || !canvas) return;
    const w = canvas.width;
    const h = canvas.height;
    const dark = Boolean(getDark());
    ctx2d.clearRect(0, 0, w, h);

    const loaded = stageEntries.filter(Boolean);
    if (loaded.length && uniforms.uFront > -0.2) {
      const norm = clamp01((uniforms.uFront + 0.1) / maxFront);
      ctx2d.save();
      ctx2d.beginPath();
      ctx2d.arc(w / 2, h / 2, Math.hypot(w, h) * 0.55 * norm, 0, Math.PI * 2);
      ctx2d.clip();
      renderStageEntries(loaded, canvas);
      ctx2d.restore();
    }

    const pulseAlpha = (0.14 + 0.08 * Math.sin(nowMs / 350)) * uniforms.uLoad;
    if (pulseAlpha > 0.01) {
      ctx2d.strokeStyle = dark
        ? `rgba(220, 228, 240, ${pulseAlpha.toFixed(3)})`
        : `rgba(30, 34, 42, ${pulseAlpha.toFixed(3)})`;
      ctx2d.lineWidth = 1.5 * dpr;
      const rad = Math.min(w, h) * (0.22 + 0.08 * Math.sin(nowMs / 420));
      ctx2d.beginPath();
      ctx2d.arc(w / 2, h / 2, rad, 0, Math.PI * 2);
      ctx2d.stroke();
    }
  }

  function drawFrame(nowMs) {
    if (!active) return;

    const dtMs = Math.min(100, Math.max(0, nowMs - lastFrameMs));
    lastFrameMs = nowMs;
    const dtSec = dtMs / 1000;

    if (!completed) {
      stepOrb(dtSec);
    }

    if (targetRatio !== null) {
      const alpha = Math.min(1, dtMs / 120);
      smoothRatio += (targetRatio - smoothRatio) * alpha;
      if (Math.abs(targetRatio - smoothRatio) < 0.001) smoothRatio = targetRatio;
    }

    const cssW = (canvas && canvas.clientWidth) || (canvas ? canvas.width / dpr : defaultWidth);
    const cssH = (canvas && canvas.clientHeight) || (canvas ? canvas.height / dpr : defaultHeight);
    const maxFront = computeMaxFront(cssW, cssH);

    const elapsedMs = nowMs - startMs;
    const texElapsedMs = hasTex ? Math.max(0, nowMs - texStartMs) : 0;
    const finishMs = completed ? Math.max(0, nowMs - finishStartMs) : null;
    const reduced = isReducedMotion();

    const uniforms = computeLoaderUniforms({
      phase,
      ratio: targetRatio === null ? null : smoothRatio,
      elapsedMs,
      hasTex,
      texElapsedMs,
      finishMs,
      startFront,
      maxFront,
      reducedMotion: reduced,
    });
    lastFront = uniforms.uFront;

    if (!glReady || !gl || !locs) {
      draw2DFallback(nowMs, uniforms, maxFront);
    } else {
      const hoverAlpha = Math.min(1, dtMs / 120);
      pointerSmooth.x += (pointer.x - pointerSmooth.x) * hoverAlpha;
      pointerSmooth.y += (pointer.y - pointerSmooth.y) * hoverAlpha;
      const hoverTarget = pointer.on * (completed || reduced ? 0 : 1);
      pointerSmooth.on += (hoverTarget - pointerSmooth.on) * Math.min(1, dtMs / 250);

      const animSec = reduced ? 0 : elapsedMs / 1000;

      gl.useProgram(program);
      gl.uniform2f(locs.uRes, canvas.width, canvas.height);
      gl.uniform1f(locs.uDpr, dpr);
      gl.uniform1f(locs.uRadius, RADIUS_OUTER);
      gl.uniform1f(locs.uT, animSec * 1.3 + runSeed * 0.73);
      gl.uniform1f(locs.uSeed, runSeed);
      gl.uniform1f(locs.uAge, animSec);
      gl.uniform1f(locs.uPulse, reduced ? 0.0 : 1.0);
      gl.uniform2f(locs.uMouse, pointerSmooth.x, pointerSmooth.y);
      gl.uniform1f(locs.uHover, pointerSmooth.on);
      gl.uniform1f(locs.uLoad, uniforms.uLoad);
      gl.uniform1f(locs.uPre, uniforms.uPre);
      gl.uniform1f(locs.uFront, uniforms.uFront);
      gl.uniform1f(locs.uK, uniforms.uK);
      gl.uniform1f(locs.uHasTex, hasTex ? 1.0 : 0.0);

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    if (completed && finishMs >= FINISH_DURATION_MS + FINISH_SETTLE_BUFFER_MS) {
      active = false;
      rafId = 0;
      return;
    }
    rafId = requestAnimationFrame(drawFrame);
  }

  return {
    start({ seed = 0 } = {}) {
      const now = performance.now();
      active = true;
      completed = false;
      startMs = now;
      lastFrameMs = now;
      finishStartMs = 0;
      phase = 'scan';
      targetRatio = null;
      smoothRatio = 0;
      startFront = null;
      lastFront = -1;
      runSeed = Number.isFinite(Number(seed)) ? Number(seed) : 0;
      orbAngle = 0;
      orbSpeed = 1.0;
      stepOrb(0);
      resize();
      syncTheme();
      if (!rafId && typeof requestAnimationFrame === 'function') {
        rafId = requestAnimationFrame(drawFrame);
      }
    },

    setProgress(nextPhase, nextRatio) {
      phase = nextPhase || 'scan';
      if (phase === 'scan' || nextRatio === null || nextRatio === undefined) {
        return;
      }
      const clamped = clamp01(nextRatio);
      targetRatio = targetRatio === null ? clamped : Math.max(targetRatio, clamped);
    },

    setImage(uri, srcW, srcH, meta = {}) {
      if (!uri) return;
      const isMulti = Number(meta.total) > 1;
      const idx = isMulti ? Math.max(0, Math.min(3, Math.floor(Number(meta.index) || 0))) : 0;
      if (!isMulti) {
        clearGen += 1;
        stageEntries = [];
      }
      const gen = clearGen;
      const img = new Image();
      const redrawIfSettled = () => {
        if (completed && !active && !rafId) {
          active = true;
          drawFrame(Math.max(performance.now(), finishStartMs + FINISH_DURATION_MS + FINISH_SETTLE_BUFFER_MS));
          active = false;
          if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = 0;
          }
        }
      };

      img.onload = () => {
        if (gen !== clearGen) return;
        stageEntries[idx] = { img, w: srcW, h: srcH };
        const loaded = stageEntries.filter(Boolean);
        hasTex = loaded.length > 0;
        if (!texStartMs) texStartMs = performance.now();

        if (!glReady || !gl || !locs) {
          redrawIfSettled();
          return;
        }
        resize();
        const off = document.createElement('canvas');
        off.width = Math.max(1, canvas.width);
        off.height = Math.max(1, canvas.height);
        renderStageEntries(loaded, off);

        if (tex) {
          gl.deleteTexture(tex);
          tex = null;
        }
        tex = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, off);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.useProgram(program);
        gl.uniform1i(locs.uTex, 0);
        gl.uniform1f(locs.uHasTex, 1.0);
        redrawIfSettled();
      };
      img.src = uri;
    },

    complete() {
      if (completed) return;
      completed = true;
      finishStartMs = performance.now();
      startFront = lastFront >= -0.08 ? lastFront : -0.08;
      if (targetRatio === null) {
        phase = 'pack';
        targetRatio = 1;
        smoothRatio = 1;
      }
      if (!rafId && active && typeof requestAnimationFrame === 'function') {
        lastFrameMs = performance.now();
        rafId = requestAnimationFrame(drawFrame);
      }
    },

    stop() {
      active = false;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    },

    clearImage() {
      clearGen += 1;
      hasTex = false;
      texStartMs = 0;
      stageEntries = [];
      if (glReady && gl && tex) {
        gl.deleteTexture(tex);
        tex = null;
      }
      if (glReady && gl && locs) {
        gl.useProgram(program);
        gl.uniform1f(locs.uHasTex, 0.0);
      }
    },
  };
}
