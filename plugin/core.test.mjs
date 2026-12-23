import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { extractFigZipEntry } from "figma-format/fig";
import * as zipMod from "./src/zip.js";
import * as panelMod from "./src/panel.js";
import * as motionMod from "./src/motion.js";
import * as protocolMod from "./src/protocol.js";
import { exportDocument } from "./src/export-doc.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const srcUrl = (rel) => pathToFileURL(join(here, "src", rel)).href;

function makeRng(seed = 0x51a7b3c9) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

async function oracleZipAsync(m, iterations = 100) {
  const rng = makeRng(0x11223344);
  assert.throws(() => m.zipStore([{ name: "dup.txt", data: new Uint8Array(1) }, { name: "dup.txt", data: new Uint8Array(2) }]));
  assert.throws(() => m.zipStore([{ name: "", data: new Uint8Array(1) }]));
  for (let run = 0; run < iterations; run += 1) {
    const count = 1 + Math.floor(rng() * 5);
    const files = [];
    for (let i = 0; i < count; i += 1) {
      const len = Math.floor(rng() * 128);
      const data = new Uint8Array(len);
      for (let j = 0; j < len; j += 1) data[j] = Math.floor(rng() * 256);
      files.push({ name: `dir_${i}/f_${run}_${i}.bin`, data });
    }
    const blob = m.zipStore(files);
    const bytes = new Uint8Array(await blob.arrayBuffer());
    // Verify local file header signature & CRC match standard IEEE 802.3 CRC-32 via extractFigZipEntry or explicit CRC check
    const view = new DataView(bytes.buffer);
    let off = 0;
    for (const f of files) {
      assert.equal(view.getUint32(off, true), 0x04034b50);
      const storedCrc = view.getUint32(off + 14, true);
      const nameLen = view.getUint16(off + 26, true);
      const got = extractFigZipEntry(bytes, f.name);
      assert.deepEqual(got, f.data);
      // Verify stored CRC matches IEEE 802.3 CRC-32 even if extractFigZipEntry ignores stored CRC on store mode
      if (f.data.length > 0) {
        let crc = 0xffffffff;
        for (let i = 0; i < f.data.length; i += 1) {
          crc ^= f.data[i];
          for (let k = 0; k < 8; k += 1) crc = (crc & 1) ? (0xedb88320 ^ (crc >>> 1)) : (crc >>> 1);
        }
        assert.equal(storedCrc, (crc ^ 0xffffffff) >>> 0);
      }
      off += 30 + nameLen + f.data.length;
    }
  }
}

function oraclePanel(m, sequences = 500) {
  const rng = makeRng(0x22334455);
  const validStates = new Set(["idle", "running", "saved", "failed"]);
  const forbiddenVerbs = ["Scanning", "Loading images", "Rendering", "Previewing", "Packing"];
  const phases = ["scan", "images", "rasters", "previews", "pack"];

  // Direct guard invariants
  assert.equal(m.reduce(m.initial, { type: "done", bytes: 100 }).k, "idle");
  assert.equal(m.reduce({ k: "failed", error: "x" }, { type: "cancel" }).k, "failed");
  assert.equal(m.reduce({ k: "failed", error: "x" }, { type: "settle" }).k, "failed");
  assert.equal(m.chrome({ k: "saved", bytes: 2048 }, 1).verb, "Saved");
  assert.equal(m.chrome({ k: "saved", bytes: 2048 }, 1).label, "Saved 2 KB");
  assert.equal(m.computeBodyHeight({ k: "idle", queueCount: 10 }), m.LIST_MAX_HEIGHT + m.WELL_PAD * 2 + m.GAP);
  assert.ok(m.computePanelHeight({ k: "idle", queueCount: 100, hasError: true }) <= m.MAX_H);
  assert.ok(m.workRatio("images", 10, 100, 0.5) >= 0.5);

  for (let s = 0; s < sequences; s += 1) {
    let st = m.initial;
    let prevHw = 0;
    for (let step = 0; step < 25; step += 1) {
      const r = rng();
      let ev;
      if (r < 0.15) ev = { type: "start" };
      else if (r < 0.55) {
        const phase = phases[Math.floor(rng() * phases.length)];
        const wt = 1 + Math.floor(rng() * 100);
        const wd = Math.floor(rng() * (wt + 10));
        ev = { type: "progress", phase, done: wd, total: wt, weightDone: wd, weightTotal: wt };
      } else if (r < 0.72) ev = { type: "done", bytes: Math.floor(rng() * 50000) };
      else if (r < 0.82) ev = { type: "cancel" };
      else if (r < 0.90) ev = { type: "fail", error: "err" };
      else if (r < 0.95) ev = { type: "dismissError" };
      else ev = { type: "settle" };

      const next = m.reduce(st, ev);
      assert.ok(validStates.has(next.k));
      if (next.k === "running") {
        if (st.k === "running") assert.ok((next.highWater ?? 0) >= prevHw);
        prevHw = next.highWater ?? 0;
      } else {
        prevHw = 0;
      }
      st = next;

      const qc = Math.floor(rng() * 12);
      const ch = m.chrome(st, qc);
      assert.equal(forbiddenVerbs.includes(ch.verb), false);
      const h = m.computePanelHeight({ k: st.k, queueCount: qc, hasError: st.k === "failed" });
      assert.ok(h >= m.HEIGHT && h <= m.MAX_H);
    }
  }
}

function oracleMotion(m, pairs = 200) {
  const rng = makeRng(0x33445566);
  const states = ["idle", "running", "saved", "failed"];
  const us = [0, 0.05, 0.1, 0.25, 0.5, 0.75, 0.9, 0.95, 0.99, 1.0];

  assert.equal(m.poseOf({ k: "running", queueCount: 10 }).scrollable, false);
  assert.equal(m.poseOf({ k: "saved", queueCount: 10 }).scrollable, false);
  assert.equal(m.easeOutExpo(1), 1);

  const errPose = m.poseOf({ k: "failed", queueCount: 2, hasError: true });
  const errTr = m.createTransition(errPose, errPose, m.MOTION_MS);
  const errFrame = m.sampleTransition(errTr, 0);
  assert.equal(errFrame.bodyH + errFrame.errH + m.HEIGHT, errFrame.hostH);

  const savedPose = m.poseOf({ k: "saved", queueCount: 2 });
  const idlePose = m.poseOf({ k: "idle", queueCount: 0 });
  const collapseMid = m.sampleTransition(m.createTransition(savedPose, idlePose, m.MOTION_MS), m.MOTION_MS * 0.5);
  assert.equal(collapseMid.stageKeepAlive, true);

  for (let i = 0; i < pairs; i += 1) {
    const k1 = states[Math.floor(rng() * states.length)];
    const k2 = states[Math.floor(rng() * states.length)];
    const q1 = Math.floor(rng() * 12);
    const q2 = Math.floor(rng() * 12);
    const p1 = m.poseOf({ k: k1, queueCount: q1, hasFreshSel: rng() > 0.5, hasError: k1 === "failed" });
    const p2 = m.poseOf({ k: k2, queueCount: q2, hasFreshSel: rng() > 0.5, hasError: k2 === "failed" });
    const tr = m.createTransition(p1, p2, m.MOTION_MS);
    let prevH = p1.hostH;
    const increasing = p2.hostH >= p1.hostH;
    for (const u of us) {
      const f = m.sampleTransition(tr, u * m.MOTION_MS);
      assert.equal(f.bodyH + f.errH + m.HEIGHT, f.hostH);
      assert.ok(f.hostH >= m.HEIGHT && f.hostH <= m.MAX_H);
      if (increasing) assert.ok(f.hostH >= prevH);
      else assert.ok(f.hostH <= prevH);
      prevH = f.hostH;
      if (p2.queueCount <= 5 || p2.k === "running" || p2.k === "saved" || u < 1) {
        assert.equal(f.scrollable, false);
      }
      if (p1.stageAlive && !p2.stageAlive) {
        assert.equal(f.stageKeepAlive, u < 1);
      }
    }
  }
}

function oracleProtocol(m) {
  const validDoc = {
    name: "Doc (plugin export)",
    document: { id: "0:0", type: "DOCUMENT", name: "Doc", children: [] },
    images: {},
    _origin: { kind: "plugin", fileKey: "fk", fileKeySource: "plugin", capturedAt: "2026-01-01T00:00:00Z", editorType: "figma", rootName: "Doc", scope: "document", selection: [], masters: [], previews: {} },
  };
  assert.deepEqual(m.assertDesignDocContract(validDoc), validDoc);

  const uiValid = [
    { type: "cancel", runId: 1 },
    { type: "focus-node", id: "1:2" },
    { type: "resolve-nodes", nodeIds: ["1:2"] },
    { type: "resize", height: 100 },
    { type: "notify", text: "ok" },
    { type: "export", runId: 2, nodeIds: ["1:2"], fileKey: null, scope: "document" },
  ];
  for (const msg of uiValid) {
    assert.deepEqual(m.parseUiMessage(msg), msg);
  }
  assert.equal(m.parseUiMessage(null), null);

  const hostValid = [
    { type: "selection", nodes: [{ id: "1:2", name: "Card", page: "Main" }] },
    { type: "resolved-nodes", nodes: [{ id: "1:2", name: "Card" }] },
    { type: "progress", runId: 1, phase: "images", done: 1, total: 2, weightDone: 0.2, weightTotal: 1.2 },
    { type: "snapshot", runId: 1, b64: "AQI=", width: 100, height: 80, index: 0, total: 1 },
    { type: "image", runId: 1, path: "images/a.png", b64: "AQI=" },
    { type: "doc", runId: 1, ok: true, value: validDoc },
    { type: "doc", runId: 1, ok: false, error: "boom" },
    { type: "cancelled", runId: 1 },
  ];
  for (const msg of hostValid) {
    assert.deepEqual(m.parseHostMessage(msg), msg);
  }
  assert.equal(m.parseHostMessage(undefined), null);

  assert.throws(() => m.parseUiMessage({ type: "bogus" }), TypeError);
  assert.throws(() => m.parseUiMessage({ type: "focus-node", id: "" }), TypeError);
  assert.throws(() => m.parseUiMessage({ type: "resize", height: NaN }), TypeError);
  assert.throws(() => m.parseUiMessage({ type: "export", scope: "all" }), TypeError);
  assert.throws(() => m.parseHostMessage({ type: "bogus" }), TypeError);
  assert.throws(() => m.parseHostMessage({ type: "doc", ok: true, value: { bad: true } }), TypeError);
  assert.throws(() => m.assertDesignDocContract({ ...validDoc, _origin: { kind: "rest", selection: [] } }), TypeError);
}

test("Iron Core property tests pass for zip.js, panel.js, motion.js, and protocol.js", async () => {
  await oracleZipAsync(zipMod, 100);
  oraclePanel(panelMod, 500);
  oracleMotion(motionMod, 200);
  oracleProtocol(protocolMod);
});

test("exportDocument explicit options & non-silent unsupported diagnostics", async () => {
  const ident = [[1, 0, 0], [0, 1, 0]];
  const wire = (n) => {
    n.findAll = (pred) => (n.children ?? []).flatMap((c) => (pred(c) ? [c, ...c.findAll(pred)] : c.findAll(pred)));
    for (const c of n.children ?? []) { c.parent = n; wire(c); }
    return n;
  };
  const master = wire({
    id: "10:0", type: "COMPONENT", name: "Btn", width: 80, height: 32,
    relativeTransform: ident, absoluteTransform: ident, fills: [], strokes: [],
    children: [],
  });
  const brokenNestedInst = wire({
    id: "I20:1;10:1", type: "INSTANCE", name: "BrokenNested", width: 16, height: 16,
    relativeTransform: ident, absoluteTransform: ident,
    async getMainComponentAsync() { throw new Error("nested master missing"); },
    children: [],
  });
  const inst = wire({
    id: "20:1", type: "INSTANCE", name: "BtnInst", width: 80, height: 32,
    relativeTransform: ident, absoluteTransform: ident,
    async getMainComponentAsync() { return master; },
    async exportAsync() { throw new Error("snapshot export blocked"); },
    children: [brokenNestedInst],
  });
  const conn = wire({
    id: "30:1", type: "CONNECTOR", name: "Conn", width: 40, height: 10,
    relativeTransform: ident, absoluteTransform: ident,
    getSharedPluginDataKeys() { throw new Error("shared plugin data denied"); },
    getSharedPluginData() { return ""; },
    children: [],
  });
  const page = wire({ id: "0:1", type: "PAGE", name: "Main", children: [inst, conn], selection: [inst, conn] });
  const figma = {
    fileKey: "fk-core",
    editorType: "figma",
    mixed: Symbol("mixed"),
    __sceneGraph: { get() { throw new Error("sceneGraph unavailable"); } },
    root: { name: "CoreDoc", children: [page] },
    currentPage: page,
    async loadAllPagesAsync() {},
    getNodeByIdAsync: async () => null,
    getImageByHash: () => null,
    base64Encode: (b) => Buffer.from(b).toString("base64"),
  };

  const events = [];
  const doc = await exportDocument(figma, {
    payload: { scope: "document", pluginNamespaces: ["testns"] },
    onProgress: (meta) => events.push(meta.phase),
    onSnapshot: () => { throw new Error("should not emit failed snapshot"); },
    isCancelled: () => false,
  });

  protocolMod.assertDesignDocContract(doc);
  assert.ok(events.includes("scan"));
  assert.ok(doc.unsupported.some((u) => u.id === "20:1" && u.member === "snapshot" && u.reason.includes("snapshot export blocked")));
  assert.ok(doc.unsupported.some((u) => u.id === "I20:1;10:1" && u.member === "mainComponent" && u.reason.includes("nested master missing")));
  assert.ok(doc.unsupported.some((u) => u.id === "30:1" && u.member === "sharedPluginData.testns" && u.reason.includes("shared plugin data denied")));
  assert.ok(doc.unsupported.some((u) => u.id === "30:1" && u.member === "connectorControlPoints" && u.reason.includes("sceneGraph unavailable")));
});

test("Iron Core mutation testing achieves 100% mutant kill rate across zip.js, panel.js, motion.js, and protocol.js", async () => {
  const rewriteImports = (src) =>
    src
      .replaceAll('"./protocol.js"', JSON.stringify(srcUrl("protocol.js")))
      .replaceAll("'./protocol.js'", JSON.stringify(srcUrl("protocol.js")))
      .replaceAll('"./panel.js"', JSON.stringify(srcUrl("panel.js")))
      .replaceAll("'./panel.js'", JSON.stringify(srcUrl("panel.js")));

  const importMutant = async (rel, find, repl) => {
    const raw = readFileSync(join(here, "src", rel), "utf8").replace(/\r\n/g, "\n");
    assert.ok(raw.includes(find), `mutant target not found in ${rel}: ${find}`);
    const mutated = rewriteImports(raw.replace(find, repl));
    const url = `data:text/javascript;base64,${Buffer.from(mutated, "utf8").toString("base64")}`;
    return await import(url);
  };

  const mutants = [
    ["zip.js", "0xedb88320", "0x04c11db7", (m) => oracleZipAsync(m, 10)],
    ["zip.js", "if (seenNames.has(f.name))", "if (false)", (m) => oracleZipAsync(m, 5)],
    ["zip.js", 'typeof f.name !== "string" || !f.name', 'typeof f.name !== "string"', (m) => oracleZipAsync(m, 5)],

    ["panel.js", "return Math.max(hw, Math.min(1, wd / wt));", "return Math.min(hw, Math.min(1, wd / wt));", (m) => oraclePanel(m, 30)],
    ["panel.js", 'case "cancel":\n      return panel.k === "running" ? initial : panel;', 'case "cancel":\n      return initial;', (m) => oraclePanel(m, 30)],
    ["panel.js", 'case "done":\n      return panel.k === "running"', 'case "done":\n      return true', (m) => oraclePanel(m, 30)],
    ["panel.js", "const listH = qc > MAX_VISIBLE_ROWS ? LIST_MAX_HEIGHT : qc * ROW_HEIGHT;", "const listH = qc * ROW_HEIGHT;", (m) => oraclePanel(m, 30)],
    ["panel.js", 'case "settle":\n      return panel.k === "saved" ? initial : panel;', 'case "settle":\n      return initial;', (m) => oraclePanel(m, 30)],

    ["motion.js", "const bodyH = Math.max(0, hostH - HEIGHT - errH);", "const bodyH = Math.max(0, hostH - HEIGHT);", (m) => oracleMotion(m, 20)],
    ["motion.js", "scrollable: queueOpen && qc > MAX_VISIBLE_ROWS,", "scrollable: qc > MAX_VISIBLE_ROWS,", (m) => oracleMotion(m, 20)],
    ["motion.js", "stageKeepAlive: Boolean(to.stageAlive || (from.stageAlive && rawT < 1)),", "stageKeepAlive: Boolean(to.stageAlive),", (m) => oracleMotion(m, 20)],
    ["motion.js", "return x >= 1 ? 1 : 1 - Math.pow(2, -EXPO_DECAY * x);", "return 1 - Math.pow(2, -EXPO_DECAY * x);", (m) => oracleMotion(m, 20)],

    ["protocol.js", "throw new TypeError(`UiToHostMessage: unknown type ${JSON.stringify(raw.type)}`);", "return raw;", (m) => oracleProtocol(m)],
    ["protocol.js", "assertDesignDocContract(raw.value);", "// skip design contract check", (m) => oracleProtocol(m)],
    ["protocol.js", 'doc._origin.kind !== "plugin"', "false", (m) => oracleProtocol(m)],
    ["protocol.js", 'typeof raw.id !== "string" || raw.id.length === 0', 'typeof raw.id !== "string"', (m) => oracleProtocol(m)],
  ];

  let killed = 0;
  for (let i = 0; i < mutants.length; i += 1) {
    const [rel, find, repl, runOracle] = mutants[i];
    const mod = await importMutant(rel, find, repl);
    let survived = false;
    try {
      await runOracle(mod);
      survived = true;
    } catch {
      killed += 1;
    }
    assert.equal(survived, false, `mutant #${i + 1} (${rel}: ${find} -> ${repl}) survived!`);
  }
  assert.equal(killed, mutants.length);
});

test("whole-document export loads section children before enumerating pages", async () => {
  const root = { name: "Tournament", children: [] };
  const page = { id: "0:1", name: "Design", type: "PAGE", children: [], async loadAsync() {} };
  const frame = { id: "3:4", type: "FRAME", name: "Entry", width: 120, height: 80, children: [] };
  const section = { id: "1:2", type: "SECTION", name: "Delivery", children: [] };
  page.children = [section];
  root.children = [page];
  const figma = {
    root, currentPage: page, mixed: Symbol("mixed"), editorType: "figma",
    async loadAllPagesAsync() { section.children = [frame]; },
  };
  const doc = await exportDocument(figma, { payload: { scope: "document" }, disableRaster: true });
  assert.equal(doc.document.children[0].children[0].children?.[0]?.id, frame.id);
});
