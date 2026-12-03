import { existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const HERE = dirname(fileURLToPath(import.meta.url));
const ADAPTER_ROOT = resolve(HERE, "..");
function resolveHeadlessRoot(options = {}) {
  const candidates = [
    options.figmaHeadlessRoot ? resolve(options.figmaHeadlessRoot) : null,
    process.env.FIGMA_HEADLESS_ROOT ? resolve(process.env.FIGMA_HEADLESS_ROOT) : null,
    process.env.FIGMA_ROUNDTRIP_ROOT ? resolve(process.env.FIGMA_ROUNDTRIP_ROOT, "figma-headless") : null
  ].filter(Boolean);
  for (const cand of candidates) {
    if (existsSync(join(cand, "tools", "verbs.mjs")) && existsSync(join(cand, "tools", "figma-lock.mjs"))) {
      return cand;
    }
  }
  throw new Error(
    `figma-headless runtime not found (probed: ${candidates.join(", ")}).
Set FIGMA_HEADLESS_ROOT to a figma-headless checkout.`
  );
}
async function loadHeadlessRuntime(options = {}) {
  const root = resolveHeadlessRoot(options);
  const verbsPath = join(root, "tools", "verbs.mjs");
  const lockPath = join(root, "tools", "figma-lock.mjs");
  const [verbsMod, lockMod] = await Promise.all([
    import(pathToFileURL(verbsPath).href),
    import(pathToFileURL(lockPath).href)
  ]);
  return {
    awaitWritable: verbsMod.awaitWritable,
    bootApi: verbsMod.bootApi,
    evalOrThrow: verbsMod.evalOrThrow,
    openDoc: verbsMod.openDoc,
    sleep: verbsMod.sleep,
    withFigmaLock: lockMod.withFigmaLock
  };
}
export {
  ADAPTER_ROOT,
  loadHeadlessRuntime
};
