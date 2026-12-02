# figma-adapter

Node.js and Figma Plugin API exporter and `.fig`-to-design JSON translator for deterministic UI document extraction and instance resolution.

## Layout

- `plugin/manifest.json`: Figma-only plugin (`Roundtrip Export`, `documentAccess: dynamic-page`, `enablePrivatePluginApi: true`, `networkAccess: none`).
- `plugin/ui.html`, `plugin/src/{app.js,panel.js,paste.js,zip.js,export-doc.mjs}`: export-basket UI (empty basket exports entire document across pages; curated/pasted layers export `nodeIds`), stored-only `zipStore` writer, clipboard/URL parser, and Figma Plugin API extractor.
- `plugin/build.mjs`: builds generated `plugin/code.js` embedding `ui.html`, `panel.js`, `zip.js`, `paste.js`, `app.js`, and `export-doc.mjs`.
- `translator/fig2design.mjs`: decodes `fig-kiwi` or JSON `.fig` via `openfig-core`, writes `images/`, decodes `_carry.` pluginData, and preserves uncovered fields in `_fig`.
- `translator/resolve.mjs`: computes `absoluteTransform`/`absoluteBoundingBox`, materializes instances from masters, applies `symbolOverrides`/`componentPropAssignments`, propagates `uniformScaleFactor`, links styles, checks missing images, and reports `_resolve.{unresolved,superseded}`.
- `translator/{member-rules.mjs,document-library.mjs,name.json,rescale.json,style.json,wire.json}` & `*-table.mjs`: schema-driven decode/rescale/naming rules.
- `build/bundles.mjs`: esbuild bundler producing `translator/translator.bundle.mjs` (`{ fig2design, resolveDesign }`).

## Extraction & Packaging

- Export roots follow `payload.scope === "document"` (all or `pageIds`, optional `out: "split"` per-page bags), explicit `payload.nodeIds`, `selection`, or `page`.
- Node types map via `TYPE_MAP` (`RECTANGLE`->`ROUNDED_RECTANGLE`, `COMPONENT`->`SYMBOL`, `POLYGON`->`REGULAR_POLYGON`, hard error if unmapped).
- Rasters (`rasters/*.png`) are emitted at 2x for vector-like nodes, visibly filled rounded rects/frames, and overridden instance members; previews (`previews/*.png`) are emitted for non-page exports.

## Verification

- `node --test translator/e2e.test.mjs`: rebuilds `plugin/code.js` (`node --check`), runs `translator/fig2design.mjs` -> `translator/resolve.mjs` CLI against `translator/fixtures/example.fig`, checks deterministic output parity with `translator/translator.bundle.mjs`, and verifies nonzero exit on invalid paths.

## Restore & CUI Codec (`restore/`)

- `restore/cui.mjs`: lossless bidirectional lifting/lowering between `design.json` and canonical `cui/1` (`liftDesignToCui`, `lowerCuiToDesign`, `parseCuiDoc`).
- `restore/export-bundle.mjs` & `restore/restore-bundle.mjs`: read-only component bundle export (`needsRaster=false` via sibling `plugin/src/export-doc.mjs`) and offline bundle loading (`loadRestoreBundle`).
- `restore/design-import-plan.mjs`, `restore/bundle-deps.mjs`, `restore/import-design.{mjs,job.js}`, `restore/node-builder.browser.js`: dependency-toposorted reconstruction (`orderBundleBuildGraph`) and Plugin API writeback into writable copy targets (`push` / `createRestorePlan`).
- `restore/runtime.mjs`: resolves sibling `../figma-headless` or `FIGMA_HEADLESS_ROOT` lazily for live export/restore commands.
