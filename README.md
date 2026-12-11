# Smart 2048

[简体中文](README.zh-CN.md)

A fork of [2048](https://github.com/gabrielecirulli/2048) with a Chinese/English interface and three spawn difficulties.

**Play it here**：https://hry08.github.io/smart-2048

## Features

- Easy, Normal and Hard modes. Normal is the default and the original random spawn.
- Easy and Hard look at the board before choosing where a 2 or 4 appears.
- Chinese and English UI. The first visit follows the browser language; the toggle is remembered after that.
- Best score kept separately for each difficulty.
- Original keyboard, WASD/Vim and swipe controls.

## Difficulty

Normal spawns a 2 with 90% probability and a 4 otherwise, in a uniformly random empty cell. This is the original behavior.

Easy and Hard try every empty cell with both 2 and 4, score the resulting board, then pick the best or worst placement. The score considers immediate merges, how close neighboring tiles are, clustering, free space, and the number of moves left. Only 2 and 4 are ever spawned. The two starting tiles always use the normal random spawn.

Changing difficulty starts a new game. Best scores are stored per difficulty, and the old single high score is read as the Normal high score.

## Run locally

Serve the folder with any static server, then open the page:

    python -m http.server 8000
    # http://localhost:8000

Opening `index.html` directly works in most browsers, but a local server is recommended so localStorage behaves consistently.

## Development

Node.js 20.19 or newer is required for linting, the tests and the CSS build.

    npm install
    npm run lint
    npm run verify
    npm run build:css

The game itself has no runtime dependencies. `style/main.css` is generated from `style/main.scss`; edit the SCSS and rebuild rather than editing the CSS by hand. See [CONTRIBUTING](CONTRIBUTING.md) for more information.

## Buy me a coffee!

### Sponsor via Wechat
![wechat-sponsor](img/sponsor-wechat.jpg)

## Credits

Smart 2048 is a fork of [2048 by Gabriele Cirulli](https://github.com/gabrielecirulli/2048), released under the MIT License. The original game and its contributors deserve the credit for the design and core rules.

## License

[MIT](LICENSE.txt).
