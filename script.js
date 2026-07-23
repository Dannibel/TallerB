const rotationByResult = {
  1: { x: 0, y: 0 },
  2: { x: 0, y: -90 },
  3: { x: -90, y: 0 },
  4: { x: 90, y: 0 },
  5: { x: 0, y: 90 },
  6: { x: 0, y: 180 }
};

const dice = [
  { cube: document.querySelector('#cube-one'), currentRotationX: 0, currentRotationY: 0, result: 1 },
  { cube: document.querySelector('#cube-two'), currentRotationX: 0, currentRotationY: 0, result: 1 }
];
const horses = new Map();
const rollButton = document.querySelector('#roll-button');
const raceTrack = document.querySelector('#race-track');
const status = document.querySelector('#status');
const sumResult = document.querySelector('#sum-result');
let gameOver = false;

function pipLayout(value) {
  const layouts = {
    1: [4],
    2: [0, 8],
    3: [0, 4, 8],
    4: [0, 2, 6, 8],
    5: [0, 2, 4, 6, 8],
    6: [0, 2, 3, 5, 6, 8]
  };
  return layouts[value];
}

function createFacePips() {
  document.querySelectorAll('.face').forEach((face) => {
    const value = Number(face.dataset.value);
    pipLayout(value).forEach((pipIndex) => {
      const pip = document.createElement('span');
      pip.className = 'pip';
      pip.style.gridArea = `${Math.floor(pipIndex / 3) + 1} / ${(pipIndex % 3) + 1}`;
      face.appendChild(pip);
    });
  });
}

function createRace() {
  for (let horseNumber = 2; horseNumber <= 12; horseNumber += 1) {
    horses.set(horseNumber, { position: 0, advances: 0 });
    const lane = document.createElement('div');
    lane.className = 'lane';
    lane.dataset.horse = horseNumber;

    const label = document.createElement('span');
    label.className = 'horse-number';
    label.textContent = horseNumber;
    label.setAttribute('aria-label', `Caballo ${horseNumber}`);

    const cells = document.createElement('div');
    cells.className = 'cells';
    cells.setAttribute('aria-label', `Pista del caballo ${horseNumber}`);
    for (let cellNumber = 1; cellNumber <= 20; cellNumber += 1) {
      const cell = document.createElement('span');
      cell.className = 'cell';
      cells.appendChild(cell);
    }

    const count = document.createElement('span');
    count.className = 'horse-count';
    count.textContent = '0 avances';
    lane.append(label, cells, count);
    raceTrack.appendChild(lane);
  }
}

function rollDie(die) {
  die.result = Math.floor(Math.random() * 6) + 1;
  const targetRotation = rotationByResult[die.result];
  const xRemainder = ((die.currentRotationX % 360) + 360) % 360;
  const yRemainder = ((die.currentRotationY % 360) + 360) % 360;
  const xAdjustment = ((targetRotation.x - xRemainder + 540) % 360) - 180;
  const yAdjustment = ((targetRotation.y - yRemainder + 540) % 360) - 180;
  die.currentRotationX += 720 + xAdjustment;
  die.currentRotationY += 720 + yAdjustment;
  die.cube.style.transform = `rotateX(${die.currentRotationX}deg) rotateY(${die.currentRotationY}deg)`;
  return die.result;
}

function advanceHorse(sum) {
  const horse = horses.get(sum);
  horse.position += 1;
  horse.advances += 1;
  const lane = raceTrack.querySelector(`[data-horse="${sum}"]`);
  const cells = lane.querySelectorAll('.cell');
  const count = lane.querySelector('.horse-count');
  cells.forEach((cell, index) => cell.classList.toggle('is-occupied', index < horse.position));
  count.textContent = `${horse.advances} ${horse.advances === 1 ? 'avance' : 'avances'}`;

  if (horse.position >= 20) {
    lane.classList.add('is-winner');
    gameOver = true;
    rollButton.disabled = true;
    status.textContent = `¡Gana el caballo ${sum}! La carrera ha terminado.`;
    return;
  }
  status.textContent = `La suma ${sum} avanza una casilla. Sigue lanzando.`;
}

function finishRoll() {
  sumResult.textContent = dice[0].result + dice[1].result;
  advanceHorse(dice[0].result + dice[1].result);
  if (!gameOver) rollButton.disabled = false;
}

function rollDice() {
  if (gameOver) return;
  rollButton.disabled = true;
  sumResult.textContent = '-';
  status.textContent = 'Los dados están girando...';
  rollDie(dice[0]);
  rollDie(dice[1]);
}

dice[1].cube.addEventListener('transitionend', (event) => {
  if (event.propertyName === 'transform') finishRoll();
});
rollButton.addEventListener('click', rollDice);
createFacePips();
createRace();
