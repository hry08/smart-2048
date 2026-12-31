# Smart 2048

[English](README.en.md)

基于 [2048](https://github.com/gabrielecirulli/2048) 的中英双语版本，新增简单、普通、困难三档难度。

**游戏链接**：https://hry08.github.io/smart-2048

## 功能

- 简单、普通、困难三档难度。普通是默认难度，也是原版随机生成。
- 简单和困难会先看局面，再决定 2 或 4 放在哪里。
- 中文/英文界面。首次打开时按浏览器语言显示，之后记住选择。
- 每个难度分别记录最高分。
- 保留方向键、WASD/Vim 键和滑动操作。

## 难度说明

普通模式：在随机空格生成 2（90%）或 4（10%），与原版一致。

简单和困难：在每个空格分别试放 2 和 4，对结果评分，然后选最高分或最低分。评分会考虑即时合并、相邻数字的接近程度、方块聚集程度、可用空间和剩余可移动方向。任何模式都只生成 2 和 4。开局的两个方块仍用普通随机生成。

切换难度会开新局。最高分按难度分别保存；旧版的单个最高分会作为普通难度的最高分读取。

## 本地运行

用任意静态服务器打开项目目录：

    python -m http.server 8000
    # http://localhost:8000

也可以直接打开 `index.html`，但建议用本地服务器，避免不同浏览器对 localStorage 的限制。

## 开发

代码检查和测试、编译 CSS 需要 Node.js 20.19 或更新版本。

    npm install
    npm run lint
    npm run verify
    npm run build:css

游戏本身没有运行时依赖。`style/main.css` 由 `style/main.scss` 生成，改样式请改 SCSS 后重新编译，不要直接改 CSS。其余详见[贡献指南](CONTRIBUTING_zh.md)。

## 请杯咖啡

### 微信赞赏码
![wechat-sponsor](img/sponsor-wechat.jpg)

## 致谢

Smart 2048 基于 [Gabriele Cirulli 的 2048](https://github.com/gabrielecirulli/2048)，遵循 MIT 协议。原版的设计和核心规则归原作者及贡献者所有。

## 协议

[MIT](LICENSE.txt)
