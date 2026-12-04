window.fakeStorage = {
  _data: {},

  setItem: function (id, val) {
    return this._data[id] = String(val);
  },

  getItem: function (id) {
    return this._data.hasOwnProperty(id) ? this._data[id] : undefined;
  },

  removeItem: function (id) {
    return delete this._data[id];
  },

  clear: function () {
    return this._data = {};
  }
};

function LocalStorageManager() {
  this.bestScoreKey     = "bestScore";
  this.gameStateKey     = "gameState";
  this.difficultyKey    = "difficulty";
  this.languageKey      = "language";

  var supported = this.localStorageSupported();
  this.storage = supported ? window.localStorage : window.fakeStorage;
}

LocalStorageManager.prototype.localStorageSupported = function () {
  var testKey = "test";

  try {
    var storage = window.localStorage;
    storage.setItem(testKey, "1");
    storage.removeItem(testKey);
    return true;
  } catch (error) {
    return false;
  }
};

// Language getters/setters
LocalStorageManager.prototype.getLanguage = function () {
  var language = this.storage.getItem(this.languageKey);

  if (language === "zh" || language === "en") {
    return language;
  }

  var browserLanguage = "";
  if (window.navigator) {
    browserLanguage = window.navigator.language ||
                      window.navigator.userLanguage || "";
  }

  return browserLanguage.toLowerCase().indexOf("zh") === 0 ? "zh" : "en";
};

LocalStorageManager.prototype.setLanguage = function (language) {
  if (language === "zh" || language === "en") {
    this.storage.setItem(this.languageKey, language);
  }
};

// Difficulty getters/setters
LocalStorageManager.prototype.getDifficulty = function () {
  var difficulty = this.storage.getItem(this.difficultyKey);

  if (difficulty === "easy" || difficulty === "normal" ||
      difficulty === "hard") {
    return difficulty;
  }

  return "normal";
};

LocalStorageManager.prototype.setDifficulty = function (difficulty) {
  if (difficulty === "easy" || difficulty === "normal" ||
      difficulty === "hard") {
    this.storage.setItem(this.difficultyKey, difficulty);
  }
};

// Best score getters/setters
LocalStorageManager.prototype.getBestScore = function (difficulty) {
  difficulty = difficulty || "normal";

  var bestScore = this.storage.getItem(this.bestScoreKey + ":" + difficulty);
  if (bestScore === null || bestScore === undefined) {
    if (difficulty === "normal") {
      bestScore = this.storage.getItem(this.bestScoreKey);
    }
  }

  return parseInt(bestScore, 10) || 0;
};

LocalStorageManager.prototype.setBestScore = function (difficulty, score) {
  difficulty = difficulty || "normal";
  this.storage.setItem(this.bestScoreKey + ":" + difficulty, score);
};

// Game state getters/setters and clearing
LocalStorageManager.prototype.getGameState = function () {
  var stateJSON = this.storage.getItem(this.gameStateKey);
  return stateJSON ? JSON.parse(stateJSON) : null;
};

LocalStorageManager.prototype.setGameState = function (gameState) {
  this.storage.setItem(this.gameStateKey, JSON.stringify(gameState));
};

LocalStorageManager.prototype.clearGameState = function () {
  this.storage.removeItem(this.gameStateKey);
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = LocalStorageManager;
}
