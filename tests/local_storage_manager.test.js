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
