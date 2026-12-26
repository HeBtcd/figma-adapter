# figma-adapter

[English](README.md) / [简体中文](README.zh-CN.md)

将本地 Figma 文件或插件导出结果转换为统一的设计模型。转换器解析组件实例。还原模块根据组件依赖安排重建顺序，检查目标文件后，由外部执行器在 Figma 内应用变更。

## 离线读取内置样例

使用 Node.js 22.15 或更高版本，在仓库根目录执行以下命令，输出文件名应尚未使用。此示例直接调用仓库中的[转换器产物](translator/translator.bundle.mjs)，无需预先安装依赖。

```sh
node --input-type=module -e "import {fig2design} from './translator/translator.bundle.mjs'; fig2design('translator/fixtures/example.fig', 'sample.design.json')"
node -p "require('./sample.design.json').document.type"
```

预期输出为 `DOCUMENT`。如需排查未解析的实例，对读入的文档调用 `resolveDesign(doc)`，检查结果中的 `_resolve.unresolved`。从源码构建时，先安装 [figma-format](https://github.com/HeBtcd/figma-format) 和锁定版本的构建工具，再重建转换器和插件。

```sh
npm ci --ignore-scripts
npm run build
npm test
node translator/fig2design.mjs translator/fixtures/example.fig out/design.json --coverage out/coverage.json
node translator/resolve.mjs out/design.json out/resolved.json
```

[转换器](translator/fig2design.mjs) 读取本地副本。要导出当前选区，请在 Figma 中将 [plugin/manifest.json](plugin/manifest.json) 导入为开发插件。[导出模块](plugin/src/export-doc.mjs) 通过 Plugin API 读取文档。导出后将图片、组件数据和设计文档一起保存。数据结构可参照[插件测试](plugin/plugin.test.mjs)。

## 写入前检查还原计划

输入应为包含 `manifest.json` 和所引用设计文档的还原包目录，例如 [ui-variants](https://github.com/HeBtcd/ui-variants) 的编译结果。单个 `design.json` 不包含完整清单。以下两条命令均在本地执行。

```sh
node restore/cli.mjs load-bundle bundle loaded.json
node restore/cli.mjs create-plan bundle new plan.json --columns 2
```

[createRestorePlan](restore/design-import-plan.mjs) 接收 `new` 或目标副本的文件标识，拒绝向源文件及受保护文件写入。可用 `--refuse-keys` 传入逗号分隔的额外保护名单。接入执行器前先检查还原计划。

[pull](restore/export-bundle.mjs) 和 [push](restore/import-design.mjs) 需要由调用方注入 `options.runner`，实现 `withFigmaLock`、`openDoc`、`bootApi` 和 `evalOrThrow`。写入还需实现 `awaitWritable`。接口缺失时操作会中止。仓库提供[节点构建器](restore/node-builder.src.mjs)和[执行器约定](restore/runtime.mjs)，在线连接由宿主提供。
