# figma-adapter

Node.js ESM adapter for translating `.fig` / Kiwi archives into canonical design documents, exporting/restoring Figma design bundles, and building the Figma exporter plugin.

## Requirements

- Node.js `>=22.11.0`

## Install & Test

```sh
npm ci --ignore-scripts
npm test
```

`npm test` runs `node --test` over `translator/e2e.test.mjs`, `restore/restore.test.mjs`, and `restore/restore-contract.test.mjs`.

## Exports

- `.` (`./restore/index.mjs`): `RESTORE_BUNDLE_SCHEMA`, `RESTORE_PLAN_SCHEMA`, `createRestorePlan`, `loadRestoreBundle`, `loadRawRestoreBundle`, `toposortDependencies`, `pull`, `push`, `figmaDeepLink`.
- `./restore/*`: restore bundle, import/export, and CLI modules.
- `./translator/*`: `fig2design`, `resolveDesign`, and Kiwi-to-design translation tables (`./translator/index.mjs`).

## CLI

```sh
node restore/cli.mjs <command> [arguments]
```

Commands: `load-bundle`, `create-plan`.
