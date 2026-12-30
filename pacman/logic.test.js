const test = require('node:test');
const assert = require('node:assert/strict');
const logic = require('./logic.js');

test('la carte est rectangulaire et contient des points', () => {
  assert.equal(logic.LAYOUT.length, logic.ROWS);
  logic.LAYOUT.forEach((row) => assert.equal(row.length, logic.COLS));
  const state = logic.createGame();
  assert.ok(logic.remainingPellets(state) > 0);
  assert.equal(state.lives, 3);
});

test('tous les points sont accessibles depuis le départ', () => {
  const state = logic.createGame();
  const start = state.pacman;
  const queue = [[start.row, start.col]];
  const visited = new Set([`${start.row},${start.col}`]);
  while (queue.length > 0) {
    const [row, col] = queue.shift();
    Object.values({ Up: [-1, 0], Down: [1, 0], Left: [0, -1], Right: [0, 1] }).forEach(
      ([rowOffset, colOffset]) => {
        const nextRow = row + rowOffset;
        const nextCol = col + colOffset;
        const key = `${nextRow},${nextCol}`;
        if (logic.canEnter(state, nextRow, nextCol) && !visited.has(key)) {
          visited.add(key);
          queue.push([nextRow, nextCol]);
        }
      },
    );
  }
  state.grid.forEach((row, rowIndex) => {
    row.forEach((cell, colIndex) => {
      if (cell === '.' || cell === 'o') {
        assert.ok(visited.has(`${rowIndex},${colIndex}`), `Point inaccessible en ${rowIndex},${colIndex}`);
      }
    });
  });
});

test('Pac-Man mange un point et marque 10 points', () => {
  const state = logic.createGame();
  Object.assign(state.pacman, { row: 1, col: 1, dir: 'Right', nextDir: 'Right' });
  logic.movePacman(state);
  assert.equal(state.pacman.col, 2);
  assert.equal(state.score, 10);
  assert.equal(state.grid[1][2], ' ');
});

test('Pac-Man ne traverse pas un mur', () => {
  const state = logic.createGame();
  Object.assign(state.pacman, { row: 1, col: 1, dir: 'Up', nextDir: 'Up' });
  logic.movePacman(state);
  assert.equal(state.pacman.row, 1);
  assert.equal(state.pacman.col, 1);
});

test('Pac-Man peut changer de direction', () => {
  const state = logic.createGame();
  Object.assign(state.pacman, { row: 1, col: 1, dir: 'Right', nextDir: 'Down' });
  logic.movePacman(state);
  assert.equal(state.pacman.row, 2);
  assert.equal(state.pacman.col, 1);
  assert.equal(state.pacman.dir, 'Down');
});

test('un power pellet active le mode super Pac-Man', () => {
  const state = logic.createGame();
  Object.assign(state.pacman, { row: 3, col: 2, dir: 'Left', nextDir: 'Left' });
  logic.movePacman(state);
  assert.equal(state.score, 50);
  assert.equal(state.powerTimer, logic.POWER_TICKS);
  assert.equal(state.grid[3][1], ' ');
});

test('une collision coûte une vie et replace les personnages', () => {
  const state = logic.createGame();
  Object.assign(state.pacman, { row: 5, col: 5 });
  Object.assign(state.ghosts[0], { row: 5, col: 5 });
  assert.equal(logic.handleCollisions(state), true);
  assert.equal(state.lives, 2);
  assert.equal(state.pacman.row, 11);
  assert.equal(state.pacman.col, 7);
  assert.equal(state.ghosts[0].row, 1);
  assert.equal(state.ghosts[0].col, 3);
});

test('un fantôme mangé en mode super rapporte 200 points', () => {
  const state = logic.createGame();
  Object.assign(state.pacman, { row: 5, col: 5 });
  Object.assign(state.ghosts[0], { row: 5, col: 5 });
  state.powerTimer = 10;
  assert.equal(logic.handleCollisions(state), false);
  assert.equal(state.score, 200);
  assert.equal(state.lives, 3);
  assert.equal(state.ghosts[0].row, 1);
  assert.equal(state.ghosts[0].col, 3);
});

test('la partie est gagnée lorsqu’il ne reste aucun point', () => {
  const state = logic.createGame();
  state.grid = state.grid.map((row) => row.map(() => ' '));
  state.grid[1][2] = '.';
  Object.assign(state.pacman, { row: 1, col: 1, dir: 'Right', nextDir: 'Right' });
  logic.movePacman(state);
  assert.equal(logic.checkWin(state), true);
  assert.equal(state.status, 'won');
});
