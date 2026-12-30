const canvas = document.getElementById('game');
const context = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const livesElement = document.getElementById('lives');
const messageElement = document.getElementById('message');
const cellSize = 32;
const angles = {
  Right: 0,
  Down: Math.PI / 2,
  Left: Math.PI,
  Up: -Math.PI / 2,
};
let state = PacmanLogic.createGame();
canvas.width = PacmanLogic.COLS * cellSize;
canvas.height = PacmanLogic.ROWS * cellSize;

function drawMaze() {
  state.grid.forEach((row, rowIndex) => {
    row.forEach((cell, colIndex) => {
      const x = colIndex * cellSize;
      const y = rowIndex * cellSize;
      if (cell === '#') {
        context.fillStyle = '#1746a2';
        context.fillRect(x + 2, y + 2, cellSize - 4, cellSize - 4);
        context.fillStyle = '#2462d4';
        context.fillRect(x + 5, y + 5, cellSize - 10, cellSize - 10);
      } else if (cell === '.') {
        context.fillStyle = '#ffd97a';
        context.beginPath();
        context.arc(x + cellSize / 2, y + cellSize / 2, 3, 0, Math.PI * 2);
        context.fill();
      } else if (cell === 'o') {
        context.globalAlpha = state.tick % 8 < 4 ? 1 : 0.35;
        context.fillStyle = '#ffe14d';
        context.beginPath();
        context.arc(x + cellSize / 2, y + cellSize / 2, 8, 0, Math.PI * 2);
        context.fill();
        context.globalAlpha = 1;
      }
    });
  });
}

function drawPacman() {
  const pacman = state.pacman;
  const x = (pacman.col + 0.5) * cellSize;
  const y = (pacman.row + 0.5) * cellSize;
  const angle = angles[pacman.dir];
  const mouth = state.tick % 4 < 2 ? Math.PI / 5 : Math.PI / 12;
  context.fillStyle = '#ffe14d';
  context.beginPath();
  context.moveTo(x, y);
  context.arc(x, y, cellSize * 0.42, angle + mouth, angle + Math.PI * 2 - mouth);
  context.closePath();
  context.fill();
}

function drawGhost(ghost) {
  const x = (ghost.col + 0.5) * cellSize;
  const y = (ghost.row + 0.5) * cellSize;
  const radius = cellSize * 0.38;
  context.fillStyle = state.powerTimer > 0 ? '#3155d9' : ghost.color;
  context.beginPath();
  context.arc(x, y, radius, Math.PI, 0);
  context.lineTo(x + radius, y + radius);
  context.lineTo(x + radius / 2, y + radius * 0.7);
  context.lineTo(x, y + radius);
  context.lineTo(x - radius / 2, y + radius * 0.7);
  context.lineTo(x - radius, y + radius);
  context.closePath();
  context.fill();
  context.fillStyle = '#ffffff';
  [-6, 6].forEach((offset) => {
    context.beginPath();
    context.arc(x + offset, y - 4, 4, 0, Math.PI * 2);
    context.fill();
  });
  context.fillStyle = '#17245a';
  [-5, 7].forEach((offset) => {
    context.beginPath();
    context.arc(x + offset, y - 3, 2, 0, Math.PI * 2);
    context.fill();
  });
}

function drawOverlay() {
  if (state.status === 'playing') {
    return;
  }
  context.fillStyle = 'rgba(0, 0, 0, 0.72)';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = '#ffffff';
  context.font = 'bold 28px sans-serif';
  context.textAlign = 'center';
  context.fillText(
    state.status === 'won' ? 'Tu as gagné !' : 'Partie terminée',
    canvas.width / 2,
    canvas.height / 2,
  );
}

function render() {
  context.fillStyle = '#050510';
  context.fillRect(0, 0, canvas.width, canvas.height);
  drawMaze();
  state.ghosts.forEach(drawGhost);
  drawPacman();
  drawOverlay();
  scoreElement.textContent = state.score;
  livesElement.textContent = state.lives;
  if (state.status === 'won') {
    messageElement.textContent = 'Bravo, tous les points ont été mangés !';
  } else if (state.status === 'lost') {
    messageElement.textContent = 'Plus de vies. Clique sur Rejouer.';
  } else if (state.powerTimer > 0) {
    messageElement.textContent = 'Super Pac-Man actif !';
  } else {
    messageElement.textContent = '';
  }
}

function restart() {
  state = PacmanLogic.createGame();
  render();
}

const keys = {
  arrowup: 'Up',
  z: 'Up',
  w: 'Up',
  arrowdown: 'Down',
  s: 'Down',
  arrowleft: 'Left',
  q: 'Left',
  a: 'Left',
  arrowright: 'Right',
  d: 'Right',
};

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (keys[key]) {
    event.preventDefault();
    PacmanLogic.setDirection(state, keys[key]);
  }
  if ((key === ' ' || key === 'enter') && state.status !== 'playing') {
    event.preventDefault();
    restart();
  }
});

document.querySelectorAll('[data-direction]').forEach((button) => {
  button.addEventListener('click', () => {
    PacmanLogic.setDirection(state, button.dataset.direction);
  });
});

document.getElementById('restart').addEventListener('click', restart);
setInterval(() => {
  PacmanLogic.tick(state);
  render();
}, 140);
render();
