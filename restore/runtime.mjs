import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
export const ADAPTER_ROOT = resolve(HERE, '..');

async function resolveRuntimePathsModule(options = {}) {
  const customRoot = options.figmaHeadlessRoot ?? process.env.FIGMA_HEADLESS_ROOT;
  if (customRoot) {
    const candidate = join(resolve(customRoot), 'tools', 'runtime-paths.mjs');
    if (!existsSync(candidate)) {
      throw new Error(`figma-headless runtime not found at custom root: ${candidate}`);
    }
    return import(pathToFileURL(candidate).href);
  }
  return import('figma-headless/runtime-paths');
}

export async function loadHeadlessRuntime(options = {}) {
  const mod = await resolveRuntimePathsModule(options);
  return mod.loadHeadlessRuntime({ figmaHeadlessRoot: options.figmaHeadlessRoot });
}
