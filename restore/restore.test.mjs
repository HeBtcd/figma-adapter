import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildReadOnlyExportJobSource,
  loadRawRestoreBundle,
  mergeTwoDesignDocs,
  pull,
  push,
  resolveSelections,
  resolveTargetFileKey,
  runExportBundleCli,
  runImportDesignCli,
} from "./index.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "..");
const cliPath = join(here, "cli.mjs");
const syntheticDesignPath = join(here, "fixtures", "synthetic.design.json");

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
  writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`, "utf8");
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
        name: "Lib A",
        designPath: `${fileKey}/design.json`,
        components: [
          {
            key: "k1",
            fileKey,
            nodeId: "10:1",
            name: "Action/Button",
            variants: []
          }
        ]
      }
    ]
  });
  return fileKey;
}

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

test("restore CLI reports missing bundle images, protected targets, and path traversal through nonzero exits", (t) => {
  const dir = makeTempDir(t, "figma-adapter-restore-errors-");
  const bundleDir = join(dir, "bundle");
  mkdirSync(bundleDir, { recursive: true });
  const fileKey = writeSyntheticBundle(bundleDir);
  const imagePath = join(bundleDir, fileKey, "images", "img-hash-1.png");
  const imageBytes = readFileSync(imagePath);
  rmSync(imagePath);
  assert.throws(() => runCli(["load-bundle", bundleDir], { stdio: "pipe" }));
  writeFileSync(imagePath, imageBytes);
  assert.throws(() => runCli(["create-plan", bundleDir, fileKey, join(dir, "plan.json")], { stdio: "pipe" }));

  writeJson(join(bundleDir, "manifest.json"), {
    schema: "component-restore-bundle/1",
    sources: [{ fileKey, designPath: "../outside.json", components: [] }],
  });
  const trav = loadRawRestoreBundle(bundleDir);
  assert.equal(trav.ok, false);
  assert.match(trav.errors.join(" "), /escapes base directory/);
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

test("mergeTwoDesignDocs does not mutate baseDoc, preserves rasters, and deduplicates _imageFiles", () => {
  const base = {
    document: {
      id: "0:0", type: "DOCUMENT", children: [
        { id: "0:dependencies", type: "CANVAS", children: [{ id: "1:1", type: "COMPONENT_SET", children: [{ id: "1:2", type: "SYMBOL" }] }] }
      ]
    },
    rasters: { "1:2": "rasters/1-2.png" },
    _imageFiles: [{ path: "images/a.png", b64: "AA==" }],
    _origin: { selection: ["1:2"], masters: ["1:2"], previews: { "1:2": "previews/1-2.png" } },
  };
  const next = {
    document: {
      id: "0:0", type: "DOCUMENT", children: [
        { id: "0:dependencies", type: "CANVAS", children: [{ id: "1:1", type: "COMPONENT_SET", children: [{ id: "1:3", type: "SYMBOL" }] }] }
      ]
    },
    rasters: { "1:3": "rasters/1-3.png" },
    _imageFiles: [{ path: "images/a.png", b64: "BB==" }, { path: "images/b.png", b64: "CC==" }],
    _origin: { selection: ["1:3"], masters: ["1:3"], previews: { "1:3": "previews/1-3.png" } },
  };
  const merged = mergeTwoDesignDocs(base, next);
  assert.equal(base.document.children[0].children[0].children.length, 1);
  assert.deepEqual(merged.rasters, { "1:2": "rasters/1-2.png", "1:3": "rasters/1-3.png" });
  assert.equal(merged._imageFiles.length, 2);
  assert.equal(merged._imageFiles.find((x) => x.path === "images/a.png").b64, "BB==");
});

test("pull and push fail closed when no runner port is supplied and run cleanly with an injected runner port", async (t) => {
  const dir = makeTempDir(t, "figma-adapter-runner-");
  const bundleDir = join(dir, "bundle");
  mkdirSync(bundleDir, { recursive: true });
  const fileKey = writeSyntheticBundle(bundleDir);
  const indexPath = join(dir, "index.json");
  writeJson(indexPath, {
    schema: "component-index/1",
    sources: [{ fileKey, name: "Lib A" }],
    components: [{ key: "k1", fileKey, nodeId: "10:1", name: "Action/Button" }],
  });

  const byFile = resolveSelections(readJson(indexPath), ["10:1"]);
  assert.equal(byFile.get(fileKey).length, 1);
  assert.match(buildReadOnlyExportJobSource(readFileSync(join(repoRoot, "restore", "export-doc.browser.js"), "utf8")), /__rtExportDocument/);
  assert.equal(resolveTargetFileKey("https://www.figma.com/design/AbCdEfGhIj1234/Copy"), "AbCdEfGhIj1234");
  assert.equal(resolveTargetFileKey("new"), "new");

  await assert.rejects(
    pull({ indexPath, select: ["10:1"], outDir: join(dir, "out-fail") }),
    /missing injected runner port/,
  );

  await assert.rejects(
    push({ bundleDir, targetUrl: "new", outDir: join(dir, "push-fail") }),
    /missing injected runner port/,
  );

  const imgPath = join(bundleDir, fileKey, "images", "img-hash-1.png");
  const imgBytes = readFileSync(imgPath);
  rmSync(imgPath);
  await assert.rejects(
    push({ bundleDir, targetUrl: "new", outDir: join(dir, "push-missing-img"), runner: {
      withFigmaLock: async (fn) => fn(), openDoc: async () => ({}), bootApi: async () => ({}), awaitWritable: async () => ({}), evalOrThrow: async () => ({}),
    } }),
    /missing referenced image/,
  );
  writeFileSync(imgPath, imgBytes);

  const allFailRunner = {
    withFigmaLock: async (fn) => fn(),
    openDoc: async () => ({
      pipe: {
        fileKey: () => fileKey,
        targetUrl: () => `https://www.figma.com/design/${fileKey}`,
        close: async () => {},
      },
    }),
    bootApi: async () => ({ ready: { value: true } }),
    evalOrThrow: async () => { throw new Error("node export failed"); },
  };
  let outBuf = "";
  const failExit = await runExportBundleCli(
    ["--index", indexPath, "--select", `${fileKey}:10:1`, "--out", join(dir, "out-all-fail")],
    { runner: allFailRunner, stdout: { write: (s) => { outBuf += s; } }, stderr: { write: () => {} } },
  );
  assert.equal(failExit, 1);
  assert.equal(JSON.parse(outBuf).ok, false);

  const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const fakePreview = {
    nodeId: "99:1", width: 100, height: 50, scale: 1,
    byteLength: pngMagic.length, pngB64: pngMagic.toString("base64"),
  };
  const pushRunner = {
    withFigmaLock: async (fn) => fn(),
    openDoc: async () => ({
      pipe: {
        fileKey: () => "copy-target-key",
        targetUrl: () => "https://www.figma.com/design/copy-target-key",
        close: async () => {},
      },
    }),
    bootApi: async () => ({ ready: { value: true }, attempts: 1, elapsedMs: 1 }),
    awaitWritable: async () => ({ probe: { value: "ok" }, attempts: 1, elapsedSec: 0 }),
    evalOrThrow: async () => ({
      schema: "component-design-restore-result/1",
      ok: true,
      targetFileKey: "copy-target-key",
      pageName: "Imported Design",
      pageId: "0:2",
      rootId: "1:1",
      usedFallbackPage: false,
      readback: { restoredRoots: 2 },
      previews: { overview: fakePreview, perSource: { [fileKey]: fakePreview }, perRoot: [] },
      problems: [],
      notes: [],
    }),
  };
  let pushOut = "";
  const pushCode = await runImportDesignCli(
    ["--bundle", bundleDir, "--target-url", "https://www.figma.com/design/AbCdEfGhIj1234/Target", "--out", join(dir, "push-ok")],
    { runner: pushRunner, stdout: { write: (s) => { pushOut += s; } }, stderr: { write: () => {} } },
  );
  assert.equal(pushCode, 0);
  assert.equal(JSON.parse(pushOut).ok, true);
});
