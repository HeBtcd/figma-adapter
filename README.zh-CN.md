# figma-adapter

[English](README.md) / [简体中文](README.zh-CN.md)

基于 Node.js 的转换与还原工具（附 Figma 插件），把 `.fig` 或画布选区转为 `design.json`，并按组件依赖规划写回。

* 用 [`translator.bundle.mjs`](translator/translator.bundle.mjs) 离线转换 `.fig`，并用 [`resolve.mjs`](translator/resolve.mjs) 列出未解析实例
* 通过 [`plugin/manifest.json`](plugin/manifest.json) 插件从 Figma 导出实时选区、图片与组件数据
* 用 [`createRestorePlan`](restore/design-import-plan.mjs) 排序依赖，拒写源文件及 `--refuse-keys` 目标
* `pull` 与 `push` 通过 [`runtime.mjs`](restore/runtime.mjs) 注入宿主 `options.runner`，缺接口时中止

## 快速开始

需要 Node.js 22.15+。无需安装即可跑内置转换器，或从源码构建测试：

```sh
node --input-type=module -e "import {fig2design} from './translator/translator.bundle.mjs'; fig2design('translator/fixtures/example.fig', 'sample.design.json')"
npm ci --ignore-scripts && npm run build && npm test
node restore/cli.mjs create-plan bundle new plan.json --columns 2
```

更多见 [`fig2design.mjs`](translator/fig2design.mjs)、[`plugin.test.mjs`](plugin/plugin.test.mjs) 与 [`ui-variants`](https://github.com/HeBtcd/ui-variants)。[MIT](LICENSE)。
