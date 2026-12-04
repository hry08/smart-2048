var test = require("node:test");
var assert = require("node:assert");

var I18n = require("../js/i18n.js");

function makeStorage(language) {
  return {
    language: language,
    storedLanguage: null,
    getLanguage: function () {
      return this.language;
    },
    setLanguage: function (value) {
      this.storedLanguage = value;
    }
  };
}

test("both languages define the same keys", function () {
  var zhKeys = Object.keys(I18n.TRANSLATIONS.zh).sort();
  var enKeys = Object.keys(I18n.TRANSLATIONS.en).sort();

  assert.deepStrictEqual(zhKeys, enKeys);
});

test("translates using the current language", function () {
  var i18n = new I18n(makeStorage("zh"));

  assert.strictEqual(i18n.t("newGame"), "新游戏");
  assert.strictEqual(i18n.t("score"), "分数");
  assert.strictEqual(i18n.t("gameOver"), "游戏结束");

  i18n.language = "en";

  assert.strictEqual(i18n.t("newGame"), "New Game");
  assert.strictEqual(i18n.t("score"), "Score");
  assert.strictEqual(i18n.t("gameOver"), "Game over");
});

test("falls back to the key for unknown translations", function () {
  var i18n = new I18n(makeStorage("en"));

  assert.strictEqual(i18n.t("notARealKey"), "notARealKey");
});

test("setLanguage persists valid languages " +
     "and ignores invalid ones", function () {
  var storage = makeStorage("zh");
  var i18n = new I18n(storage);

  i18n.setLanguage("en");

  assert.strictEqual(i18n.language, "en");
  assert.strictEqual(storage.storedLanguage, "en");

  i18n.setLanguage("fr");

  assert.strictEqual(i18n.language, "en");
  assert.strictEqual(storage.storedLanguage, "en");
});
