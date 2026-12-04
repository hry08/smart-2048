var test = require("node:test");
var assert = require("node:assert");

var SpawnStrategy = require("../js/spawn_strategy.js");

function emptyBoard() {
  var board = [];
  for (var y = 0; y < 4; y++) {
    board.push([0, 0, 0, 0]);
  }
  return board;
}

function makeRandom(seed) {
  var state = seed;

  return function () {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

function randomBoard(random) {
  var values = [0, 2, 4, 8, 16, 32, 64, 128];
  var board = emptyBoard();
  var emptyCount = 0;
  var x, y;

  for (y = 0; y < 4; y++) {
    for (x = 0; x < 4; x++) {
      board[y][x] = values[Math.floor(random() * values.length)];
      if (!board[y][x]) emptyCount++;
    }
  }

  if (!emptyCount) {
    board[3][3] = 0;
  }

  return board;
}

function candidates(board) {
  var result = [];

  for (var y = 0; y < board.length; y++) {
    for (var x = 0; x < board.length; x++) {
      if (board[y][x]) continue;

      result.push({
        x: x,
        y: y,
        value: 2,
        score: SpawnStrategy.scorePlacement(board, x, y, 2)
      });
      result.push({
        x: x,
        y: y,
        value: 4,
        score: SpawnStrategy.scorePlacement(board, x, y, 4)
      });
    }
  }

  return result;
}

function isAdjacentTo(board, x, y, value) {
  var directions = [[1, 0], [-1, 0], [0, 1], [0, -1]];

  for (var i = 0; i < directions.length; i++) {
    var nextX = x + directions[i][0];
    var nextY = y + directions[i][1];

    if (nextX >= 0 && nextX < board.length &&
        nextY >= 0 && nextY < board.length &&
        board[nextY][nextX] === value) {
      return true;
    }
  }

  return false;
}

test("normal mode preserves the 90/10 value threshold", function () {
  var board = emptyBoard();

  var two = SpawnStrategy.choose(board, "normal", (function () {
    var values = [0.89, 0];
    return function () { return values.shift(); };
  })());

  var four = SpawnStrategy.choose(board, "normal", (function () {
    var values = [0.9, 0];
    return function () { return values.shift(); };
  })());

  assert.strictEqual(two.value, 2);
  assert.deepStrictEqual({ x: two.x, y: two.y }, { x: 0, y: 0 });
  assert.strictEqual(four.value, 4);
});

test("normal mode picks a uniformly random empty cell", function () {
  var board = emptyBoard();
  var spawn = SpawnStrategy.choose(board, "normal", (function () {
    var values = [0.1, 0.99];
    return function () { return values.shift(); };
  })());

  assert.deepStrictEqual({ x: spawn.x, y: spawn.y, value: spawn.value },
                         { x: 3, y: 3, value: 2 });
});

test("only 2 and 4 are generated in every difficulty", function () {
  var random = makeRandom(42);
  var difficulties = ["easy", "normal", "hard"];

  for (var i = 0; i < 60; i++) {
    var board = randomBoard(random);

    for (var j = 0; j < difficulties.length; j++) {
      var spawn = SpawnStrategy.choose(board, difficulties[j], random);

      assert.ok(spawn, "expected a spawn on a board with empty cells");
      assert.ok(spawn.value === 2 || spawn.value === 4);
      assert.strictEqual(board[spawn.y][spawn.x], 0);
    }
  }
});

test("returns null when the board is full", function () {
  var board = [
    [2, 4, 2, 4],
    [4, 2, 4, 2],
    [2, 4, 2, 4],
    [4, 2, 4, 2]
  ];

  assert.strictEqual(SpawnStrategy.choose(board, "easy"), null);
  assert.strictEqual(SpawnStrategy.choose(board, "normal"), null);
  assert.strictEqual(SpawnStrategy.choose(board, "hard"), null);
});

test("easy chooses the highest scoring placement", function () {
  var random = makeRandom(7);
  var board = randomBoard(random);
  var all = candidates(board);
  var best = Math.max.apply(null, all.map(function (item) {
    return item.score;
  }));
  var spawn = SpawnStrategy.choose(board, "easy", random);

  assert.strictEqual(
    SpawnStrategy.scorePlacement(board, spawn.x, spawn.y, spawn.value), best);
});

test("hard chooses the lowest scoring placement", function () {
  var random = makeRandom(11);
  var board = randomBoard(random);
  var all = candidates(board);
  var worst = Math.min.apply(null, all.map(function (item) {
    return item.score;
  }));
  var spawn = SpawnStrategy.choose(board, "hard", random);

  assert.strictEqual(
    SpawnStrategy.scorePlacement(board, spawn.x, spawn.y, spawn.value), worst);
});

test("easy creates an immediate merge when one is available", function () {
  var board = [
    [2, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0]
  ];
  var spawn = SpawnStrategy.choose(board, "easy", function () { return 0; });

  assert.strictEqual(spawn.value, 2);
  assert.ok(isAdjacentTo(board, spawn.x, spawn.y, 2));
});

test("hard avoids an immediate merge when possible", function () {
  var board = [
    [2, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0]
  ];
  var spawn = SpawnStrategy.choose(board, "hard", function () { return 0; });
  var createsMerge = spawn.value === 2 &&
    isAdjacentTo(board, spawn.x, spawn.y, 2);

  assert.strictEqual(createsMerge, false);
});

test("hard can fill the last cell and end the game", function () {
  var board = [
    [2, 4, 2, 4],
    [4, 2, 4, 2],
    [2, 4, 2, 4],
    [4, 2, 4, 0]
  ];

  var easy = SpawnStrategy.choose(board, "easy", function () { return 0; });
  var hard = SpawnStrategy.choose(board, "hard", function () { return 0; });

  board[3][3] = easy.value;
  var easyMoves = SpawnStrategy.countMoves(board);
  board[3][3] = hard.value;
  var hardMoves = SpawnStrategy.countMoves(board);
  board[3][3] = 0;

  assert.ok(easyMoves > 0, "easy should leave a move available");
  assert.strictEqual(hardMoves, 0, "hard should force game over");
});

test("scorePlacement does not modify the board", function () {
  var board = [
    [2, 0, 4, 0],
    [0, 8, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 16]
  ];
  var before = JSON.stringify(board);

  SpawnStrategy.scorePlacement(board, 1, 1, 2);

  assert.strictEqual(JSON.stringify(board), before);
});

test("countMoves handles empty, single-tile and blocked boards", function () {
  var empty = emptyBoard();
  var singleCorner = emptyBoard();
  var singleCenter = emptyBoard();
  var blocked = [
    [2, 4, 2, 4],
    [4, 2, 4, 2],
    [2, 4, 2, 4],
    [4, 2, 4, 2]
  ];
  var mergeable = [
    [2, 2, 4, 8],
    [4, 8, 16, 32],
    [8, 16, 32, 64],
    [16, 32, 64, 128]
  ];

  singleCorner[0][0] = 2;
  singleCenter[1][1] = 4;

  assert.strictEqual(SpawnStrategy.countMoves(empty), 0);
  assert.strictEqual(SpawnStrategy.countMoves(singleCorner), 2);
  assert.strictEqual(SpawnStrategy.countMoves(singleCenter), 4);
  assert.strictEqual(SpawnStrategy.countMoves(blocked), 0);
  assert.ok(SpawnStrategy.countMoves(mergeable) > 0);
});

test("invalid difficulties fall back to normal mode", function () {
  var board = emptyBoard();
  var spawn = SpawnStrategy.choose(board, "bogus", (function () {
    var values = [0.9, 0];
    return function () { return values.shift(); };
  })());

  assert.strictEqual(spawn.value, 4);
  assert.deepStrictEqual({ x: spawn.x, y: spawn.y }, { x: 0, y: 0 });
});
