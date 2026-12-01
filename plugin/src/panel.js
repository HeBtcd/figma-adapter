
// Geometry provenance, audited against primary sources 2026-12:
// - width 280: free parameter. Plugin windows are floating, not sidebar panels; no native
//   width standard exists anywhere. (320 before it was equally untraceable legacy.)
// - pad 12: reference class @create-figma-plugin/ui v4 — space-small 12px, the panel inset.
// - btn 24: reference class ibid. — primary button height is var(--space-24) = 24px.
//   30/32 have no provenance anywhere in Figma's panel UI; those were web-thinking sizes.
// HEIGHT is derived, not free: the compact state is the footer alone — padding-top 2 +
// btn + padding-bottom pad + border-top 1 (all CSS facts). The export button is the only
// constant of the interface; everything else unfolds above it.
export const FRAME = {
  width: 280,
  pad: 12,
  btn: 24,
};

export const HEIGHT = 2 + FRAME.btn + FRAME.pad + 1;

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
