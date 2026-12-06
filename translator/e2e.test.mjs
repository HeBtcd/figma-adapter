import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "..");
const figFixture = join(here, "fixtures", "example.fig");

test("plugin/build.mjs generates syntax-valid plugin output to --out", () => {
  const dir = mkdtempSync(join(tmpdir(), "figma-adapter-plugin-"));
  try {
    const outCode = join(dir, "code.js");
    execFileSync(process.execPath, [join(repoRoot, "plugin", "build.mjs"), "--out", outCode], {
      cwd: repoRoot,
      encoding: "utf8",
    });
    assert.equal(existsSync(outCode), true);
    execFileSync(process.execPath, ["--check", outCode], { encoding: "utf8" });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("CLI fig2design -> resolve -> bundle produces deterministic resolved design JSON", async () => {
  const dir = mkdtempSync(join(tmpdir(), "figma-adapter-e2e-"));
  try {
    const design1 = join(dir, "a.design.json");
    const design2 = join(dir, "b.design.json");
    const cov = join(dir, "a.coverage.json");
    const resolvedPath = join(dir, "a.resolved.json");

    execFileSync(process.execPath, [join(here, "fig2design.mjs"), figFixture, design1, "--coverage", cov], {
      cwd: repoRoot,
      encoding: "utf8",
    });
    execFileSync(process.execPath, [join(here, "fig2design.mjs"), figFixture, design2], {
      cwd: repoRoot,
      encoding: "utf8",
    });
    assert.equal(readFileSync(design1, "utf8"), readFileSync(design2, "utf8"));

    execFileSync(process.execPath, [join(here, "resolve.mjs"), design1, resolvedPath], {
      cwd: repoRoot,
      encoding: "utf8",
    });
    const cliResolved = JSON.parse(readFileSync(resolvedPath, "utf8"));
    assert.equal(cliResolved.document.type, "DOCUMENT");
    assert.ok(Array.isArray(cliResolved.document.children) && cliResolved.document.children.length > 0);
    assert.ok(existsSync(cov));

    const bundle = await import(new URL("./translator.bundle.mjs", import.meta.url).href);
    const bDesign = join(dir, "bundle.design.json");
    bundle.fig2design(figFixture, bDesign);
    const rawDesign = JSON.parse(readFileSync(bDesign, "utf8"));
    const beforeResolve = JSON.stringify(rawDesign);
    const bundleResolved = bundle.resolveDesign(rawDesign);
    assert.equal(JSON.stringify(rawDesign), beforeResolve);
    assert.deepEqual(bundleResolved, cliResolved);

    const standaloneDir = mkdtempSync(join(tmpdir(), "figma-adapter-bundle-reloc-"));
    try {
      const copiedBundle = join(standaloneDir, "translator.bundle.mjs");
      const copiedFig = join(standaloneDir, "sample.fig");
      copyFileSync(join(here, "translator.bundle.mjs"), copiedBundle);
      copyFileSync(figFixture, copiedFig);
      const relocated = await import(pathToFileURL(copiedBundle).href);
      const relocDesignPath = join(standaloneDir, "out.design.json");
      relocated.fig2design(copiedFig, relocDesignPath);
      const relocResolved = relocated.resolveDesign(JSON.parse(readFileSync(relocDesignPath, "utf8")));
      assert.deepEqual(relocResolved, cliResolved);
    } finally {
      rmSync(standaloneDir, { recursive: true, force: true });
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("translator CLIs reject missing inputs with nonzero exit", () => {
  const dir = mkdtempSync(join(tmpdir(), "figma-adapter-err-"));
  try {
    assert.throws(() =>
      execFileSync(process.execPath, [join(here, "fig2design.mjs"), join(dir, "missing.fig"), join(dir, "out.json")], {
        stdio: "pipe",
      }),
    );
    assert.throws(() =>
      execFileSync(process.execPath, [join(here, "resolve.mjs"), join(dir, "missing.design.json"), join(dir, "out.json")], {
        stdio: "pipe",
      }),
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
