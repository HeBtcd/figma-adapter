
export const FRAME = {
  width: 320,
  pad: 10,
  btn: 34,
};

export const HEIGHT = FRAME.pad + FRAME.btn + FRAME.pad;

export const initial = { k: "idle" };

export function reduce(panel, ev) {
  switch (ev.type) {
    case "start":
      return panel.k === "idle" || panel.k === "failed" ? { k: "running", done: 0, total: 0 } : panel;
    case "progress":
      return panel.k === "running" ? { k: "running", done: ev.done, total: ev.total } : panel;
    case "images":
      return panel.k === "running" ? { ...panel, image: { done: ev.done, total: ev.total } } : panel;
    case "done":
      return panel.k === "running" ? { k: "saved" } : panel;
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

export function chrome(panel, selected) {
  const base = { fill: "", sweep: false, hint: "" };
  switch (panel.k) {
    case "idle":
      return { ...base, tone: "idle", label: "Export", disabled: selected === 0 };
    case "running": {
      const p = percent(panel.done, panel.total);
      return { ...base, tone: "running", label: p === null ? "Exporting" : `Exporting ${p}%`,
        disabled: true, fill: p === null ? "" : `${p}%`, sweep: p === null };
    }
    case "saved":
      return { ...base, tone: "saved", label: "Saved", disabled: true };
    case "failed":
      return { ...base, tone: "failed", label: "Retry", disabled: false,
        hint: String(panel.error).split("\n")[0] };
    default:
      return { ...base, tone: "idle", label: "Export", disabled: true };
  }
}
