import {
  FRAME,
  HEIGHT,
  ICON_SIZE,
  MAX_H,
  ROW_HEIGHT,
  MAX_VISIBLE_ROWS,
  STAGE_HEIGHT,
  GAP,
  computeBodyHeight,
  computePanelHeight,
} from "./panel.js";

// Drawer & dock motion duration: 200ms = exact 12 frames @ 60Hz, 24 frames @ 120Hz (within 150-250ms dock reference class).
export const MOTION_MS = 200;

// Exponential ease decay: 2^-10 = 0.00098 (< 0.2px residual over 192px travel -> zero final-frame 1px jump).
export const EXPO_DECAY = 10;

export function clamp01(x) {
  return x < 0 ? 0 : x > 1 ? 1 : x;
}

export function easeOutExpo(t) {
  const x = clamp01(t);
  return x >= 1 ? 1 : 1 - Math.pow(2, -EXPO_DECAY * x);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

// Horizontal slot stride on 4px grid: 28px button + 8px gap = 36px (px).
export const SLOT_STEP = FRAME.btn + GAP;

// Status icon slot width: 14px icon + 8px gap matching .meta-txt = 22px (px).
export const STATUS_ICON_SLOT = ICON_SIZE + GAP;

// Subtle vertical entry displacement inside body accordion: -8px (px).
const ENTER_OFFSET_Y = -GAP;

export function poseOf({
  k = "idle",
  queueCount = 0,
  hasFreshSel = false,
  hasError = false,
} = {}) {
  const qc = Math.max(0, Math.round(Number(queueCount) || 0));
  const exporting = k === "running" || k === "saved";
  const queueOpen = !exporting && qc > 0;
  const errOpen = !exporting && Boolean(hasError);

  const bodyH = computeBodyHeight({ k, queueCount: qc });
  const hostH = computePanelHeight({ k, queueCount: qc, hasError: errOpen });
  const errH = errOpen ? ROW_HEIGHT + GAP : 0;

  // Compute exact action slot widths (outer right edge flush at 0 margin, leading items take +GAP).
  const goOpen = k !== "running";
  const cancelOpen = k === "running";
  const pinOpen = !exporting && Boolean(hasFreshSel);
  const clearOpen = queueOpen;

  return {
    k,
    queueCount: qc,
    scrollable: queueOpen && qc > MAX_VISIBLE_ROWS,
    bodyH,
    errH,
    hostH,
    queueOpacity: queueOpen ? 1 : 0,
    queueY: queueOpen ? 0 : ENTER_OFFSET_Y,
    stageOpacity: exporting ? 1 : 0,
    stageY: exporting ? 0 : ENTER_OFFSET_Y,
    stageAlive: exporting,
    errOpacity: errOpen ? 1 : 0,
    statusIconW: exporting ? STATUS_ICON_SLOT : 0,
    statusIconOpacity: exporting ? 1 : 0,
    pinW: pinOpen ? SLOT_STEP : 0,
    clearW: clearOpen ? SLOT_STEP : 0,
    goW: goOpen ? FRAME.btn : 0,
    cancelW: cancelOpen ? FRAME.btn : 0,
    pinOpacity: pinOpen ? 1 : 0,
    clearOpacity: clearOpen ? 1 : 0,
    goOpacity: goOpen ? 1 : 0,
    cancelOpacity: cancelOpen ? 1 : 0,
  };
}

export function createTransition(fromPose, toPose, durationMs = MOTION_MS) {
  return {
    type: "transition",
    from: { ...fromPose },
    to: { ...toPose },
    durationMs: Math.max(0, Number(durationMs) || 0),
  };
}

export function sampleTransition(tr, elapsedMs) {
  const { from, to, durationMs } = tr;
  const rawT = durationMs <= 0 ? 1 : clamp01(elapsedMs / durationMs);
  const e = easeOutExpo(rawT);

  const hostH = Math.max(
    HEIGHT,
    Math.min(MAX_H, Math.round(lerp(from.hostH, to.hostH, e))),
  );
  const errH = Math.max(0, Math.round(lerp(from.errH, to.errH, e)));
  const bodyH = Math.max(0, hostH - HEIGHT - errH);

  const queueOpacity = Number(lerp(from.queueOpacity, to.queueOpacity, e).toFixed(4));
  const stageOpacity = Number(lerp(from.stageOpacity, to.stageOpacity, e).toFixed(4));
  const errOpacity = Number(lerp(from.errOpacity, to.errOpacity, e).toFixed(4));

  return {
    rawT,
    e,
    done: rawT >= 1,
    k: to.k,
    queueCount: to.queueCount,
    hostH,
    errH,
    bodyH,
    scrollable: Boolean(to.scrollable && rawT >= 1),
    stageKeepAlive: Boolean(to.stageAlive || (from.stageAlive && rawT < 1)),
    queueOpacity,
    queueY: Number(lerp(from.queueY, to.queueY, e).toFixed(2)),
    queueVisible: queueOpacity > 0.005 || to.queueOpacity > 0,
    stageOpacity,
    stageY: Number(lerp(from.stageY, to.stageY, e).toFixed(2)),
    stageVisible: stageOpacity > 0.005 || to.stageOpacity > 0,
    errOpacity,
    errVisible: errH > 0 || errOpacity > 0.005 || to.errOpacity > 0,
    statusIconW: Number(lerp(from.statusIconW, to.statusIconW, e).toFixed(2)),
    statusIconOpacity: Number(lerp(from.statusIconOpacity, to.statusIconOpacity, e).toFixed(4)),
    pinW: Number(lerp(from.pinW, to.pinW, e).toFixed(2)),
    clearW: Number(lerp(from.clearW, to.clearW, e).toFixed(2)),
    goW: Number(lerp(from.goW, to.goW, e).toFixed(2)),
    cancelW: Number(lerp(from.cancelW, to.cancelW, e).toFixed(2)),
    pinOpacity: Number(lerp(from.pinOpacity, to.pinOpacity, e).toFixed(4)),
    clearOpacity: Number(lerp(from.clearOpacity, to.clearOpacity, e).toFixed(4)),
    goOpacity: Number(lerp(from.goOpacity, to.goOpacity, e).toFixed(4)),
    cancelOpacity: Number(lerp(from.cancelOpacity, to.cancelOpacity, e).toFixed(4)),
  };
}

export function frameToPose(frame, targetPose) {
  return {
    k: targetPose.k,
    queueCount: targetPose.queueCount,
    scrollable: frame.scrollable,
    bodyH: frame.bodyH,
    errH: frame.errH,
    hostH: frame.hostH,
    queueOpacity: frame.queueOpacity,
    queueY: frame.queueY,
    stageOpacity: frame.stageOpacity,
    stageY: frame.stageY,
    stageAlive: frame.stageKeepAlive,
    errOpacity: frame.errOpacity,
    statusIconW: frame.statusIconW,
    statusIconOpacity: frame.statusIconOpacity,
    pinW: frame.pinW,
    clearW: frame.clearW,
    goW: frame.goW,
    cancelW: frame.cancelW,
    pinOpacity: frame.pinOpacity,
    clearOpacity: frame.clearOpacity,
    goOpacity: frame.goOpacity,
    cancelOpacity: frame.cancelOpacity,
  };
}

export { FRAME, HEIGHT, MAX_H, STAGE_HEIGHT };
