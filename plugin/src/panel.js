export const FRAME = {
  width: 280,
  pad: 12,
  btn: 24,
};

// Box model: 2px top border/pad + 24px btn + 12px bottom pad + 1px hairline = 39px.
export const HEIGHT = 2 + FRAME.btn + FRAME.pad + 1;

// Full-bleed edge-to-edge width is 280px; 280 / (16/9) = 158px, export total 158 + 38 = 196px <= 227px.
export const STAGE_HEIGHT = 158;

// Image byte read (~getBytesAsync) relative to GPU raster/preview readback (~exportAsync = 1.0).
// Perturbation across [0.1, 1.0] shifts real 21.9MB artboard total work W by < 0.6%.
export const IMAGE_UNIT_WEIGHT = 0.2;

export const initial = { k: "idle" };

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
      return panel.k === "idle" || panel.k === "failed"
        ? { k: "running", phase: null, done: 0, total: 0, weightDone: 0, weightTotal: 0, highWater: 0 }
        : panel;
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
      return panel.k === "running" ? { k: "failed", error: ev.error } : panel;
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

export function chrome(panel, selected = 0) {
  const base = { verb: "", meta: "", label: "", fill: "", sweep: false, ratio: null, hint: "", phase: "" };
  const count = Number(selected) || 0;
  switch (panel.k) {
    case "idle": {
      const verb = count > 0 ? `Export ${count} ${count === 1 ? "layer" : "layers"}` : "Export document";
      return { ...base, tone: "idle", verb, label: verb, disabled: false };
    }
    case "running": {
      if (panel.phase) {
        let verb = "Exporting";
        let meta = "";
        if (panel.phase === "scan") {
          verb = "Scanning";
          meta = panel.done > 0 ? String(panel.done) : "";
        } else if (panel.phase === "images") {
          verb = "Loading images";
          meta = panel.total > 0 ? `${panel.done} / ${panel.total}` : "";
        } else if (panel.phase === "rasters") {
          verb = "Rendering";
          meta = panel.total > 0 ? `${panel.done} / ${panel.total}` : "";
        } else if (panel.phase === "previews") {
          verb = "Previews";
          meta = panel.total > 0 ? `${panel.done} / ${panel.total}` : "";
        } else if (panel.phase === "pack") {
          verb = "Packing";
        }
        const label = meta ? `${verb} ${meta}` : verb;
        const ratio = panel.phase === "scan" ? null : (panel.highWater ?? 0);
        return {
          ...base,
          tone: "running",
          verb,
          meta,
          label,
          disabled: true,
          ratio,
          phase: panel.phase,
        };
      }
      const p = percent(panel.done, panel.total);
      const verb = p === null ? "Exporting" : `Exporting ${p}%`;
      return {
        ...base,
        tone: "running",
        verb,
        label: verb,
        disabled: true,
        fill: p === null ? "" : `${p}%`,
        sweep: p === null,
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
        disabled: true,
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
