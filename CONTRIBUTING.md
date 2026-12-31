# 贡献指南

[English](CONTRIBUTING.en.md) | 简体中文

欢迎任何改动和改进！可以自由 fork 并提交 Pull Request。

请遵循以下内部规则，这样你的贡献更容易被合并。

## 内部规则

### 如何做出修改
 - 如需修改代码，请基于 `master` 分支新建分支（除非确有必要，否则不要从 `gh-pages` 分支新建），在新分支内完成修改，之后向 `master` 分支提交 Pull equest 。
 - 如需修改 CSS，请编辑 `style/` 下的 SCSS 文件：`main.scss` 及其他文件。不要编辑 `main.css`，它是自动生成的。
 - 用 `npm install` 安装开发依赖（需要 Node.js 20.19 或更新版本），然后运行 `npm run build:css` 重新生成 `style/main.css`。
 - 如需监听模式，运行 `npx sass --watch style/main.scss:style/main.css`。
 - 提交前运行 `npm run verify`。
 - `Rakefile` 中包含一些开发时有用的任务，需要时可以添加有用的任务。
 - 编辑 JavaScript 时请使用 2 空格缩进。代码检查由 ESLint 负责（配置见 `eslint.config.js`），运行 `npm run lint` 可检查代码，`npm run lint -- --fix` 可自动修复大部分问题。
 - 提交 Pull Request 前请充分测试你的修改。

### 受欢迎的改动
 - Bug 修复
 - 兼容性改进
 - “底层”优化
 - 不影响核心玩法的小改动
