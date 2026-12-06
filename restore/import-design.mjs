#!/usr/bin/env node
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRestorePlan } from './design-import-plan.mjs';
import { loadRawRestoreBundle, NODE_BUILDER_BROWSER_PATH, writeJson } from './restore-bundle.mjs';
import { LIVE_IMPORT_RUNNER_METHODS, resolveRunnerPort } from './runtime.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const jobPath = join(here, 'import-design.job.js');

function usage() {
  return [
    'Usage: node restore/import-design.mjs --bundle <bundle-dir> --target-url <copy-url|new> --out <out-dir> [options]',
    '',
    'Options:',
    '  --page <name>              target page name (default: "Imported Design")',
    '  --refuse-keys <csv>        additional protected fileKeys to refuse',
    '  --columns <n>              columns per source section (default: 2)',
    '  --allow-missing-images     tolerate missing images in bundle (default: fail closed)',
  ].join('\n');
}

function parseArgs(argv) {
  const args = {
    bundleDir: null,
    targetUrl: null,
    outDir: null,
    pageName: undefined,
    refuseKeys: [],
    columns: undefined,
    allowMissingImages: false,
    help: false,
    errors: [],
  };
  const valueFlags = new Set(['--bundle', '--target-url', '--out', '--page', '--refuse-keys', '--columns']);
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') args.help = true;
    else if (arg === '--allow-missing-images') args.allowMissingImages = true;
    else if (valueFlags.has(arg)) {
      const val = argv[i + 1];
      if (!val || val.startsWith('--')) args.errors.push(`${arg}: missing value`);
      else {
        i += 1;
        if (arg === '--bundle') args.bundleDir = val;
        if (arg === '--target-url') args.targetUrl = val;
        if (arg === '--out') args.outDir = val;
        if (arg === '--page') args.pageName = val;
        if (arg === '--refuse-keys') args.refuseKeys.push(...val.split(',').map((s) => s.trim()).filter(Boolean));
        if (arg === '--columns') {
          const n = Number(val);
          if (!Number.isInteger(n) || n < 1) args.errors.push('--columns: expected positive integer');
          else args.columns = n;
        }
      }
    } else {
      args.errors.push(`unknown option: ${arg}`);
    }
  }
  if (!args.help && !args.bundleDir) args.errors.push('--bundle is required');
  if (!args.help && !args.targetUrl) args.errors.push('--target-url is required');
  if (!args.help && !args.outDir) args.errors.push('--out is required');
  return args;
}

export function resolveTargetFileKey(targetUrl) {
  if (targetUrl === 'new') return 'new';
  const match = String(targetUrl ?? '').match(/\/(?:design|file|board|slides|proto)\/([A-Za-z0-9]{10,40})/);
  return match ? match[1] : null;
}

function savePng(preview, outPath) {
  if (!preview?.pngB64) return null;
  const png = Buffer.from(preview.pngB64, 'base64');
  const magic = png.subarray(0, 8).toString('hex');
  if (magic !== '89504e470d0a1a0a') throw new Error(`export is not a PNG (magic=${magic})`);
  if (png.length !== preview.byteLength) throw new Error(`PNG byte mismatch (${png.length} vs ${preview.byteLength})`);
  writeFileSync(outPath, png);
  return {
    path: outPath,
    bytes: png.length,
    sha256: createHash('sha256').update(png).digest('hex'),
    scale: preview.scale,
    sourceBounds: { width: preview.width, height: preview.height },
  };
}

export async function push(options) {
  if (!options || typeof options !== 'object') {
    throw new Error('push: options object is required');
  }
  if (!options.bundleDir) throw new Error('push: bundleDir is required');
  if (!options.targetUrl) throw new Error('push: targetUrl is required');
  if (!options.outDir) throw new Error('push: outDir is required');
  if (options.onRestored !== undefined && typeof options.onRestored !== 'function') {
    throw new Error('push: onRestored must be a function');
  }

  const targetFileKey = resolveTargetFileKey(options.targetUrl);
  if (!targetFileKey) throw new Error(`unable to parse Figma fileKey from ${JSON.stringify(options.targetUrl)}`);

  const loaded = loadRawRestoreBundle(options.bundleDir, { allowMissingImages: options.allowMissingImages === true });
  if (!loaded.ok) throw new Error(loaded.errors.join('; '));

  const planResult = createRestorePlan({ ...loaded.manifest, sources: loaded.loadedSources }, {
    targetFileKey,
    refuseFileKeys: options.refuseKeys ?? [],
    pageName: options.pageName,
    columns: options.columns,
    layout: options.layout,
    font: options.font,
    ownership: options.ownership,
    allowCurrentPageFallback: options.allowCurrentPageFallback,
  });
  if (!planResult.ok) throw new Error(`restore plan refused: ${planResult.errors.join('; ')}`);

  const { awaitWritable, bootApi, evalOrThrow, openDoc, withFigmaLock } = resolveRunnerPort(
    options.runner,
    LIVE_IMPORT_RUNNER_METHODS,
    'push',
  );

  const outDir = resolve(options.outDir);
  mkdirSync(outDir, { recursive: true });
  writeJson(join(outDir, 'restore-plan-summary.json'), {
    schema: planResult.plan.schema,
    targetFileKey: planResult.plan.targetFileKey,
    refuseFileKeys: planResult.plan.refuseFileKeys,
    pageName: planResult.plan.pageName,
    summary: planResult.plan.summary,
    sources: planResult.plan.sources.map((s) => ({
      fileKey: s.fileKey,
      ...(s.scope !== undefined ? { scope: s.scope } : {}),
      name: s.name,
      dependencyCount: s.dependencies.length,
      dependencyCycles: s.dependencyCycles,
      rootIds: s.roots.map((r) => r.id),
      imageCount: Object.keys(s.imagesB64).length,
    })),
  });

  const builderSource = readFileSync(NODE_BUILDER_BROWSER_PATH, 'utf8');
  const jobSource = readFileSync(jobPath, 'utf8');
  const evalCode = `window.__rtPayload = ${JSON.stringify({ plan: planResult.plan })};\n${builderSource}\n${jobSource}\n;__rtJob(window.__figmaPluginApi)`;
  const evidence = {
    schema: 'component-design-restore-evidence/1',
    ok: false,
    targetFileKey,
    startedAt: new Date().toISOString(),
  };
  let exitCode = 0;
  let hookResult;

  await withFigmaLock(async () => {
    let pipe = null;
    try {
      const opened = await openDoc({ key: targetFileKey, kind: 'design' });
      if (opened.error) throw new Error(`openDoc failed: ${JSON.stringify(opened.error)}`);
      pipe = opened.pipe;
      evidence.openedFileKey = pipe.fileKey();
      evidence.targetUrl = pipe.targetUrl();

      const boot = await bootApi(pipe, { tries: 45, gapMs: 2000 });
      evidence.boot = { attempts: boot.attempts, elapsedMs: boot.elapsedMs };
      const bootReady = boot.ready?.result?.value ?? boot.ready?.value;
      if (boot.ready.error || bootReady !== true) {
        throw new Error(`plugin API not ready: ${JSON.stringify(boot.ready.error ?? bootReady)}`);
      }

      const writable = await awaitWritable(pipe, { maxSec: 240, gapMs: 8000 });
      evidence.writable = { elapsedSec: writable.elapsedSec, attempts: writable.attempts };
      const writableProbe = writable.probe?.result?.value ?? writable.probe?.value;
      if (writable.probe.error || writableProbe !== 'ok') {
        throw new Error(`target file did not become writable: ${JSON.stringify(writable.probe.error ?? writableProbe)}`);
      }

      const value = await evalOrThrow(pipe, evalCode, 240000);
      if (!value || value.schema !== 'component-design-restore-result/1') {
        throw new Error(`unexpected job result: ${JSON.stringify(value).slice(0, 500)}`);
      }

      evidence.targetFileKey = value.targetFileKey;
      evidence.pageName = value.pageName;
      evidence.pageId = value.pageId;
      evidence.rootId = value.rootId;
      evidence.usedFallbackPage = value.usedFallbackPage;
      evidence.readback = value.readback;
      evidence.notes = value.notes ?? [];
      evidence.problems = value.problems ?? [];

      writeJson(join(outDir, 'readback.json'), value.readback);
      const previews = {
        overview: savePng(value.previews?.overview, join(outDir, 'overview.png')),
        perSource: {},
        perRoot: [],
      };
      for (const [fk, prev] of Object.entries(value.previews?.perSource ?? {})) {
        previews.perSource[fk] = savePng(prev, join(outDir, `source-${fk}.png`));
      }
      for (const entry of value.previews?.perRoot ?? []) {
        const safeId = `${entry.fileKey}-${entry.sourceNodeId.replace(/[:;]/g, '-')}`;
        previews.perRoot.push({
          fileKey: entry.fileKey,
          sourceNodeId: entry.sourceNodeId,
          restoredNodeId: entry.restoredNodeId,
          restoredType: entry.restoredType,
          name: entry.name,
          ...savePng(entry.preview, join(outDir, `restored-${safeId}.png`)),
        });
      }
      evidence.previews = previews;
      evidence.finishedAt = new Date().toISOString();
      evidence.ok = value.ok === true && (value.problems ?? []).length === 0 && Boolean(previews.overview);
      writeJson(join(outDir, 'run-evidence.json'), evidence);
      if (!evidence.ok) exitCode = 3;
      else if (options.onRestored) hookResult = await options.onRestored({ pipe, evalOrThrow, evidence });
    } catch (error) {
      evidence.finishedAt = new Date().toISOString();
      evidence.error = String((error && error.message) || error);
      writeJson(join(outDir, 'run-evidence.json'), evidence);
      throw error;
    } finally {
      if (pipe) {
        try {
          await pipe.close();
        } catch (closeErr) {
          evidence.closeError = String((closeErr && closeErr.message) || closeErr);
        }
      }
    }
  }, { label: 'import-design-restore', timeoutMs: 20 * 60 * 1000 });

  return { exitCode, evidence, hookResult };
}

export async function runImportDesignCli(argv = process.argv.slice(2), io = {}) {
  const stdout = io.stdout ?? process.stdout;
  const stderr = io.stderr ?? process.stderr;
  const args = parseArgs(argv);
  if (args.help) {
    stdout.write(`${usage()}\n`);
    return 0;
  }
  if (args.errors.length > 0) {
    stderr.write(`${args.errors.join('\n')}\n${usage()}\n`);
    return 2;
  }

  const { exitCode, evidence } = await push({
    bundleDir: args.bundleDir,
    targetUrl: args.targetUrl,
    outDir: args.outDir,
    pageName: args.pageName,
    refuseKeys: args.refuseKeys,
    columns: args.columns,
    allowMissingImages: args.allowMissingImages,
    runner: io.runner,
  });

  stdout.write(`${JSON.stringify({ ok: evidence.ok, pageId: evidence.pageId, readback: evidence.readback, notesCount: evidence.notes?.length ?? 0, problems: evidence.problems }, null, 2)}\n`);
  return exitCode;
}

const invokedPath = process.argv[1] ? resolve(process.argv[1]) : null;
if (invokedPath && fileURLToPath(import.meta.url) === invokedPath) {
  runImportDesignCli().then((code) => {
    process.exitCode = code;
  }, (error) => {
    process.stderr.write(`${JSON.stringify({ ok: false, error: error instanceof Error ? error.message : String(error) }, null, 2)}\n`);
    process.exitCode = 1;
  });
}
