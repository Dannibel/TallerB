// Referencias a las casillas, entradas, botones y zonas que JavaScript actualizará.
const gridCells = [...document.querySelectorAll('.grid-cell')];
const inputs = [...document.querySelectorAll('.grid-cell input')];
const saveButton = document.querySelector('#save-attempt');
const newAttemptButton = document.querySelector('#new-attempt');
const gridStatus = document.querySelector('#grid-status');
const attemptsList = document.querySelector('#attempts-list');
const attemptCount = document.querySelector('#attempt-count');
// Historial temporal de intentos guardados durante esta visita.
const attempts = [];

// Busca una casilla usando su fila y columna, estén los datos en la casilla o en su input.
function cellAt(row, col) {
  return gridCells.find((cell) => {
    const input = cell.querySelector('input');
    return (cell.dataset.row === String(row) && cell.dataset.col === String(col))
      || (input?.dataset.row === String(row) && input?.dataset.col === String(col));
  });
}

// Obtiene el valor escrito o el valor fijo de una casilla.
function valueAt(row, col) {
  const cell = cellAt(row, col);
  const input = cell?.querySelector('input');
  return input ? input.value : cell.textContent.trim();
}

// Agrupa las casillas que deben validarse: filas, columnas y diagonales.
function groupCells() {
  const groups = [];
  for (let row = 1; row <= 4; row += 1) {
    groups.push({ name: `fila ${row}`, cells: Array.from({ length: 4 }, (_, index) => cellAt(row, index + 1)) });
  }
  for (let col = 1; col <= 4; col += 1) {
    groups.push({ name: `columna ${col}`, cells: Array.from({ length: 4 }, (_, index) => cellAt(index + 1, col)) });
  }
  groups.push({ name: 'diagonal principal', cells: Array.from({ length: 4 }, (_, index) => cellAt(index + 1, index + 1)) });
  groups.push({ name: 'diagonal secundaria', cells: Array.from({ length: 4 }, (_, index) => cellAt(index + 1, 4 - index)) });
  return groups;
}

// Marca una línea como repetida o completa y devuelve su estado.
function markGroup(group, errors, completeGroups) {
  const values = group.cells.map((cell) => cell.querySelector('input')?.value || cell.textContent.trim());
  const filled = values.every(Boolean);
  const repeated = values.some((value, index) => value && values.indexOf(value) !== index);
  if (repeated) {
    group.cells.forEach((cell) => {
      const value = cell.querySelector('input')?.value || cell.textContent.trim();
      if (value && values.filter((item) => item === value).length > 1) errors.add(cell);
    });
  } else if (filled) {
    group.cells.forEach((cell) => completeGroups.add(cell));
  }
  return { filled, repeated };
}

// Valida todo el tablero y actualiza colores, mensaje y botón de guardado.
function validateGrid() {
  gridCells.forEach((cell) => cell.classList.remove('is-error', 'is-valid'));
  const errors = new Set();
  const completeGroups = new Set();
  const groups = groupCells();
  const results = groups.map((group) => markGroup(group, errors, completeGroups));
  errors.forEach((cell) => cell.classList.add('is-error'));
  completeGroups.forEach((cell) => {
    if (!errors.has(cell)) cell.classList.add('is-valid');
  });

  const allFilled = inputs.every((input) => input.value);
  const hasErrors = errors.size > 0;
  const ready = allFilled && !hasErrors;
  saveButton.disabled = !ready;
  gridStatus.className = 'grid-status';
  if (hasErrors) {
    gridStatus.textContent = 'Hay números repetidos en rojo. Revisa esas líneas.';
    gridStatus.classList.add('is-error');
  } else if (ready) {
    gridStatus.textContent = '¡Tablero completo y sin repeticiones! Ya puedes guardar el intento.';
    gridStatus.classList.add('is-ready');
  } else {
    const completeCount = results.filter((result) => result.filled && !result.repeated).length;
    gridStatus.textContent = completeCount ? `${completeCount} líneas completas. Aún faltan casillas por llenar.` : 'Cada casilla espera un número del 1 al 4.';
  }
  return ready;
}

// Dibuja en la tabla todos los intentos registrados.
function renderAttempts() {
  if (!attempts.length) return;
  attemptsList.innerHTML = attempts.map((attempt, index) => `<tr><td>${index + 1}</td><td>${attempt.x}</td><td>${attempt.y}</td><td>${attempt.sum}</td></tr>`).join('');
  attemptCount.textContent = `${attempts.length} ${attempts.length === 1 ? 'intento' : 'intentos'}`;
}

// Guarda X, Y y su suma cuando el tablero pasó la validación.
function saveAttempt() {
  if (!validateGrid()) return;
  const x = Number(valueAt(3, 4));
  const y = Number(valueAt(4, 4));
  attempts.push({ x, y, sum: x + y });
  renderAttempts();
  gridStatus.textContent = `Intento guardado: X=${x}, Y=${y} y X+Y=${x + y}.`;
  gridStatus.className = 'grid-status is-ready';
}

// Limpia solo las entradas editables y conserva las casillas fijas y el historial.
function clearEditableCells() {
  inputs.forEach((input) => { input.value = ''; });
  validateGrid();
  inputs[0].focus();
}

// Filtra cada entrada para aceptar únicamente un dígito del 1 al 4.
inputs.forEach((input) => {
  input.addEventListener('input', () => {
    input.value = input.value.replace(/[^1-4]/g, '').slice(0, 1);
    validateGrid();
  });
});
// Conecta los botones con sus acciones y valida el tablero al cargar la página.
saveButton.addEventListener('click', saveAttempt);
newAttemptButton.addEventListener('click', clearEditableCells);
validateGrid();
