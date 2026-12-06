import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
export const ADAPTER_ROOT = resolve(HERE, '..');

export const LIVE_EXPORT_RUNNER_METHODS = ['withFigmaLock', 'openDoc', 'bootApi', 'evalOrThrow'];
export const LIVE_IMPORT_RUNNER_METHODS = ['withFigmaLock', 'openDoc', 'bootApi', 'awaitWritable', 'evalOrThrow'];

export function resolveRunnerPort(runner, requiredMethods = LIVE_EXPORT_RUNNER_METHODS, label = 'live execution') {
  if (!runner || typeof runner !== 'object') {
    throw new Error(
      `${label}: missing injected runner port (supply options.runner implementing { ${requiredMethods.join(', ')} })`,
    );
  }
  const missing = requiredMethods.filter((name) => typeof runner[name] !== 'function');
  if (missing.length > 0) {
    throw new Error(
      `${label}: injected runner port missing required method(s): ${missing.join(', ')}`,
    );
  }
  return runner;
}
