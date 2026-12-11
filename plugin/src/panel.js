import { IMAGE_UNIT_WEIGHT } from "./protocol.js";
export { IMAGE_UNIT_WEIGHT };

// Plugin window chrome on a strict 4px grid (px).
// Inner usable width 256px (280 - 2*12) fits worst-case "Exporting 99%" + Cancel cleanly inside dock footer.
// 28px circular button clears WCAG 2.2 AA 24px target and matches 2x ICON_SIZE.
export const FRAME = {
  width: 280,
  pad: 12,
  btn: 28,
};

// Box model: top pad + 28px button + bottom pad = 52px.
export const HEIGHT = FRAME.pad * 2 + FRAME.btn;

// Monochrome icon spec inside every 28px circular button and status slot: 14 / 28 = 50% fill ratio (px).
export const ICON_SIZE = 14;

// List & error row height: 28px button + 2px top/bottom inset = 32px (px).
export const ROW_HEIGHT = 32;

// Symmetric inset centering a 28px circular button inside a 32px row = 2px (px).
export const ROW_INSET = (ROW_HEIGHT - FRAME.btn) / 2;

export const MAX_VISIBLE_ROWS = 5;

// Bisects row 6 vertically (16px = 32 / 2) across the 12px/16px text baseline for unmistakable scroll affordance (px).
export const HALF_ROW = ROW_HEIGHT / 2;

// 5 full rows + 1 half row = 176px (px).
export const LIST_MAX_HEIGHT = MAX_VISIBLE_ROWS * ROW_HEIGHT + HALF_ROW;

export const WELL_PAD = 4;
export const GAP = 8;

// Apple HIG concentric radii: inner radius = outer radius - container padding (12 - 4 = 8px).
export const RADIUS_OUTER = 12;
export const RADIUS_INNER = RADIUS_OUTER - WELL_PAD;
export const RADIUS_KEYCAP = 4;

// Aligns queue row text (4 + 8), error text (12), and status text (12) on one 24px optical left axis from window edge (px).
export const TEXT_INSET = WELL_PAD + GAP;

// Inner stage width inside horizontal padding = 256px (px).
export const STAGE_WIDTH = FRAME.width - FRAME.pad * 2;

// Stage height on 256px inner width: 256 / 1.6 = 160px exact 16:10 and 40x4 on the 4px grid (px).
export const STAGE_HEIGHT = 160;

// Exact ceiling across legal states: 52 + max(stage 168, max queue 192 + error 40) = 284px (px).
export const MAX_H =
  HEIGHT +
  Math.max(
    STAGE_HEIGHT + GAP,
    LIST_MAX_HEIGHT + WELL_PAD * 2 + GAP + ROW_HEIGHT + GAP,
  );

export const initial = { k: "idle" };

export function computeBodyHeight({ k = "idle", queueCount = 0 } = {}) {
  if (k === "running" || k === "saved") {
    return STAGE_HEIGHT + GAP;
  }
  const qc = Math.max(0, Number(queueCount) || 0);
  if (qc > 0) {
    const listH = qc > MAX_VISIBLE_ROWS ? LIST_MAX_HEIGHT : qc * ROW_HEIGHT;
    return listH + WELL_PAD * 2 + GAP;
  }
  return 0;
}

export function computePanelHeight({
  k = "idle",
  queueCount = 0,
  hasError = false,
} = {}) {
  const exporting = k === "running" || k === "saved";
  let h = HEIGHT + computeBodyHeight({ k, queueCount });
  if (!exporting && hasError) {
    h += ROW_HEIGHT + GAP;
  }
  return Math.max(HEIGHT, Math.min(MAX_H, Math.round(h)));
}

export function formatBytes(n) {
  const v = Number(n);
  if (!Number.isFinite(v) || v < 0) return "";
  if (v < 1024) return `${Math.round(v)} B`;
  if (v < 1024 * 1024) return `${Math.round(v / 1024)} KB`;
  return `${(v / (1024 * 1024)).toFixed(1)} MB`;
}

export function workRatio(phase, weightDone = 0, weightTotal = 0, highWater = 0) {
  const hw = Math.max(0, Math.min(1, Number(highWater) || 0));
  if (phase === "scan") return null;
  if (phase === "pack" || phase === "saved") return Math.max(hw, 1);
  const wt = Number(weightTotal) || 0;
  if (wt <= 0) return Math.max(hw, 1);
  const wd = Math.max(0, Number(weightDone) || 0);
  return Math.max(hw, Math.min(1, wd / wt));
}

export function reduce(panel, ev) {
  switch (ev.type) {
    case "start":
      return panel.k === "idle" || panel.k === "failed" || panel.k === "saved"
        ? { k: "running", phase: "scan", done: 0, total: 0, weightDone: 0, weightTotal: 0, highWater: 0 }
        : panel;
    case "cancel":
      return panel.k === "running" ? initial : panel;
    case "progress": {
      if (panel.k !== "running") return panel;
      if (ev.phase) {
        const done = ev.done ?? 0;
        const total = ev.total ?? 0;
        const weightDone = ev.weightDone ?? 0;
        const weightTotal = ev.weightTotal ?? 0;
        const nextRatio = workRatio(ev.phase, weightDone, weightTotal, panel.highWater ?? 0);
        const highWater = nextRatio === null ? (panel.highWater ?? 0) : nextRatio;
        return {
          k: "running",
          phase: ev.phase,
          done,
          total,
          weightDone,
          weightTotal,
          highWater,
        };
      }
      return {
        k: "running",
        phase: null,
        done: ev.done,
        total: ev.total,
        weightDone: 0,
        weightTotal: 0,
        highWater: panel.highWater ?? 0,
      };
    }
    case "done":
      return panel.k === "running"
        ? { k: "saved", bytes: typeof ev.bytes === "number" ? ev.bytes : null }
        : panel;
    case "fail":
      return { k: "failed", error: ev.error };
    case "dismissError":
      return panel.k === "failed" ? initial : panel;
    case "settle":
      return panel.k === "saved" ? initial : panel;
    default:
      return panel;
  }
}

export function percent(done, total) {
  if (!total) return null;
  return Math.min(99, Math.floor((done / total) * 100));
}

export function chrome(panel, activeCount = 0) {
  const base = { verb: "", meta: "", label: "", ratio: null, hint: "", phase: "" };
  const count = Number(activeCount) || 0;
  switch (panel.k) {
    case "idle": {
      const verb = count > 0 ? `Export ${count} ${count === 1 ? "layer" : "layers"}` : "Export document";
      return { ...base, tone: "idle", verb, label: verb, disabled: false };
    }
    case "running": {
      const verb = "Exporting";
      const ratio = panel.phase
        ? (panel.phase === "scan" ? null : (panel.highWater ?? 0))
        : (panel.total ? Math.min(0.99, Math.max(0, panel.done / panel.total)) : null);
      const pct = ratio === null ? null : Math.min(99, Math.floor(ratio * 100));
      // Scan has no honest denominator (discovery inflates it), so show the live layer count instead of a fake ratio.
      const scanned = panel.phase === "scan" ? Math.max(0, Number(panel.done) || 0) : 0;
      const meta = panel.phase === "scan"
        ? (scanned > 0 ? `${scanned} ${scanned === 1 ? "node" : "nodes"}` : "")
        : pct !== null && pct > 0 ? `${pct}%` : "";
      const label = meta ? `${verb} ${meta}` : verb;
      return {
        ...base,
        tone: "running",
        verb,
        meta,
        label,
        disabled: true,
        ratio,
        phase: panel.phase || "",
      };
    }
    case "saved": {
      const verb = "Saved";
      const meta = panel.bytes != null ? formatBytes(panel.bytes) : "";
      return {
        ...base,
        tone: "saved",
        verb,
        meta,
        label: meta ? `${verb} ${meta}` : verb,
        disabled: false,
      };
    }
    case "failed":
      return {
        ...base,
        tone: "failed",
        verb: "Retry",
        label: "Retry",
        disabled: false,
        hint: String(panel.error).split("\n")[0],
      };
    default:
      return { ...base, tone: "idle", verb: "Export document", label: "Export document", disabled: true };
  }
}
