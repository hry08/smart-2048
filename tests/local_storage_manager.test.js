var test = require("node:test");
var assert = require("node:assert");

var fakeLocalStorage = {
  _data: {},

  getItem: function (key) {
    return Object.prototype.hasOwnProperty.call(this._data, key) ?
      this._data[key] : null;
  },

  setItem: function (key, value) {
    this._data[key] = String(value);
  },

  removeItem: function (key) {
    delete this._data[key];
  }
};

global.window = {
  navigator: { language: "zh-CN" },
  localStorage: fakeLocalStorage
};

var LocalStorageManager = require("../js/local_storage_manager.js");

function resetStorage() {
  fakeLocalStorage._data = {};
  global.window.navigator.language = "zh-CN";
}

test("detects Chinese and English browser languages by default", function () {
  resetStorage();
  var storage = new LocalStorageManager();

  assert.strictEqual(storage.getLanguage(), "zh");

  global.window.navigator.language = "en-US";

  assert.strictEqual(storage.getLanguage(), "en");
});

test("defaults to English when the browser language is unknown", function () {
  resetStorage();
  global.window.navigator = {};

  var storage = new LocalStorageManager();

  assert.strictEqual(storage.getLanguage(), "en");
  global.window.navigator = { language: "zh-CN" };
});

test("persists a valid language and ignores invalid values", function () {
  resetStorage();
  var storage = new LocalStorageManager();

  storage.setLanguage("en");

  assert.strictEqual(storage.getLanguage(), "en");

  storage.setLanguage("fr");

  assert.strictEqual(storage.getLanguage(), "en");
});

test("defaults to normal difficulty and persists valid values", function () {
  resetStorage();
  var storage = new LocalStorageManager();

  assert.strictEqual(storage.getDifficulty(), "normal");

  storage.setDifficulty("easy");
  assert.strictEqual(storage.getDifficulty(), "easy");

  storage.setDifficulty("hard");
  assert.strictEqual(storage.getDifficulty(), "hard");

  storage.setDifficulty("impossible");
  assert.strictEqual(storage.getDifficulty(), "hard");
});

test("falls back to normal for an unknown stored difficulty", function () {
  resetStorage();
  fakeLocalStorage.setItem("difficulty", "bogus");

  var storage = new LocalStorageManager();

  assert.strictEqual(storage.getDifficulty(), "normal");
});

test("keeps a separate best score for each difficulty", function () {
  resetStorage();
  var storage = new LocalStorageManager();

  assert.strictEqual(storage.getBestScore("easy"), 0);
  assert.strictEqual(storage.getBestScore("normal"), 0);
  assert.strictEqual(storage.getBestScore("hard"), 0);

  storage.setBestScore("easy", 300);
  storage.setBestScore("hard", 120);

  assert.strictEqual(storage.getBestScore("easy"), 300);
  assert.strictEqual(storage.getBestScore("normal"), 0);
  assert.strictEqual(storage.getBestScore("hard"), 120);
});

test("reads the legacy best score only for normal difficulty", function () {
  resetStorage();
  fakeLocalStorage.setItem("bestScore", "500");

  var storage = new LocalStorageManager();

  assert.strictEqual(storage.getBestScore("normal"), 500);
  assert.strictEqual(storage.getBestScore("easy"), 0);
  assert.strictEqual(storage.getBestScore("hard"), 0);
});

test("prefers the per-difficulty best score over the legacy key", function () {
  resetStorage();
  fakeLocalStorage.setItem("bestScore", "500");

  var storage = new LocalStorageManager();
  storage.setBestScore("normal", 800);

  assert.strictEqual(storage.getBestScore("normal"), 800);
});
