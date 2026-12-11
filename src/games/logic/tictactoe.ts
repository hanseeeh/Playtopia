/**
 * Logika murni Tic Tac Toe — tanpa DOM dan tanpa React, sehingga bisa
 * diuji langsung di Node.
 */

export type Mark = 'X' | 'O';
export type Cell = Mark | '';
export type Board = Cell[];
export type Outcome = Mark | 'draw' | null;

export const HUMAN: Mark = 'X';
export const AI: Mark = 'O';

export const LINES: ReadonlyArray<readonly [number, number, number]> = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // baris
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // kolom
  [0, 4, 8], [2, 4, 6],            // diagonal
];

export const emptyBoard = (): Board => Array<Cell>(9).fill('');

export function winner(board: Board): Outcome {
  for (const [a, b, c] of LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) return board[a] as Mark;
  }
  return board.every(Boolean) ? 'draw' : null;
}

export function winningLine(board: Board): readonly number[] | null {
  return LINES.find(([a, b, c]) => board[a] && board[a] === board[b] && board[a] === board[c]) ?? null;
}

export const emptyCells = (board: Board): number[] =>
  board.reduce<number[]>((acc, value, index) => {
    if (!value) acc.push(index);
    return acc;
  }, []);

export interface MinimaxResult {
  score: number;
  move: number;
}

/**
 * Minimax dengan alpha-beta pruning.
 *
 * `depth` ikut dihitung supaya AI memilih kemenangan tercepat dan
 * kekalahan paling lambat, bukan sekadar hasil akhir yang sama nilainya.
 */
export function minimax(
  board: Board,
  player: Mark,
  depth = 0,
  alpha = -Infinity,
  beta = Infinity,
): MinimaxResult {
  const result = winner(board);
  if (result === AI) return { score: 10 - depth, move: -1 };
  if (result === HUMAN) return { score: depth - 10, move: -1 };
  if (result === 'draw') return { score: 0, move: -1 };

  let best: MinimaxResult = { score: player === AI ? -Infinity : Infinity, move: -1 };

  for (let i = 0; i < 9; i++) {
    if (board[i]) continue;

    board[i] = player;
    const { score } = minimax(board, player === AI ? HUMAN : AI, depth + 1, alpha, beta);
    board[i] = '';

    if (player === AI) {
      if (score > best.score) best = { score, move: i };
      alpha = Math.max(alpha, score);
    } else {
      if (score < best.score) best = { score, move: i };
      beta = Math.min(beta, score);
    }

    if (beta <= alpha) break;
  }

  return best;
}
