// The scene API is a bridge. Restrict the property bag to a *single*
// synchronous members read. Keep native methods bound to the real node.
export function snapshotNode(source) {
  if (typeof Proxy !== "function") return source;
  const values = Object.create(null);
  return new Proxy(source, {
    get(node, key) {
      if (key in values) return values[key];
      // Figma's deprecated boolean getter is costly even for unlocked nodes.
      // Only a documented, explicit null is definitive. Fall back to the
      // existing getter for locked nodes, old runtimes and failed reads.
      if (key === "constrainProportions") {
        try {
          if (node.targetAspectRatio === null) return false;
        } catch {
          // Let the existing diagnostic path read the legacy property.
        }
      }
      const value = node[key];
      if (typeof value === "function") {
        const desc = Object.getOwnPropertyDescriptor(node, key);
        if (desc && desc.configurable === false && desc.writable === false) return value;
        return value.bind(node);
      }
      values[key] = value;
      return value;
    },
  });
}

// Keep the original 12 ms slice and the timer fallback. Let the UI post
// back sooner when timers are clamped. A late reply cannot wake another
// slice, even when a cancelled run is immediately replaced.
export function createScanClock(send) {
  let sequence = 0;
  const pending = new Map();
  const resume = (tick) => {
    const turn = pending.get(tick);
    if (!turn) return;
    pending.delete(tick);
    clearTimeout(turn.timer);
    turn.resolve();
  };
  const yieldToHost = () => new Promise((resolve) => {
    const tick = ++sequence;
    const timer = setTimeout(() => resume(tick), 0);
    pending.set(tick, { timer, resolve });
    try {
      send({ type: "scan-tick", tick });
    } catch {
      // Continue on the timer if the iframe is unavailable.
    }
  });
  return { resume, yieldToHost };
}
