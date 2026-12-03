import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "..");
const cliPath = join(here, "cli.mjs");
const syntheticDesignPath = join(here, "fixtures", "synthetic.design.json");
const pureCuiPath = join(here, "fixtures", "pure.cui.json");
function makeTempDir(t, prefix) {
  const dir = mkdtempSync(join(tmpdir(), prefix));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  return dir;
}
function runCli(args, options = {}) {
  return execFileSync(process.execPath, [cliPath, ...args], {
    cwd: repoRoot,
    encoding: "utf8",
    ...options
  });
}
function readJson(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}
function writeJson(path, value) {
  writeFileSync(path, `${JSON.stringify(value, null, 2)}
`, "utf8");
}
function collectKinds(node, out = new Set()) {
  if (!node || typeof node !== "object") return out;
  if (typeof node.kind === "string") out.add(node.kind);
  for (const child of node.children ?? []) collectKinds(child, out);
  return out;
}
function writeSyntheticBundle(bundleDir) {
  const fileKey = "lib-a";
  const fileDir = join(bundleDir, fileKey);
  mkdirSync(join(fileDir, "images"), { recursive: true });
  writeFileSync(join(fileDir, "images", "img-hash-1.png"), Buffer.from([137, 80, 78, 71]));
  writeFileSync(join(fileDir, "design.json"), readFileSync(syntheticDesignPath, "utf8"), "utf8");
  writeJson(join(bundleDir, "manifest.json"), {
    schema: "component-restore-bundle/1",
    sources: [
      {
        fileKey,
        scope: "common",
        name: "Lib A",
        designPath: `${fileKey}/design.json`,
        components: [
          {
            key: "k1",
            fileKey,
            nodeId: "10:1",
            name: "Action/Button",
            scope: "common",
            variants: []
          }
        ]
      }
    ]
  });
  return fileKey;
}
test("restore CLI lifts and lowers design JSON deterministically across the closed CUI basis", (t) => {
  const dir = makeTempDir(t, "figma-adapter-cui-roundtrip-");
  const cuiA = join(dir, "a.cui.json");
  const cuiB = join(dir, "b.cui.json");
  const lowered = join(dir, "lowered.design.json");
  runCli(["lift", syntheticDesignPath, cuiA]);
  runCli(["lift", syntheticDesignPath, cuiB]);
  assert.equal(readFileSync(cuiA, "utf8"), readFileSync(cuiB, "utf8"));
  const validation = JSON.parse(runCli(["validate-cui", cuiA]));
  assert.equal(validation.ok, true);
  runCli(["lower", cuiA, lowered]);
  assert.deepEqual(readJson(lowered), readJson(syntheticDesignPath));
  const cui = readJson(cuiA);
  const seenKinds = new Set();
  for (const page of cui.pages) {
    for (const root of page.children ?? []) collectKinds(root, seenKinds);
  }
  for (const kind of ["Box", "Stack", "Grid", "Text", "Vector", "Image", "Mask", "Scroll", "Component", "Instance", "Slot", "StateAxis"]) {
    assert.ok(seenKinds.has(kind), `missing ${kind}`);
  }
  const buttonSet = cui.pages[0].children[0];
  assert.equal(buttonSet.kind, "StateAxis");
  assert.deepEqual(buttonSet.stateAxes.axes, [
    { name: "State", values: ["Idle"] },
    { name: "Size", values: ["Medium"] }
  ]);
});
test("restore CLI lowers authored CUI mutations into design JSON", (t) => {
  const dir = makeTempDir(t, "figma-adapter-cui-authoring-");
  const mutatedCuiPath = join(dir, "mutated.cui.json");
  const loweredPath = join(dir, "authored.design.json");
  const cui = readJson(pureCuiPath);
  const label = cui.pages[0].children[0].children[1];
  label.name = "UpdatedLabel";
  label.richText.characters = "Submit";
  label.layout.x = 52;
  label.layout.width = 120;
  label.paints = {
    fills: [{ type: "SOLID", visible: true, opacity: 1, blendMode: "NORMAL", color: { r: 0.1, g: 0.2, b: 0.3, a: 1 } }],
    strokes: []
  };
  writeJson(mutatedCuiPath, cui);
  runCli(["lower", mutatedCuiPath, loweredPath]);
  const lowered = readJson(loweredPath);
  const stackNode = lowered.document.children[0].children[0];
  assert.equal(stackNode.type, "FRAME");
  assert.equal(stackNode.stackMode, "VERTICAL");
  assert.equal(stackNode.stackPrimarySizing, "RESIZE_TO_FIT_WITH_IMPLICIT_SIZE");
  assert.deepEqual(stackNode.nineSlice, { left: 8, right: 8, top: 8, bottom: 8 });
  assert.equal(stackNode.children[0].type, "ROUNDED_RECTANGLE");
  assert.equal(stackNode.children[0].fillPaints[0].image.hash, "hero-img");
  const loweredLabel = stackNode.children[1];
  assert.equal(loweredLabel.type, "TEXT");
  assert.equal(loweredLabel.name, "UpdatedLabel");
  assert.equal(loweredLabel.textData.characters, "Submit");
  assert.equal(loweredLabel.transform.m02, 52);
  assert.equal(loweredLabel.size.x, 120);
  assert.deepEqual(loweredLabel.fillPaints[0].color, { r: 0.1, g: 0.2, b: 0.3, a: 1 });
});
test("restore CLI loads bundle files and writes a deterministic restore plan", (t) => {
  const dir = makeTempDir(t, "figma-adapter-restore-bundle-");
  const bundleDir = join(dir, "bundle");
  mkdirSync(bundleDir, { recursive: true });
  const fileKey = writeSyntheticBundle(bundleDir);
  const bundleOut = join(dir, "loaded-bundle.json");
  const planOut = join(dir, "restore-plan.json");
  runCli(["load-bundle", bundleDir, bundleOut]);
  const loaded = readJson(bundleOut);
  assert.equal(loaded.schema, "component-restore-bundle/1");
  assert.equal(loaded.sources.length, 1);
  const source = loaded.sources[0];
  assert.equal(source.fileKey, fileKey);
  assert.equal(source.dependencies.length, 1);
  assert.equal(source.roots.length, 2);
  assert.equal(source.rootByNodeId["10:1"].name, "Action/Button");
  assert.equal(source.rootByNodeId["10:50"].name, "LayoutShowcase");
  assert.equal(source.imagesB64["img-hash-1"], Buffer.from([137, 80, 78, 71]).toString("base64"));
  assert.equal(source.indexMetaByNodeId["10:1"].key, "k1");
  const stdoutA = runCli(["create-plan", bundleDir, "copy-target-key", planOut, "--page", "Imported", "--columns", "3"]);
  const firstPlan = readFileSync(planOut, "utf8");
  const stdoutB = runCli(["create-plan", bundleDir, "copy-target-key", planOut, "--page", "Imported", "--columns", "3"]);
  assert.equal(stdoutA, stdoutB);
  assert.equal(firstPlan, readFileSync(planOut, "utf8"));
  const plan = readJson(planOut);
  assert.equal(plan.schema, "component-design-restore-plan/1");
  assert.equal(plan.targetFileKey, "copy-target-key");
  assert.equal(plan.pageName, "Imported");
  assert.equal(plan.columns, 3);
  assert.deepEqual(plan.summary, { sources: 1, roots: 2, dependencies: 1, images: 1 });
  assert.equal(plan.sources[0].indexMetaByNodeId["10:1"].key, "k1");
});
test("restore CLI reports invalid CUI, missing bundle images, and protected targets through nonzero exits", (t) => {
  const dir = makeTempDir(t, "figma-adapter-restore-errors-");
  const badCuiPath = join(dir, "bad.cui.json");
  writeJson(badCuiPath, {
    schema: "cui/1",
    name: "Bad",
    pages: [{ id: "0:1", name: "P", children: [{ id: "1:1", kind: "UnknownWidget", name: "W" }] }]
  });
  assert.throws(() => runCli(["validate-cui", badCuiPath], { stdio: "pipe" }));
  const bundleDir = join(dir, "bundle");
  mkdirSync(bundleDir, { recursive: true });
  const fileKey = writeSyntheticBundle(bundleDir);
  const imagePath = join(bundleDir, fileKey, "images", "img-hash-1.png");
  const imageBytes = readFileSync(imagePath);
  rmSync(imagePath);
  assert.throws(() => runCli(["load-bundle", bundleDir], { stdio: "pipe" }));
  writeFileSync(imagePath, imageBytes);
  assert.throws(() => runCli(["create-plan", bundleDir, fileKey, join(dir, "plan.json")], { stdio: "pipe" }));
});
test("restore browser runtime artifacts are syntax-valid and live host CLIs expose their wire contracts", () => {
  for (const file of ["node-builder.browser.js", "import-design.job.js"]) {
    execFileSync(process.execPath, ["--check", join(here, file)], {
      cwd: repoRoot,
      encoding: "utf8"
    });
  }
  for (const file of ["export-bundle.mjs", "import-design.mjs"]) {
    const help = execFileSync(process.execPath, [join(here, file), "--help"], {
      cwd: repoRoot,
      encoding: "utf8"
    });
    assert.match(help, /Usage:/);
  }
  assert.equal(existsSync(join(here, "node-builder.browser.js")), true);
  assert.equal(existsSync(join(here, "import-design.job.js")), true);
});

test("push rejects a non-function onRestored hook before touching Figma", async () => {
  const { push } = await import("./import-design.mjs");
  await assert.rejects(
    push({ bundleDir: ".", targetUrl: "new", outDir: ".", onRestored: "not-a-function" }),
    /onRestored must be a function/,
  );
});
