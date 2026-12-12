# Contributing
English | [简体中文](CONTRIBUTING_zh.md)

Changes and improvements are more than welcome! Feel free to fork and open a pull request.

Please follow the house rules to have a bigger chance of your contribution being merged.

## House rules

### How to make changes
 
 - To make changes, create a new branch based on `master` (do not create one from `gh-pages` unless strictly necessary) and make them there, then create a Pull Request to `master`.
 - If you want to modify the CSS, please edit the SCSS files present in `style/`: `main.scss` and others. Don't edit the `main.css`, because it's supposed to be generated.
 - Install the dev dependencies with `npm install` (Node.js 20.19 or newer is required), then run `npm run build:css` to regenerate `style/main.css`.
 - For a watch loop, run `npx sass --watch style/main.scss:style/main.css`.
 - Run `npm run verify` before submitting.
 - `Rakefile` contains some tasks that help during development. Feel free to add useful tasks if needed.
 - Please use 2-space indentation when editing the JavaScript. Linting is handled by ESLint (configured in `eslint.config.js`); run `npm run lint` to check your code and `npm run lint -- --fix` to apply its automatic fixes.
 - Please test your modification thoroughly before submitting your Pull Request.

### Changes that are welcome
 - Bug fixes
 - Compatibility improvements
 - "Under the hood" enhancements
 - Small changes that don't have an impact on the core gameplay
