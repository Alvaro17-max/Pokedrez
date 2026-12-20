const GLYPHS = {
  P: "♙", N: "♘", B: "♗", R: "♖", Q: "♕", K: "♔",
  p: "/static/images/bP.png", n: "/static/images/bN.png", b: "/static/images/bB.png",
  r: "/static/images/bR.png", q: "/static/images/bQ.png", k: "/static/images/bK.png",
};

const FILES = "abcdefgh";
const PROMOTION_PIECES = ["q", "r", "b", "n"];
const PIECE_NAMES = {
  P: "peón blanco", N: "caballo blanco", B: "alfil blanco",
  R: "torre blanca", Q: "dama blanca", K: "rey blanco",
  p: "peón negro", n: "caballo negro", b: "alfil negro",
  r: "torre negra", q: "dama negra", k: "rey negro",
};

const board = document.getElementById("board");
const gameId = board.dataset.gameId;
const turnStatus = document.getElementById("turn-status");
const moveStatus = document.getElementById("move-status");
const errorMessage = document.getElementById("error-message");
const promotion = document.getElementById("promotion");
const promotionPieces = document.getElementById("promotion-pieces");

let gameState = null;
let selectedSquare = null;
let pendingPromotion = null;
let loading = false;

function parseFen(fen) {
  const squares = {};
  const rows = fen.split(" ")[0].split("/");

  rows.forEach((row, rowIndex) => {
    let fileIndex = 0;
    for (const char of row) {
      if (/\d/.test(char)) {
        fileIndex += Number(char);
        continue;
      }
      squares[`${FILES[fileIndex]}${8 - rowIndex}`] = char;
      fileIndex += 1;
    }
  });

  return squares;
}

function isOwnPiece(piece) {
  if (!piece) return false;
  const whiteTurn = gameState.turn === "white";
  return whiteTurn ? piece === piece.toUpperCase() : piece === piece.toLowerCase();
}

function showError(message) {
  errorMessage.textContent = message;
  errorMessage.hidden = false;
}

function clearError() {
  errorMessage.textContent = "";
  errorMessage.hidden = true;
}

function legalTargets() {
  if (!gameState || !selectedSquare) return new Set();
  return new Set(
    gameState.legal_moves
      .filter((move) => move.startsWith(selectedSquare))
      .map((move) => move.slice(2, 4))
  );
}

function renderPiece(piece) {
  const value = GLYPHS[piece];
  const className = `piece ${piece === piece.toUpperCase() ? "white" : "black"}`;

  if (typeof value === "string" && value.startsWith("/")) {
    const img = document.createElement("img");
    img.className = className;
    img.src = value;
    img.alt = PIECE_NAMES[piece];
    img.draggable = false;
    return img;
  }

  const glyph = document.createElement("span");
  glyph.className = className;
  glyph.textContent = value;
  return glyph;
}

function renderStatus() {
  if (!gameState) return;

  if (gameState.is_checkmate) {
    const winner = gameState.turn === "white" ? "negras" : "blancas";
    turnStatus.textContent = `Jaque mate - gana ${winner}`;
  } else if (gameState.is_game_over) {
    turnStatus.textContent = "Partida terminada";
  } else if (gameState.is_check) {
    turnStatus.textContent = `Jaque - turno de ${gameState.turn === "white" ? "blancas" : "negras"}`;
  } else {
    turnStatus.textContent = `Turno de ${gameState.turn === "white" ? "blancas" : "negras"}`;
  }

  turnStatus.classList.toggle("status-danger", Boolean(gameState.is_check || gameState.is_checkmate));

  const lastMove = gameState.last_move;
  moveStatus.textContent = lastMove
    ? `Último: ${lastMove.slice(0, 2)} → ${lastMove.slice(2, 4)}`
    : "Sin movimientos";
}

function renderBoard() {
  if (!gameState) return;

  const pieces = parseFen(gameState.fen);
  const targets = legalTargets();
  const lastMove = gameState.last_move;
  board.innerHTML = "";

  for (let row = 0; row < 8; row += 1) {
    const file = FILES[row];
    for (let col = 0; col < 8; col += 1) {
      const rank = col + 1;
      const square = `${file}${rank}`;
      const piece = pieces[square];
      const cell = document.createElement("button");
      cell.type = "button";
      cell.className = `board-cell ${(row + rank) % 2 === 0 ? "light" : "dark"}`;
      cell.dataset.square = square;
      cell.disabled = loading || gameState.is_game_over;

      if (square === selectedSquare) cell.classList.add("selected");
      if (targets.has(square)) cell.classList.add("legal-target");
      if (lastMove && (square === lastMove.slice(0, 2) || square === lastMove.slice(2, 4))) {
        cell.classList.add("last-move");
      }

      const label = piece ? `${PIECE_NAMES[piece]} en ${square}` : `Casilla vacía ${square}`;
      cell.setAttribute("aria-label", label);

      if (col === 0) {
        const coordinate = document.createElement("span");
        coordinate.className = "coordinate coordinate-file";
        coordinate.textContent = file;
        cell.appendChild(coordinate);
      }
      if (row === 7) {
        const coordinate = document.createElement("span");
        coordinate.className = "coordinate coordinate-rank";
        coordinate.textContent = rank;
        cell.appendChild(coordinate);
      }
      if (piece) cell.appendChild(renderPiece(piece));

      board.appendChild(cell);
    }
  }

  renderStatus();
}

async function updateGame(url, options, errors, resetOnError = false) {
  clearError();
  loading = true;
  renderBoard();

  try {
    const response = await fetch(url, options);
    const data = await response.json();

    if (!response.ok) {
      if (resetOnError) gameState = null;
      showError(data.error || errors.request);
      return;
    }

    gameState = data;
    selectedSquare = null;
  } catch {
    if (resetOnError) gameState = null;
    showError(errors.network);
  } finally {
    loading = false;
    renderBoard();
  }
}

function loadGame() {
  return updateGame(
    `/api/games/${encodeURIComponent(gameId)}`,
    undefined,
    {
      request: "No se pudo cargar la partida",
      network: "No se pudo conectar con el servidor",
    },
    true
  );
}

function sendMove(move) {
  return updateGame(
    `/api/games/${encodeURIComponent(gameId)}/moves`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ move }),
    },
    {
      request: "Movimiento inválido",
      network: "No se pudo enviar el movimiento",
    }
  );
}

function closePromotion() {
  promotion.hidden = true;
  pendingPromotion = null;
  promotionPieces.innerHTML = "";
}

function openPromotion(moves) {
  pendingPromotion = moves[0].slice(0, 4);
  promotionPieces.innerHTML = "";

  PROMOTION_PIECES.forEach((piece) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "promotion-piece";
    button.dataset.piece = piece;
    button.appendChild(renderPiece(gameState.turn === "white" ? piece.toUpperCase() : piece));
    promotionPieces.appendChild(button);
  });

  promotion.hidden = false;
}

function handleBoardClick(event) {
  const cell = event.target.closest(".board-cell");
  if (!cell || loading || !gameState || gameState.is_game_over) return;

  const square = cell.dataset.square;

  if (selectedSquare === square) {
    selectedSquare = null;
    renderBoard();
    return;
  }

  if (selectedSquare) {
    const targets = legalTargets();
    if (targets.has(square)) {
      const moves = gameState.legal_moves.filter((move) => move.startsWith(selectedSquare + square));
      if (moves.some((move) => move.length === 5)) {
        openPromotion(moves);
      } else {
        sendMove(moves[0]);
      }
      return;
    }
  }

  const pieces = parseFen(gameState.fen);
  if (isOwnPiece(pieces[square])) {
    selectedSquare = square;
    clearError();
  } else {
    selectedSquare = null;
    showError("Elegí una de tus piezas para mover");
  }
  renderBoard();
}

board.addEventListener("click", handleBoardClick);

promotionPieces.addEventListener("click", (event) => {
  const button = event.target.closest(".promotion-piece");
  if (!button || !pendingPromotion) return;
  const move = pendingPromotion + button.dataset.piece;
  closePromotion();
  sendMove(move);
});

promotion.addEventListener("click", (event) => {
  if (event.target === promotion) closePromotion();
});

document.getElementById("reload-game").addEventListener("click", loadGame);

loadGame();
