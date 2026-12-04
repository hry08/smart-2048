# 贡献指南

[English](CONTRIBUTING.md) | 简体中文

欢迎任何改动和改进！可以自由 fork 并提交 Pull Request。

请遵循以下内部规则，这样你的贡献更容易被合并。

## 内部规则

### 如何做出修改
 - 如需修改 CSS，请编辑 `style/` 下的 SCSS 文件：`main.scss` 及其他文件。不要编辑 `main.css`，它是自动生成的。
 - 用 `npm install` 安装开发依赖，然后运行 `npm run build:css` 重新生成 `style/main.css`。
 - 如需监听模式，运行 `npx sass --watch style/main.scss:style/main.css`。
 - 提交前运行 `npm verify`。
 - `Rakefile` 中包含一些开发时有用的任务，需要时可以添加有用的任务。
 - 编辑 JavaScript 时请使用 2 空格缩进。仓库中有 `.jshintrc` 文件，安装并运行 `jshint`（已包含在 `npm verify` 中）可帮助你的代码符合规范。
 - 提交 Pull Request 前请充分测试你的修改。

### 可能不被接受的改动
我们必须对核心游戏保持保守。这意味着以下修改不会被合并，或必须经过仔细评估后才可能合并：

 - 撤销/重做功能
 - 存档/读档功能
 - 改变方块外观或内容的改动
 - 改变布局的改动
 - 改变网格大小的改动

### 受欢迎的改动
 - Bug 修复
 - 兼容性改进
 - “底层”优化
 - 不影响核心玩法的小改动
