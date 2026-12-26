# figma-adapter

[English](README.md) / [简体中文](README.zh-CN.md)

Convert a local Figma file or a plugin export into a shared design model. The translator resolves component instances. The restore planner orders component dependencies and checks the destination before a separate runner makes changes in Figma.

## Read the bundled example offline

Use Node.js 22.15 or later. Run this from the repository root with an unused output filename. The checked-in [translator bundle](translator/translator.bundle.mjs) needs no install for this example.

```sh
node --input-type=module -e "import {fig2design} from './translator/translator.bundle.mjs'; fig2design('translator/fixtures/example.fig', 'sample.design.json')"
node -p "require('./sample.design.json').document.type"
```

Expect `DOCUMENT`. To inspect unresolved instances, call `resolveDesign(doc)` on the parsed document and check `_resolve.unresolved` on the result. For source builds, install [figma-format](https://github.com/HeBtcd/figma-format) and the locked build tools, then rebuild the translator and plugin.

```sh
npm ci --ignore-scripts
npm run build
npm test
node translator/fig2design.mjs translator/fixtures/example.fig out/design.json --coverage out/coverage.json
node translator/resolve.mjs out/design.json out/resolved.json
```

The [translator](translator/fig2design.mjs) reads a local copy. For live selections, import [plugin/manifest.json](plugin/manifest.json) as a development plugin in Figma. The [exporter](plugin/src/export-doc.mjs) reads the Plugin API. Keep images and component data together with the exported document. See [plugin tests](plugin/plugin.test.mjs) for the expected representation.

## Plan a restore before writing

Use a restore bundle directory containing `manifest.json` and the referenced source documents, such as the output from [ui-variants](https://github.com/HeBtcd/ui-variants). A single `design.json` is insufficient. Both commands run locally.

```sh
node restore/cli.mjs load-bundle bundle loaded.json
node restore/cli.mjs create-plan bundle new plan.json --columns 2
```

[createRestorePlan](restore/design-import-plan.mjs) accepts `new` or a destination copy’s file key. It rejects source and protected keys. Add `--refuse-keys` with a comma-separated list to protect additional destinations. Review the plan before connecting a runner.

[pull](restore/export-bundle.mjs) and [push](restore/import-design.mjs) require an injected `options.runner` with `withFigmaLock`, `openDoc`, `bootApi` and `evalOrThrow`. Writes additionally require `awaitWritable`. An incomplete runner stops the operation. The package supplies the [node builder](restore/node-builder.src.mjs) and [runner contract](restore/runtime.mjs). The host supplies the live connection.
