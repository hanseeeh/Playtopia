export type Mark = 'X' | 'O';
export type Board = (Mark | '')[];
export type Outcome = Mark | 'draw' | null;

export const HUMAN: Mark = 'X';
export const AI: Mark = 'O';

const LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export const emptyBoard = (): Board => Array(9).fill('');

export const emptyCells = (board: Board) => board.flatMap((cell, index) => (cell ? [] : [index]));

export const winningLine = (board: Board) =>
  LINES.find(([a, b, c]) => board[a] && board[a] === board[b] && board[a] === board[c]) ?? null;

export function winner(board: Board): Outcome {
  const line = winningLine(board);
  if (line) return board[line[0]] as Mark;
  return board.every(Boolean) ? 'draw' : null;
}

export function minimax(board: Board, player: Mark, depth = 0, alpha = -Infinity, beta = Infinity) {
  const result = winner(board);
  if (result === AI) return { score: 10 - depth, move: -1 };
  if (result === HUMAN) return { score: depth - 10, move: -1 };
  if (result === 'draw') return { score: 0, move: -1 };

  const maximizing = player === AI;
  let best = { score: maximizing ? -Infinity : Infinity, move: -1 };

  for (const index of emptyCells(board)) {
    board[index] = player;
    const { score } = minimax(board, maximizing ? HUMAN : AI, depth + 1, alpha, beta);
    board[index] = '';

    if (maximizing ? score > best.score : score < best.score) best = { score, move: index };
    if (maximizing) alpha = Math.max(alpha, score);
    else beta = Math.min(beta, score);
    if (beta <= alpha) break;
  }

  return best;
}
