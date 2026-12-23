import test from "node:test";
import assert from "node:assert/strict";
import { exportDocument } from "./src/export-doc.mjs";
import { createScanClock, snapshotNode } from "./src/scan.js";
import { parseHostMessage, parseUiMessage } from "./src/protocol.js";

test("snapshotNode reads bridge getters once and retains real node receivers", () => {
  let reads = 0;
  const raw = {
    get width() { assert.equal(this, raw); return ++reads; },
    get missing() { reads++; return undefined; },
    getStyledTextSegments() { return this; },
  };
  const read = snapshotNode(raw);
  assert.equal(read.width, 1);
  assert.equal(read.width, 1);
  assert.equal(read.getStyledTextSegments(), raw);
  assert.equal(read.missing, undefined);
  assert.equal(read.missing, undefined);
  assert.equal(reads, 2);
  assert.equal(snapshotNode(raw).width, 3);
});

test("unlocked ratios avoid the deprecated bridge, all other hosts use legacy diagnostics", () => {
  const locked = { get constrainProportions() { return true; }, targetAspectRatio: { x: 1, y: 1 } };
  const unlocked = { get constrainProportions() { assert.fail("deprecated getter"); }, targetAspectRatio: null };
  assert.equal(snapshotNode(locked).constrainProportions, true);
  assert.equal(snapshotNode(unlocked).constrainProportions, false);
  assert.equal(snapshotNode({ constrainProportions: true }).constrainProportions, true);
  assert.equal(snapshotNode({ get targetAspectRatio() { throw Error(); }, constrainProportions: true }).constrainProportions, true);
  assert.throws(() => snapshotNode({ get constrainProportions() { throw Error("bridge"); } }).constrainProportions, /bridge/);
});

test("scan ticks are validated and old or duplicated callbacks cannot advance the next slice", async () => {
  const sent = [];
  const clock = createScanClock((m) => sent.push(parseUiMessage(parseHostMessage(m))));
  const a = clock.yieldToHost();
  const b = clock.yieldToHost();
  let resumed = false;
  b.then(() => { resumed = true; });
  clock.resume(sent[0].tick);
  await a;
  clock.resume(sent[0].tick);
  await Promise.resolve();
  assert.equal(resumed, false);
  clock.resume(sent[1].tick);
  await b;
  assert.equal(resumed, true);
  for (const tick of [0, -1, NaN, "4", 1.5, Infinity]) {
    for (const parse of [parseUiMessage, parseHostMessage]) {
      assert.throws(() => parse({ type: "scan-tick", tick }), /scan-tick/);
    }
  }
});

test("unresponsive or closed UI still yields on the ordinary timer", { timeout: 1000 }, async () => {
  for (const send of [() => {}, () => { throw Error("closed"); }]) {
    await createScanClock(send).yieldToHost();
  }
});

function example() {
  let label = "Initial";
  let reads = 0;
  const child = {
    id: "I1:2;1:3", type: "RECTANGLE", visible: false,
    get name() { reads++; return label; },
    fills: [{ type: "IMAGE", imageHash: "one" }], width: 24, height: 12,
  };
  Object.defineProperty(child, "playbackSettings", { get() { return { autoplay: true }; } });
  const master = { type: "COMPONENT", name: "Primary", id: "2:1", children: [] };
  const instance = {
    type: "INSTANCE", name: "View", id: "1:2", children: [child],
    getMainComponentAsync: async () => master, overrides: [],
    findAll: (pred) => [child].filter(pred),
  };
  const page = { type: "PAGE", id: "0:1", name: "Page", selection: [], children: [instance] };
  const api = {
    currentPage: page, mixed: Symbol("mixed"), root: { name: "test", children: [page] },
    getImageByHash: () => ({ getBytesAsync: async () => Uint8Array.of(137, 80, 78, 71) }),
    base64Encode: (a) => Buffer.from(a).toString("base64"),
  };
  return { api, reads: () => reads, edit: () => { label = "Changed"; } };
}
const normalized = (doc) => {
  const { capturedAt, timing, ...origin } = doc._origin;
  return JSON.stringify({ ...doc, _origin: origin });
};

test("expanded instance reuses a hidden descendant, preserves diagnostics and images, and expires between runs", async () => {
  const a = example(), b = example();
  const slow = await exportDocument(a.api);
  const fast = await exportDocument(b.api, { snapshotNode });
  assert.equal(normalized(fast), normalized(slow));
  assert.equal(fast.unsupported.filter((d) => d.member === "playbackSettings").length, 2);
  assert.equal(fast.images.one, "images/one.png");
  assert.equal(b.reads(), 1);
  assert.ok(a.reads() > b.reads());
  b.edit();
  const next = await exportDocument(b.api, { snapshotNode });
  assert.equal(b.reads(), 2);
  assert.match(normalized(next), /Changed/);
});

test("export observes cancellation immediately on return from a custom yield", async () => {
  const now = Date.now;
  let time = now(), stopped = false;
  try {
    Date.now = () => (time += 13);
    await assert.rejects(exportDocument(example().api, {
      snapshotNode, yieldToHost: async () => { stopped = true; }, isCancelled: () => stopped,
    }), (err) => err.cancelled === true);
  } finally {
    Date.now = now;
  }
});

async function runPreview(prefetchPreviews, fail = false, documentScope = false) {
  const { api } = example();
  const root = api.currentPage.children[0], master = await root.getMainComponentAsync();
  api.currentPage.selection = [root];
  const starts = [], files = [];
  const render = (name) => async () => {
    starts.push(name);
    if (fail && name === "master") throw Error("missing preview");
    return Uint8Array.of(name.length);
  };
  Object.assign(master, { width: 80, height: 40, exportAsync: render("master") });
  Object.assign(root, { width: 80, height: 40, exportAsync: render("root") });
  Object.assign(root.children[0], { type: "ELLIPSE", exportAsync: render("cutout") });
  const value = await exportDocument(api, {
    snapshotNode, prefetchPreviews, payload: { scope: documentScope ? "document" : "selection" },
    onImage: (file, b64) => files.push([file, b64]),
  });
  return { starts, files, value };
}

test("preview work overlaps cutouts, emitting exactly the original paths, bytes, order and diagnostics", async () => {
  for (const fail of [false, true]) {
    const baseline = await runPreview(false, fail);
    const trial = await runPreview(true, fail);
    assert.deepEqual(baseline.starts, ["cutout", "master", "root"]);
    assert.deepEqual(trial.starts, ["master", "cutout", "root"]);
    assert.equal(normalized(trial.value), normalized(baseline.value));
    assert.deepEqual(trial.files, baseline.files);
    const warnings = trial.value.unsupported.filter(e => e.member === "preview");
    assert.equal(warnings.length, fail ? 1 : 0);
  }
});

test("document exports do not request any new preview or modify their output", async () => {
  const baseline = await runPreview(false, false, true);
  const trial = await runPreview(true, false, true);
  assert.deepEqual(trial.starts, ["cutout"]);
  assert.equal(normalized(trial.value), normalized(baseline.value));
  assert.deepEqual(trial.files, baseline.files);
});

test("same-size SLOT replacement below a nested instance keeps live content and identity", async () => {
  const { api } = example();
  const outer = api.currentPage.children[0];
  const master = await outer.getMainComponentAsync();
  const slot = (id, name) => ({ id, name: "Body", type: "SLOT", children: [
    { id: id + ";8:1", type: "RECTANGLE", name, width: 20, height: 20 },
  ] });
  const innerMaster = { type: "COMPONENT", id: "5:1", name: "Nested", children: [slot("5:2", "Default")] };
  const nested = (id, child) => ({
    id, type: "INSTANCE", name: "Nested", overrides: [], children: [child],
    getMainComponentAsync: async () => innerMaster,
    findAll: (pred) => [child, ...child.children].filter(pred),
  });
  const live = nested("I1:2;2:3", slot("I1:2;2:3;5:2", "Replacement"));
  master.children = [nested("2:3", slot("I2:3;5:2", "Default"))];
  outer.children = [live];
  outer.findAll = (pred) => [live, ...live.findAll(() => true)].filter(pred);
  const doc = await exportDocument(api, { snapshotNode, disableRaster: true });
  const output = doc.document.children[0].children[0].children[0];
  assert.equal(output.componentId, innerMaster.id);
  assert.equal(output.children[0].children[0].name, "Replacement");
});
