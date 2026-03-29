const cells = document.querySelectorAll(".cell");
const statusText = document.getElementById("statusText");
const restartBtn = document.getElementById("restartBtn");
const modeSelect = document.getElementById("modeSelect");
const scoreX = document.getElementById("scoreX");
const scoreO = document.getElementById("scoreO");
const scoreDraw = document.getElementById("scoreDraw");

const winningCombinations = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

let boardState = Array(9).fill("");
let currentPlayer = "X";
let gameActive = true;
let activeWinningLine = [];
let scores = {
  X: 0,
  O: 0,
  draw: 0,
};

function renderBoard() {
  cells.forEach((cell, index) => {
    const value = boardState[index];
    cell.textContent = value;
    cell.disabled = !gameActive || value !== "";
    cell.classList.remove("x-mark", "o-mark", "winning-cell");

    if (value === "X") {
      cell.classList.add("x-mark");
    }

    if (value === "O") {
      cell.classList.add("o-mark");
    }

    if (activeWinningLine.includes(index)) {
      cell.classList.add("winning-cell");
    }
  });
}

function updateScoreboard() {
  scoreX.textContent = scores.X;
  scoreO.textContent = scores.O;
  scoreDraw.textContent = scores.draw;
}

function getWinningLine(board) {
  for (const combination of winningCombinations) {
    const [a, b, c] = combination;

    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return combination;
    }
  }

  return null;
}

function setStatus(message) {
  statusText.textContent = message;
}

function finishRound(winner, winningLine) {
  gameActive = false;
  activeWinningLine = winningLine ?? [];

  if (winner === "draw") {
    scores.draw += 1;
    setStatus("It's a draw. Start another round.");
  } else {
    scores[winner] += 1;
    setStatus(`Player ${winner} wins this round.`);
  }

  renderBoard();
  updateScoreboard();
}

function evaluateBoard() {
  const winningLine = getWinningLine(boardState);

  if (winningLine) {
    finishRound(boardState[winningLine[0]], winningLine);
    return true;
  }

  if (!boardState.includes("")) {
    finishRound("draw");
    return true;
  }

  return false;
}

function switchTurn() {
  currentPlayer = currentPlayer === "X" ? "O" : "X";
  setStatus(`Player ${currentPlayer}'s turn`);
}

function makeMove(index, player) {
  if (!gameActive || boardState[index] !== "") {
    return false;
  }

  boardState[index] = player;
  renderBoard();
  return true;
}

function minimax(board, player) {
  const winningLine = getWinningLine(board);

  if (winningLine) {
    const winner = board[winningLine[0]];
    return { score: winner === "O" ? 10 : -10 };
  }

  if (!board.includes("")) {
    return { score: 0 };
  }

  const moves = [];

  board.forEach((value, index) => {
    if (value !== "") {
      return;
    }

    const move = { index };
    board[index] = player;

    if (player === "O") {
      move.score = minimax(board, "X").score;
    } else {
      move.score = minimax(board, "O").score;
    }

    board[index] = "";
    moves.push(move);
  });

  if (player === "O") {
    return moves.reduce((bestMove, move) => (move.score > bestMove.score ? move : bestMove));
  }

  return moves.reduce((bestMove, move) => (move.score < bestMove.score ? move : bestMove));
}

function playAiTurn() {
  if (!gameActive || modeSelect.value !== "ai" || currentPlayer !== "O") {
    return;
  }

  const bestMove = minimax([...boardState], "O");

  if (bestMove.index === undefined) {
    return;
  }

  makeMove(bestMove.index, "O");

  if (!evaluateBoard()) {
    switchTurn();
  }
}

function handleCellClick(event) {
  const index = Number(event.currentTarget.dataset.cellIndex);

  if (!makeMove(index, currentPlayer)) {
    return;
  }

  if (evaluateBoard()) {
    return;
  }

  switchTurn();

  if (modeSelect.value === "ai" && currentPlayer === "O") {
    window.setTimeout(playAiTurn, 220);
  }
}

function resetBoard() {
  boardState = Array(9).fill("");
  currentPlayer = "X";
  gameActive = true;
  activeWinningLine = [];
  renderBoard();
  setStatus("Player X's turn");
}

cells.forEach((cell) => {
  cell.addEventListener("click", handleCellClick);
});

restartBtn.addEventListener("click", resetBoard);

modeSelect.addEventListener("change", () => {
  resetBoard();
});

renderBoard();
updateScoreboard();
setStatus("Player X's turn");
