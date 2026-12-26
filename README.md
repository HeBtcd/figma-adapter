# figma-adapter

[English](README.md) / [简体中文](README.zh-CN.md)

Node.js toolkit and Figma plugin that convert `.fig` files or live selections into `design.json` and plan dependency-ordered restores.

* Translates local `.fig` files offline with [`translator.bundle.mjs`](translator/translator.bundle.mjs) and flags unresolved instances in [`resolve.mjs`](translator/resolve.mjs)
* Exports live selections, images, and component metadata via the [`plugin/manifest.json`](plugin/manifest.json) Figma dev plugin
* Orders component dependencies and blocks writes to source or `--refuse-keys` files in [`createRestorePlan`](restore/design-import-plan.mjs)
* Separates `pull` and `push` behind an injected `options.runner` contract in [`runtime.mjs`](restore/runtime.mjs)

## Getting Started

Requires Node.js 22.15+. Run the bundled translator with no install, or build and plan restores:

```sh
node --input-type=module -e "import {fig2design} from './translator/translator.bundle.mjs'; fig2design('translator/fixtures/example.fig', 'sample.design.json')"
npm ci --ignore-scripts && npm run build && npm test
node restore/cli.mjs create-plan bundle new plan.json --columns 2
```

Docs: [`fig2design.mjs`](translator/fig2design.mjs), [`plugin.test.mjs`](plugin/plugin.test.mjs), [`ui-variants`](https://github.com/HeBtcd/ui-variants). [MIT](LICENSE).
