import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
export const ADAPTER_ROOT = resolve(HERE, '..');

function resolveHeadlessRoot(options = {}) {
  const candidates = [
    options.figmaHeadlessRoot ? resolve(options.figmaHeadlessRoot) : null,
    process.env.FIGMA_HEADLESS_ROOT ? resolve(process.env.FIGMA_HEADLESS_ROOT) : null,
    resolve(ADAPTER_ROOT, '..', 'figma-headless'),
    resolve(ADAPTER_ROOT, '..', '..', 'figma-headless'),
    process.env.FIGMA_ROUNDTRIP_ROOT ? resolve(process.env.FIGMA_ROUNDTRIP_ROOT, 'figma-headless') : null,
  ].filter(Boolean);

  for (const cand of candidates) {
    if (existsSync(join(cand, 'tools', 'verbs.mjs')) && existsSync(join(cand, 'tools', 'figma-lock.mjs'))) {
      return cand;
    }
  }
  throw new Error(
    `figma-headless runtime not found (probed: ${candidates.join(', ')}).\nSet FIGMA_HEADLESS_ROOT or place figma-headless alongside figma-adapter.`,
  );
}

/**
 * Lazily import Figma Desktop headless transport verbs and file lock from a
 * sibling figma-headless checkout or FIGMA_HEADLESS_ROOT.
 */
export async function loadHeadlessRuntime(options = {}) {
  const root = resolveHeadlessRoot(options);
  const verbsPath = join(root, 'tools', 'verbs.mjs');
  const lockPath = join(root, 'tools', 'figma-lock.mjs');
  const [verbsMod, lockMod] = await Promise.all([
    import(pathToFileURL(verbsPath).href),
    import(pathToFileURL(lockPath).href),
  ]);
  return {
    awaitWritable: verbsMod.awaitWritable,
    bootApi: verbsMod.bootApi,
    evalOrThrow: verbsMod.evalOrThrow,
    openDoc: verbsMod.openDoc,
    sleep: verbsMod.sleep,
    withFigmaLock: lockMod.withFigmaLock,
  };
}
