var SpawnStrategy = {};

SpawnStrategy.DIFFICULTIES = ["easy", "normal", "hard"];

SpawnStrategy.isValidDifficulty = function (difficulty) {
  return SpawnStrategy.DIFFICULTIES.indexOf(difficulty) !== -1;
};

// Pick a spawn for the board. The board is a row-major matrix where 0 is
// empty. Normal mode is the original 2048 behavior; easy and hard score
// every empty cell with both values and pick the best or worst result.
SpawnStrategy.choose = function (board, difficulty, random) {
  random = random || Math.random;

  if (!SpawnStrategy.isValidDifficulty(difficulty)) {
    difficulty = "normal";
  }

  if (!board || !board.length) {
    return null;
  }

  var cells = SpawnStrategy.emptyCells(board);
  if (!cells.length) {
    return null;
  }

  if (difficulty === "normal") {
    var value = random() < 0.9 ? 2 : 4;
    var cellIndex = Math.floor(random() * cells.length);
    var cell = cells[Math.min(cellIndex, cells.length - 1)];

    return { x: cell.x, y: cell.y, value: value };
  }

  var bestScore = null;
  var tied = [];
  var preferredValue = difficulty === "easy" ? 2 : 4;
  var i, j, candidate, score;

  for (i = 0; i < cells.length; i++) {
    for (j = 0; j < 2; j++) {
      candidate = {
        x: cells[i].x,
        y: cells[i].y,
        value: j === 0 ? 2 : 4
      };

      score = SpawnStrategy.scorePlacement(
        board, candidate.x, candidate.y, candidate.value);

      candidate.score = score;

      if (bestScore === null ||
          (difficulty === "easy" ? score > bestScore : score < bestScore)) {
        bestScore = score;
        tied = [candidate];
      } else if (score === bestScore) {
        tied.push(candidate);
      }
    }
  }

  var preferred = [];
  for (i = 0; i < tied.length; i++) {
    if (tied[i].value === preferredValue) {
      preferred.push(tied[i]);
    }
  }

  var pool = preferred.length ? preferred : tied;
  var index = Math.floor(random() * pool.length);
  if (index < 0) index = 0;
  if (index >= pool.length) index = pool.length - 1;

  return {
    x: pool[index].x,
    y: pool[index].y,
    value: pool[index].value
  };
};

// Score a hypothetical spawn. Higher is better for the player.
SpawnStrategy.scorePlacement = function (board, x, y, value) {
  if (!board[y] || board[y][x]) {
    return null;
  }

  var size = board.length;
  var largest = SpawnStrategy.largestTile(board);
  var score = 0;

  board[y][x] = value;

  try {
    var pairs = SpawnStrategy.pairStats(board);
    var mergeScore = pairs.mergeScore;
    var smoothness = pairs.smoothness;

    var neighbors = SpawnStrategy.countNeighbors(board, x, y);
    var distance = SpawnStrategy.nearestSameValueDistance(board, x, y, value);
    var edge = 0;

    if (x === 0 || x === size - 1 || y === 0 || y === size - 1) {
      edge = ((x === 0 || x === size - 1) &&
              (y === 0 || y === size - 1)) ? 2 : 1;
    }

    var openLargest = 0;
    if (largest.value >= 64) {
      openLargest = SpawnStrategy.countEmptyNeighbors(
        board, largest.x, largest.y);
    }

    score = mergeScore * 10;
    score -= smoothness * 3;
    score += neighbors * 4;
    score += edge * 2;
    score += distance < 0 ? -10 : -2 * distance;
    score += openLargest * 6;
    score -= SpawnStrategy.countEmptyComponents(board) * 8;
    score += SpawnStrategy.countMoves(board) * 4;
  } finally {
    board[y][x] = 0;
  }

  return score;
};

// Sum matching-pair merge scores and neighbor rank gaps for the whole board.
SpawnStrategy.pairStats = function (board) {
  var size = board.length;
  var mergeScore = 0;
  var smoothness = 0;
  var row, col, pair;

  for (row = 0; row < size; row++) {
    for (col = 0; col < size; col++) {
      if (col + 1 < size) {
        pair = SpawnStrategy.pairScore(board[row][col], board[row][col + 1]);
        mergeScore += pair.merge;
        smoothness += pair.smoothness;
      }

      if (row + 1 < size) {
        pair = SpawnStrategy.pairScore(board[row][col], board[row + 1][col]);
        mergeScore += pair.merge;
        smoothness += pair.smoothness;
      }
    }
  }

  return { mergeScore: mergeScore, smoothness: smoothness };
};

// Score one neighboring pair. Empty cells never count as a pair.
SpawnStrategy.pairScore = function (first, second) {
  if (!first || !second) {
    return { merge: 0, smoothness: 0 };
  }

  var firstRank = SpawnStrategy.tileRank(first);
  var secondRank = SpawnStrategy.tileRank(second);

  return {
    merge: first === second ? firstRank : 0,
    smoothness: Math.abs(firstRank - secondRank)
  };
};

SpawnStrategy.emptyCells = function (board) {
  var cells = [];
  var size = board.length;
  var x, y;

  for (y = 0; y < size; y++) {
    for (x = 0; x < size; x++) {
      if (!board[y][x]) {
        cells.push({ x: x, y: y });
      }
    }
  }

  return cells;
};

SpawnStrategy.tileRank = function (value) {
  return Math.round(Math.log(value) / Math.LN2);
};

SpawnStrategy.largestTile = function (board) {
  var largest = { value: 0, x: -1, y: -1 };
  var size = board.length;
  var x, y, value;

  for (y = 0; y < size; y++) {
    for (x = 0; x < size; x++) {
      value = board[y][x];
      if (value > largest.value) {
        largest = { value: value, x: x, y: y };
      }
    }
  }

  return largest;
};

SpawnStrategy.countNeighbors = function (board, x, y) {
  var size = board.length;
  var directions = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  var count = 0;
  var i, nextX, nextY;

  for (i = 0; i < directions.length; i++) {
    nextX = x + directions[i][0];
    nextY = y + directions[i][1];

    if (nextX >= 0 && nextX < size && nextY >= 0 && nextY < size &&
        board[nextY][nextX]) {
      count++;
    }
  }

  return count;
};

SpawnStrategy.countEmptyNeighbors = function (board, x, y) {
  var size = board.length;
  var directions = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  var count = 0;
  var i, nextX, nextY;

  for (i = 0; i < directions.length; i++) {
    nextX = x + directions[i][0];
    nextY = y + directions[i][1];

    if (nextX >= 0 && nextX < size && nextY >= 0 && nextY < size &&
        !board[nextY][nextX]) {
      count++;
    }
  }

  return count;
};

SpawnStrategy.nearestSameValueDistance = function (board, x, y, value) {
  var size = board.length;
  var best = -1;
  var row, col, distance;

  for (row = 0; row < size; row++) {
    for (col = 0; col < size; col++) {
      if ((row !== y || col !== x) && board[row][col] === value) {
        distance = Math.abs(col - x) + Math.abs(row - y);
        if (best < 0 || distance < best) {
          best = distance;
        }
      }
    }
  }

  return best;
};

// Number of 4-connected empty regions. More regions mean a more fragmented
// board, which is bad for the player.
SpawnStrategy.countEmptyComponents = function (board) {
  var size = board.length;
  var visited = {};
  var components = 0;
  var x, y, key;

  for (y = 0; y < size; y++) {
    for (x = 0; x < size; x++) {
      key = y + "," + x;
      if (board[y][x] || visited[key]) {
        continue;
      }

      components++;
      SpawnStrategy.markEmptyComponent(board, visited, x, y);
    }
  }

  return components;
};

// Mark every empty cell 4-connected to (startX, startY) as visited.
SpawnStrategy.markEmptyComponent = function (board, visited, startX, startY) {
  var size = board.length;
  var directions = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  var stack = [[startX, startY]];
  var current, i, nextX, nextY, key;

  visited[startY + "," + startX] = true;

  while (stack.length) {
    current = stack.pop();

    for (i = 0; i < directions.length; i++) {
      nextX = current[0] + directions[i][0];
      nextY = current[1] + directions[i][1];
      key = nextY + "," + nextX;

      if (nextX >= 0 && nextX < size &&
          nextY >= 0 && nextY < size &&
          !board[nextY][nextX] && !visited[key]) {
        visited[key] = true;
        stack.push([nextX, nextY]);
      }
    }
  }
};

// Count how many of the four moves would change the board.
SpawnStrategy.countMoves = function (board) {
  var count = 0;
  var direction, moved;

  for (direction = 0; direction < 4; direction++) {
    moved = SpawnStrategy.moveBoard(board, direction);
    if (!SpawnStrategy.boardsEqual(board, moved)) {
      count++;
    }
  }

  return count;
};

SpawnStrategy.moveBoard = function (board, direction) {
  var size = board.length;
  var moved = [];
  var row, col, line, merged, y;

  for (row = 0; row < size; row++) {
    moved.push(board[row].slice());
  }

  // 0: up, 1: right, 2: down, 3: left
  if (direction === 1 || direction === 3) {
    for (row = 0; row < size; row++) {
      line = moved[row];
      if (direction === 1) {
        line.reverse();
      }
      merged = SpawnStrategy.mergeLine(line);
      if (direction === 1) {
        merged.reverse();
      }
      moved[row] = merged;
    }
  } else {
    for (col = 0; col < size; col++) {
      line = [];
      for (y = 0; y < size; y++) {
        line.push(moved[y][col]);
      }
      if (direction === 2) {
        line.reverse();
      }
      merged = SpawnStrategy.mergeLine(line);
      if (direction === 2) {
        merged.reverse();
      }
      for (y = 0; y < size; y++) {
        moved[y][col] = merged[y];
      }
    }
  }

  return moved;
};

SpawnStrategy.mergeLine = function (line) {
  var values = [];
  var merged = [];
  var i;

  for (i = 0; i < line.length; i++) {
    if (line[i]) {
      values.push(line[i]);
    }
  }

  for (i = 0; i < values.length; i++) {
    if (i + 1 < values.length && values[i] === values[i + 1]) {
      merged.push(values[i] * 2);
      i++;
    } else {
      merged.push(values[i]);
    }
  }

  while (merged.length < line.length) {
    merged.push(0);
  }

  return merged;
};

SpawnStrategy.boardsEqual = function (first, second) {
  var size = first.length;
  var x, y;

  for (y = 0; y < size; y++) {
    for (x = 0; x < size; x++) {
      if (first[y][x] !== second[y][x]) {
        return false;
      }
    }
  }

  return true;
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = SpawnStrategy;
}
