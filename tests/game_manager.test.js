var test = require("node:test");
var assert = require("node:assert");

var Tile = require("../js/tile.js");
var Grid = require("../js/grid.js");
var SpawnStrategy = require("../js/spawn_strategy.js");

global.Tile = Tile;
global.Grid = Grid;
global.SpawnStrategy = SpawnStrategy;

var GameManager = require("../js/game_manager.js");

function StubInputManager() {
  this.handlers = {};
}

StubInputManager.prototype.on = function (event, callback) {
  this.handlers[event] = callback;
};

StubInputManager.prototype.trigger = function (event, data) {
  if (this.handlers[event]) {
    this.handlers[event](data);
  }
};

function StubActuator(i18n) {
  this.i18n = i18n;
  this.last = null;
  this.continued = false;
}

StubActuator.prototype.actuate = function (grid, metadata) {
  this.grid = grid;
  this.last = metadata;
};

StubActuator.prototype.continueGame = function () {
  this.continued = true;
};

function StubStorage() {
  this.state = null;
  this.difficulty = "normal";
  this.language = "zh";
  this.bestScores = {};
}

StubStorage.prototype.getGameState = function () {
  return this.state;
};

StubStorage.prototype.setGameState = function (state) {
  this.state = state;
};

StubStorage.prototype.clearGameState = function () {
  this.state = null;
};

StubStorage.prototype.getDifficulty = function () {
  return this.difficulty;
};

StubStorage.prototype.setDifficulty = function (difficulty) {
  this.difficulty = difficulty;
};

StubStorage.prototype.getLanguage = function () {
  return this.language;
};

StubStorage.prototype.setLanguage = function (language) {
  this.language = language;
};

StubStorage.prototype.getBestScore = function (difficulty) {
  return this.bestScores[difficulty || "normal"] || 0;
};

StubStorage.prototype.setBestScore = function (difficulty, score) {
  this.bestScores[difficulty || "normal"] = score;
};

function StubI18n(storage) {
  this.storage = storage;
  this.language = storage.getLanguage();
}

StubI18n.prototype.t = function (key) {
  return key;
};

StubI18n.prototype.setLanguage = function (language) {
  this.language = language;
  this.storage.setLanguage(language);
};

StubI18n.prototype.apply = function () {};

function makeGame(storage) {
  var i18n = new StubI18n(storage);

  return new GameManager(
    4, StubInputManager, StubActuator, storage, i18n);
}

function countTiles(game) {
  var count = 0;

  game.grid.eachCell(function (x, y, tile) {
    if (tile) count++;
  });

  return count;
}

function cellsWithTile(value) {
  var cells = [];

  for (var x = 0; x < 4; x++) {
    var column = [];
    for (var y = 0; y < 4; y++) {
      column.push(null);
    }
    cells.push(column);
  }

  cells[0][0] = {
    position: { x: 0, y: 0 },
    value: value
  };

  return cells;
}

test("starts a normal game with two valid tiles", function () {
  var storage = new StubStorage();
  var game = makeGame(storage);

  assert.strictEqual(game.difficulty, "normal");
  assert.strictEqual(countTiles(game), 2);

  game.grid.eachCell(function (x, y, tile) {
    if (tile) {
      assert.ok(tile.value === 2 || tile.value === 4);
    }
  });

  assert.ok(storage.state);
  assert.strictEqual(storage.state.difficulty, "normal");
});

test("changing difficulty saves the setting " +
     "and starts a new game", function () {
  var storage = new StubStorage();
  var game = makeGame(storage);

  game.score = 32;
  game.actuate();
  assert.strictEqual(storage.getBestScore("normal"), 32);

  game.setDifficulty("hard");

  assert.strictEqual(game.difficulty, "hard");
  assert.strictEqual(storage.difficulty, "hard");
  assert.strictEqual(game.score, 0);
  assert.strictEqual(countTiles(game), 2);
  assert.strictEqual(game.actuator.last.difficulty, "hard");
  assert.strictEqual(storage.getBestScore("hard"), 0);
});

test("keeps best scores separate for each difficulty", function () {
  var storage = new StubStorage();
  var game = makeGame(storage);

  game.score = 32;
  game.actuate();

  game.setDifficulty("hard");
  game.score = 10;
  game.actuate();

  game.setDifficulty("easy");
  game.score = 5;
  game.actuate();

  assert.strictEqual(storage.getBestScore("normal"), 32);
  assert.strictEqual(storage.getBestScore("hard"), 10);
  assert.strictEqual(storage.getBestScore("easy"), 5);

  game.setDifficulty("normal");
  assert.strictEqual(game.actuator.last.bestScore, 32);
});

test("ignores a difficulty change to the current difficulty", function () {
  var storage = new StubStorage();
  var game = makeGame(storage);

  game.score = 12;
  game.setDifficulty("normal");

  assert.strictEqual(game.score, 12);
});

test("restores difficulty from a saved game", function () {
  var storage = new StubStorage();
  storage.difficulty = "hard";
  storage.state = {
    grid: {
      size: 4,
      cells: cellsWithTile(2)
    },
    score: 20,
    over: false,
    won: false,
    keepPlaying: false,
    difficulty: "easy"
  };

  var game = makeGame(storage);

  assert.strictEqual(game.difficulty, "easy");
  assert.strictEqual(storage.difficulty, "easy");
  assert.strictEqual(game.score, 20);
});

test("serializes the current difficulty", function () {
  var storage = new StubStorage();
  var game = makeGame(storage);

  game.setDifficulty("hard");

  assert.strictEqual(game.serialize().difficulty, "hard");
});

test("routes keyboard difficulty events to setDifficulty", function () {
  var storage = new StubStorage();
  var game = makeGame(storage);

  game.inputManager.trigger("difficulty", "easy");

  assert.strictEqual(game.difficulty, "easy");
  assert.strictEqual(storage.difficulty, "easy");
});

test("toggles and persists the language", function () {
  var storage = new StubStorage();
  var game = makeGame(storage);

  game.toggleLanguage();

  assert.strictEqual(game.i18n.language, "en");
  assert.strictEqual(storage.language, "en");

  game.toggleLanguage();

  assert.strictEqual(game.i18n.language, "zh");
  assert.strictEqual(storage.language, "zh");
});

test("persists keep-playing after a win", function () {
  var storage = new StubStorage();
  var game = makeGame(storage);

  game.won = true;
  game.actuate();
  assert.strictEqual(storage.state.keepPlaying, false);

  game.inputManager.trigger("keepPlaying");

  assert.strictEqual(game.keepPlaying, true);
  assert.strictEqual(storage.state.keepPlaying, true);
});
