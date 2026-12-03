# figma-adapter

Node.js ESM library, CLI, and Figma plugin for deterministic extraction, `.fig` translation, and offline restore planning of Figma design documents.

## Requirements

- Node.js 22.15 or newer.
- Figma Desktop plus `FIGMA_HEADLESS_ROOT` only for live pull/push operations.

## Layout

- `plugin/`: Figma-only exporter (`documentAccess: dynamic-page`, private plugin API, no network access) with generated `plugin/code.js`.
- `translator/`: `.fig`/JSON decoder, instance resolver, schema tables, fixture, and deterministic `translator.bundle.mjs` built by the declared `esbuild` devDependency.
- `restore/`: canonical CUI codec, dependency ordering, bundle loader, restore planner, browser-side node builder, and live pull/push shells.

## Offline restore commands

```sh
node restore/cli.mjs lift design.json out.cui.json
node restore/cli.mjs validate-cui out.cui.json
node restore/cli.mjs lower out.cui.json restored.design.json
node restore/cli.mjs deps-order graph.json
node restore/cli.mjs load-bundle bundle-dir loaded-bundle.json
node restore/cli.mjs create-plan bundle-dir copy-file-key restore-plan.json
```

These commands are deterministic file-to-file operations. The CUI codec round-trips design JSON without losing unmodeled wire fields, while the planner emits inspectable `component-design-restore-plan/1` JSON.

## Live Figma restore

```sh
FIGMA_HEADLESS_ROOT=/path/to/figma-headless node restore/export-bundle.mjs --index component-index.json --select fileKey:nodeId --out bundle-dir
FIGMA_HEADLESS_ROOT=/path/to/figma-headless node restore/import-design.mjs --bundle bundle-dir --target-url copy-url --out evidence-dir
```

Live operations require Figma Desktop and an explicit headless runtime. Import refuses protected source file keys and writes restore-plan, readback, preview, and run evidence artifacts. Component property definitions carried in bundle metadata are installed on rebuilt component sets where the corresponding live component or default instance is available. Figma Plugin API execution is host-gated; live tests do not simulate it.

## Verification

```sh
npm ci
npm test
```

Tests rebuild the plugin, translate and resolve `translator/fixtures/example.fig`, compare CLI and bundled translator output, round-trip canonical CUI, exercise bundle loading/planning and dependency ordering through files, validate browser runtime syntax, and run the restore builder contract suite against a mock Figma API.
