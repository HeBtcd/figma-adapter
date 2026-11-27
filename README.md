# figma-adapter

Figma-side extraction and .fig/design translation code for the roundtrip system. The normal document input produced here is a zip containing `design.json`, image/raster/preview files, and optionally `selection.fig`; a bare `.fig` is a translator input, not the normal plugin export package.

## Layout

- `plugin/code.js` is generated. Edit `plugin/build.mjs`, `plugin/ui.html`, or `plugin/src/*` (including `plugin/src/export-doc.mjs`), then rebuild; the generated file embeds the HTML shell and the export job.
- `plugin/manifest.json` declares a Figma-only plugin named `Roundtrip Export`, `main: code.js`, dynamic-page document access, private plugin API enabled, and no network access.
- `plugin/src/app.js` is the panel controller. `panel.js` is its reducer/state machine; `paste.js` parses Figma clipboard/link text; `zip.js` writes zip containers and base64 decoding helpers; `export-doc.mjs` is the canonical exporter body.
- `translator/` contains Node-side converters between Figma's binary/kiwi representation and the design JSON consumed downstream. `translator.bundle.mjs` is the single unified bundle exporting `{ fig2design, resolveDesign }` with shared npm dependencies bundled once; `resolve.test.mjs` covers swap/rescale/naming regressions.

## Export-panel mechanics

- The panel is one button with states `idle/running/saved/failed`; it is disabled when the current-page selection count is zero. Selection count is posted initially and on selection/page changes.
- Clicking Export posts `{type:"export"}` to the plugin VM. Pasting Figma-copied HTML intercepts `(figma)...( /figma)` and `(figmeta)...` payloads, extracts `selectedNodeData` node ids, keeps the raw copied `.fig` bytes as `selection.fig`, and starts an export of those node ids. Pasting a Figma file URL only captures the file key as a hint.
- The UI accumulates one `{type:"image",path,b64}` message per binary asset, then writes `design.json` plus those bytes into a zip Blob and browser-downloads it as `roundtrip-doc-<timestamp>.zip`.
- `zipStore` writes stored entries (compression method 0), sets the UTF-8 filename flag, fixed zero timestamps, CRC32, local headers, central directory, and EOCD manually; no compression library is involved.

## Document extraction mechanics

- Export roots are explicit `payload.nodeIds` if supplied, else current-page selection, else every child of the current page. `_origin.scope` records `nodeIds`, `selection`, or `page`; `_origin` also records file key/source, capture time, editor type, root name, selected root ids, masters, and preview paths.
- Node type names are projected onto wire vocabulary (`RECTANGLE`→`ROUNDED_RECTANGLE`, `COMPONENT`→`SYMBOL`, `POLYGON`→`REGULAR_POLYGON`, etc.); any unmapped type is a hard export error.
- Each emitted node carries id, type, name, parent-relative affine transform (`m00/m01/m02/m10/m11/m12`), size, opacity, visibility, lock state, fills/strokes, stroke geometry metadata, effects, corner radii, constraints, clipping/mask flags, autolayout stack fields, and type-specific fields.
- Paint projection preserves type, visibility, opacity, blend mode, solid RGBA, image hash/scale mode/transform, gradient stops, and gradient transform. Image hashes are collected during the walk and later resolved through `figma.getImageByHash(...).getBytesAsync()`; the file extension is sniffed from bytes (png/jpg/gif/webp).
- Text export writes `textData.characters` plus one plain line record per newline. Font family/style/postscript, size, letter spacing, line height, text case, fills, alignment, and auto-resize are captured; mixed ranged properties use `getStyledTextSegments` and emit `styledTextSegments` with character ranges.
- Vector and boolean-operation nodes export `fillGeometry` from `vectorPaths` with Figma `ODD` mapped to wire `EVENODD`; boolean-operation type is preserved. Overridden vector geometry inside instances is rejected as a hard error.
- Instance nodes are not recursively emitted in place. The exporter records `componentId`, loads/materializes the main component as a master, emits `symbolData.symbolOverrides` entries addressed by `guidPath`, records nested instance `overriddenSymbolID`, and queues rasterization only for instance members whose visible geometry differs from the corresponding master member.
- Master components not otherwise emitted are placed under synthetic canvas `0:dependencies` / `Internal Only Canvas`; components belonging to a component set are grouped under a synthetic `COMPONENT_SET` node. Component keys are exported when present, and `overrideKey` is stamped when the instance birth id differs from the master id.
- Raster fallback is explicit, not silent: vector-like types and visibly filled rounded rectangles/frames are exported as 2x PNGs under `rasters/`. Children of rasterized containers are removed from a temporary clone so the raster contains the container's own pixels only. Non-page exports also write capped-width PNG previews for roots and masters.
- Extraction failures throw `export-doc: cannot export <member> of <id>: <why>`; the UI receives `{type:"doc",ok:false,error}` and enters Retry state. Progress callbacks are throttled to roughly 12 Hz.

## Translator pipeline

- `fig2design.mjs` parses binary `fig-kiwi` or JSON `.fig`, walks live document children in fractional-position order, decodes wire fields through `member-rules.mjs`/`document-library.mjs`, writes extracted image bytes beside the output, and emits a design JSON whose `_fig` ledger preserves uncovered fields, blobs, schema chunk, envelope, internal nodes, orphan nodes, metadata, and thumbnail.
- In `.fig` input, pluginData keys prefixed `_carry.` are JSON-decoded back into design fields and also reported in coverage output; foreign/unconverted wire fields are retained under `_fig.uncovered` rather than discarded.
- `resolve.mjs` mutates a copy of design JSON into a downstream-ready resolved document: computes absolute transforms/bounds, maps symbol ids to component ids, materializes instance children from masters, applies symbol overrides and component-prop assignments, propagates uniform rescale factors, links style references, checks missing image bytes, strips consumed symbol override arrays, and reports `_resolve.unresolved`/`superseded`.
- `build/bundles.mjs` builds `translator/translator.bundle.mjs` from `translator/index.mjs` (exporting both `fig2design` and `resolveDesign` from one shared bundle without duplicating `kiwi-schema` / `openfig-core`).
