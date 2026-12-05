"use strict";

// ESLint flat config for smart-2048.
//
// This file replaces the former .jshintrc -- JSHint has been retired in favour
// of ESLint. Every option that .jshintrc used to set is either mapped to the
// closest ESLint rule, or intentionally left un-enforced because the JSHint
// option only *relaxed* one of JSHint's own warnings.
//
//   .jshintrc option   value   replacement
//   --------------------------------------------------------------------------
//   esnext             true    languageOptions.ecmaVersion (below)
//   indent             2       -- see the indentation note below
//   maxlen             80      max-len: 80
//   freeze             true    no-extend-native
//   camelcase          true    camelcase
//   unused             true    no-unused-vars
//   maxdepth           4       max-depth: 4
//   node               true    node globals (see nodeGlobals below)
//   eqnull             true    -- relaxes `eqeqeq`, never on
//   proto              true    -- relaxes `no-proto`, never on
//   supernew           true    -- relaxes `no-new`/`new-parens`, never on
//   evil               true    -- relaxes `no-eval`, never on
//   boss               true    -- relaxes `no-cond-assign`, never on
//   expr               true    -- relaxes `no-unused-expressions`, never on
//   loopfunc           true    -- relaxes `no-loop-func`, never on
//   noyield            true    -- removed from JSHint in 2.10, was a no-op
//   white              true    -- removed from JSHint in 2.10, was a no-op
//
// So the rules enabled below are exactly the checks that JSHint 2.13.6 really
// performed with that config, plus the handful of JSHint core checks that were
// always on (semicolons, duplicate keys, redeclarations, dead code).
//
// `undef` was never enabled, so `no-undef` stays off -- the browser scripts in
// js/ deliberately share globals (GameManager, Tile, I18n, ...) across files.
// Turn `no-undef` on together with the globals declared below if you want it.
//
// Indentation (`indent: 2` in .jshintrc) is deliberately *not* enforced: JSHint
// dropped that option in 2.10 and silently ignored it since, so the codebase
// was never checked against it. Enabling ESLint's `indent` rule would only
// reformat the aligned continuation lines the code uses throughout. Add
//   "indent": ["error", 2]
// to sharedRules if you want that style enforced from now on.

// Declared for documentation and so `no-undef` can be enabled later; no rule
// reads these today. `module` is only touched by the CommonJS export guard at
// the end of each script, i.e. when the tests load it through require().
const browserGlobals = {
  window: "readonly",
  document: "readonly",
  navigator: "readonly",
  localStorage: "readonly",
  setTimeout: "readonly",
  clearTimeout: "readonly",
  module: "readonly"
};

const nodeGlobals = {
  require: "readonly",
  module: "writable"
};

const sharedRules = {
  // ---- checks that .jshintrc enabled -------------------------------------
  "max-len": ["error", { code: 80 }],
  "max-depth": ["error", 4],
  "no-extend-native": "error",
  "camelcase": ["error", {
    // JSHint's W106 tolerates leading/trailing underscores, so keep the two
    // names in the codebase that rely on it allowed.
    properties: "always",
    allow: ["_data", "__defineGetter__"]
  }],
  "no-unused-vars": ["error", { args: "after-used", caughtErrors: "none" }],

  // ---- JSHint core checks that were always on ----------------------------
  "semi": ["error", "always"],
  "no-dupe-keys": "error",
  "no-redeclare": "error",
  "no-unreachable": "error",
  "no-extra-semi": "error"
};

module.exports = [
  {
    name: "smart-2048/ignores",
    ignores: ["node_modules/", ".sass-cache/"]
  },
  {
    // Browser scripts loaded by index.html as plain <script> tags.
    name: "smart-2048/browser-scripts",
    files: ["js/**/*.js"],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: "script",
      globals: browserGlobals
    },
    rules: sharedRules
  },
  {
    name: "smart-2048/commonjs",
    files: ["tests/**/*.js", "eslint.config.js"],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: "commonjs",
      globals: nodeGlobals
    },
    rules: sharedRules
  },
  {
    // This polyfill extends Function.prototype on purpose.
    name: "smart-2048/bind-polyfill",
    files: ["js/bind_polyfill.js"],
    rules: { "no-extend-native": "off" }
  }
];
