import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "..");
const cliPath = join(here, "cli.mjs");
function runDepsOrder(t, graph) {
  const dir = mkdtempSync(join(tmpdir(), "figma-adapter-deps-order-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const inputPath = join(dir, "graph.json");
  writeFileSync(inputPath, `${JSON.stringify(graph, null, 2)}
`, "utf8");
  const stdout = execFileSync(process.execPath, [cliPath, "deps-order", inputPath], {
    cwd: repoRoot,
    encoding: "utf8"
  });
  return JSON.parse(stdout).orderedNodes;
}
test("deps-order CLI builds root variant owners before dependencies that instantiate them", (t) => {
  const rootIconSet = {
    id: "140:418",
    type: "COMPONENT_SET",
    name: "Icon/Close",
    children: [
      { id: "140:400", type: "COMPONENT", name: "Shape=Close" }
    ]
  };
  const depPopup = {
    id: "391:700",
    type: "COMPONENT_SET",
    name: "Header/Actions",
    children: [
      {
        id: "391:701",
        type: "COMPONENT",
        name: "State=Default",
        children: [
          { id: "391:776", type: "INSTANCE", componentId: "140:400" }
        ]
      }
    ]
  };
  const targetRoot = {
    id: "500:1",
    type: "COMPONENT",
    name: "Dialog/Header",
    children: [
      { id: "500:2", type: "INSTANCE", componentId: "391:701" }
    ]
  };
  const ordered = runDepsOrder(t, {
    selectedRoots: [targetRoot],
    allRoots: [targetRoot, rootIconSet],
    dependencies: [depPopup]
  });
  assert.deepEqual(ordered.map((n) => n.id), ["140:418", "391:700", "500:1"]);
  assert.deepEqual(ordered.map((n) => n.isRoot), [true, false, true]);
});
test("deps-order CLI handles multi-hop chains and symbol override references", (t) => {
  const leafDep = { id: "d:leaf", type: "COMPONENT", children: [] };
  const midRoot = {
    id: "r:mid",
    type: "COMPONENT_SET",
    children: [
      {
        id: "r:mid-v1",
        type: "COMPONENT",
        children: [{ id: "i:1", type: "INSTANCE", componentId: "d:leaf" }]
      }
    ]
  };
  const midDep = {
    id: "d:mid",
    type: "COMPONENT",
    children: [
      {
        id: "i:2",
        type: "INSTANCE",
        componentId: "r:mid-v1",
        symbolData: {
          symbolOverrides: [
            { overriddenSymbolID: { sessionID: 9, localID: 1 } }
          ]
        }
      }
    ]
  };
  const swapRoot = { id: "9:1", type: "COMPONENT", children: [] };
  const topRoot = {
    id: "r:top",
    type: "COMPONENT",
    children: [{ id: "i:3", type: "INSTANCE", componentId: "d:mid" }]
  };
  const ordered = runDepsOrder(t, {
    selectedRoots: [topRoot],
    allRoots: [topRoot, midRoot, swapRoot],
    dependencies: [midDep, leafDep]
  });
  const pos = (id) => ordered.findIndex((x) => x.id === id);
  assert.ok(pos("d:leaf") < pos("r:mid"));
  assert.ok(pos("r:mid") < pos("d:mid"));
  assert.ok(pos("9:1") < pos("d:mid"));
  assert.ok(pos("d:mid") < pos("r:top"));
  assert.equal(ordered.length, 5);
});
test("deps-order CLI is cycle-safe and rejects malformed graph JSON with nonzero exit", (t) => {
  const rootA = {
    id: "r:a",
    type: "COMPONENT",
    children: [{ id: "i:b", type: "INSTANCE", componentId: "d:b" }]
  };
  const depB = {
    id: "d:b",
    type: "COMPONENT",
    children: [{ id: "i:a", type: "INSTANCE", componentId: "r:a" }]
  };
  const ordered = runDepsOrder(t, {
    selectedRoots: [rootA],
    allRoots: [rootA],
    dependencies: [depB]
  });
  assert.equal(ordered.length, 2);
  assert.equal(ordered[ordered.length - 1].id, "r:a");
  const dir = mkdtempSync(join(tmpdir(), "figma-adapter-deps-error-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const badPath = join(dir, "bad.json");
  writeFileSync(badPath, "{bad json", "utf8");
  assert.throws(() => execFileSync(process.execPath, [cliPath, "deps-order", badPath], {
    cwd: repoRoot,
    encoding: "utf8",
    stdio: "pipe"
  }));
});
