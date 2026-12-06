# figma-adapter

Node.js ESM adapter translating Figma `.fig` / Kiwi archives and Figma Plugin API exports into one canonical `design.json` schema, plus headless-agnostic restore planning and Figma node-builder runtime.

## Requirements

- Node.js `>=22.15.0`

## Install & Test

```sh
npm ci --ignore-scripts
npm run build
npm test
```

`npm test` runs `node --test` across `translator/e2e.test.mjs`, `restore/restore.test.mjs`, `restore/restore-contract.test.mjs`, and `plugin/plugin.test.mjs`.

## Exports

- `.` (`./restore/index.mjs`): `RESTORE_BUNDLE_SCHEMA`, `RESTORE_PLAN_SCHEMA`, `NODE_BUILDER_BROWSER_PATH`, `LIVE_EXPORT_RUNNER_METHODS`, `LIVE_IMPORT_RUNNER_METHODS`, `buildIndexMetaByNodeId`, `buildReadOnlyExportJobSource`, `createRestorePlan`, `extractDesignCanvasParts`, `figmaDeepLink`, `loadRawRestoreBundle`, `loadRestoreBundle`, `mergeTwoDesignDocs`, `pull`, `push`, `resolveRunnerPort`, `resolveSelections`, `resolveTargetFileKey`, `runExportBundleCli`, `runImportDesignCli`, `toposortDependencies`, `wirePaintToFigma`, `wireTransformToArray`, `wireUnitToFigma`.
- `./translator` (`./translator/index.mjs`) & `./translator/bundle` (`./translator/translator.bundle.mjs`): `fig2design`, `resolveDesign`.
- `./plugin/export-doc` (`./plugin/src/export-doc.mjs`): read-only Figma Plugin API exporter (`globalThis.__rtJob`).

## Live Execution Runner Port

`pull()` (`restore/export-bundle.mjs`) and `push()` (`restore/import-design.mjs`) do not bundle a headless browser driver. Callers inject `options.runner` implementing `withFigmaLock`, `openDoc`, `bootApi`, `evalOrThrow` (and `awaitWritable` for `push`); missing or incomplete runner ports fail closed.

## CLIs

- `node restore/cli.mjs <load-bundle|create-plan> ...`
- `node restore/export-bundle.mjs --index <component-index.json> --select <fileKey:nodeId,...> --out <bundle-dir>`
- `node restore/import-design.mjs --bundle <bundle-dir> --target-url <copy-url|new> --out <out-dir>`
- `node translator/fig2design.mjs <in.fig> <out.design.json> [--coverage <out.coverage.json>]`
- `node translator/resolve.mjs <in.design.json> <out.resolved.json>`
