const PacmanLogic = (() => {
  const LAYOUT = [
    '###############',
    '#.............#',
    '#.###.###.###.#',
    '#o...........o#',
    '#.###.#.#.###.#',
    '#.....#.#.....#',
    '###.###.###.###',
    '#.....#.#.....#',
    '#.###.#.#.###.#',
    '#o...........o#',
    '#.###.###.###.#',
    '#.............#',
    '###############',
  ];
  const DIRECTIONS = {
    Up: { row: -1, col: 0, opposite: 'Down' },
    Down: { row: 1, col: 0, opposite: 'Up' },
    Left: { row: 0, col: -1, opposite: 'Right' },
    Right: { row: 0, col: 1, opposite: 'Left' },
  };
  const PACMAN_START = { row: 11, col: 7 };
  const GHOST_STARTS = [
    { row: 1, col: 3, color: '#ff5555', name: 'Rouge' },
    { row: 1, col: 7, color: '#ffb8ff', name: 'Rose' },
    { row: 1, col: 11, color: '#55ddff', name: 'Cyan' },
    { row: 3, col: 7, color: '#ffb347', name: 'Orange' },
  ];
  const POWER_TICKS = 24;
  const ROWS = LAYOUT.length;
  const COLS = LAYOUT[0].length;

  function createGame() {
    const grid = LAYOUT.map((row) => row.split(''));
    const ghosts = GHOST_STARTS.map((start, id) => ({ ...start, id, dir: 'Left' }));
    grid[PACMAN_START.row][PACMAN_START.col] = ' ';
    ghosts.forEach((ghost) => {
      grid[ghost.row][ghost.col] = ' ';
    });
    return {
      grid,
      pacman: { ...PACMAN_START, dir: 'Left', nextDir: 'Left' },
      ghosts,
      score: 0,
      lives: 3,
      status: 'playing',
      powerTimer: 0,
      tick: 0,
    };
  }

  function resetPositions(state) {
    Object.assign(state.pacman, PACMAN_START, { dir: 'Left', nextDir: 'Left' });
    state.ghosts.forEach((ghost, id) => {
      const start = GHOST_STARTS[id];
      Object.assign(ghost, { row: start.row, col: start.col, dir: 'Left' });
    });
    state.powerTimer = 0;
  }

  function canEnter(state, row, col) {
    if (row < 0 || row >= ROWS || col < 0 || col >= COLS) {
      return false;
    }
    return state.grid[row][col] !== '#';
  }

  function setDirection(state, direction) {
    if (DIRECTIONS[direction]) {
      state.pacman.nextDir = direction;
    }
  }

  function movePacman(state) {
    const pacman = state.pacman;
    const next = DIRECTIONS[pacman.nextDir];
    if (next && canEnter(state, pacman.row + next.row, pacman.col + next.col)) {
      pacman.dir = pacman.nextDir;
    }
    const direction = DIRECTIONS[pacman.dir];
    const row = pacman.row + direction.row;
    const col = pacman.col + direction.col;
    if (!canEnter(state, row, col)) {
      return;
    }
    pacman.row = row;
    pacman.col = col;
    const cell = state.grid[row][col];
    if (cell === '.') {
      state.score += 10;
      state.grid[row][col] = ' ';
    } else if (cell === 'o') {
      state.score += 50;
      state.grid[row][col] = ' ';
      state.powerTimer = POWER_TICKS;
    }
  }

  function remainingPellets(state) {
    return state.grid.reduce(
      (total, row) => total + row.filter((cell) => cell === '.' || cell === 'o').length,
      0,
    );
  }

  function checkWin(state) {
    if (remainingPellets(state) === 0) {
      state.status = 'won';
      return true;
    }
    return false;
  }

  function chooseGhostDirection(state, ghost) {
    const order = ['Up', 'Left', 'Down', 'Right'];
    const options = order.filter((name) => {
      const direction = DIRECTIONS[name];
      return canEnter(state, ghost.row + direction.row, ghost.col + direction.col);
    });
    if (options.length === 0) {
      return ghost.dir;
    }
    const current = DIRECTIONS[ghost.dir];
    const forward = options.filter((name) => name !== current.opposite);
    const choices = forward.length > 0 ? forward : options;
    choices.sort((a, b) => {
      const first = DIRECTIONS[a];
      const second = DIRECTIONS[b];
      const distanceA = Math.abs(ghost.row + first.row - state.pacman.row)
        + Math.abs(ghost.col + first.col - state.pacman.col);
      const distanceB = Math.abs(ghost.row + second.row - state.pacman.row)
        + Math.abs(ghost.col + second.col - state.pacman.col);
      return state.powerTimer > 0 ? distanceB - distanceA : distanceA - distanceB;
    });
    return choices[0];
  }

  function moveGhosts(state) {
    state.ghosts.forEach((ghost) => {
      ghost.dir = chooseGhostDirection(state, ghost);
      const direction = DIRECTIONS[ghost.dir];
      ghost.row += direction.row;
      ghost.col += direction.col;
    });
  }

  function handleCollisions(state) {
    for (const ghost of state.ghosts) {
      if (ghost.row !== state.pacman.row || ghost.col !== state.pacman.col) {
        continue;
      }
      if (state.powerTimer > 0) {
        state.score += 200;
        const start = GHOST_STARTS[ghost.id];
        Object.assign(ghost, { row: start.row, col: start.col, dir: 'Left' });
        continue;
      }
      state.lives -= 1;
      state.powerTimer = 0;
      if (state.lives <= 0) {
        state.status = 'lost';
      } else {
        resetPositions(state);
      }
      return true;
    }
    return false;
  }

  function tick(state) {
    if (state.status !== 'playing') {
      return state;
    }
    state.tick += 1;
    if (state.powerTimer > 0) {
      state.powerTimer -= 1;
    }
    movePacman(state);
    if (handleCollisions(state) || checkWin(state)) {
      return state;
    }
    moveGhosts(state);
    handleCollisions(state);
    return state;
  }

  return {
    LAYOUT,
    ROWS,
    COLS,
    POWER_TICKS,
    createGame,
    setDirection,
    movePacman,
    moveGhosts,
    handleCollisions,
    checkWin,
    remainingPellets,
    canEnter,
    tick,
  };
})();

if (typeof module !== 'undefined' && module.exports) {
  module.exports = PacmanLogic;
}
