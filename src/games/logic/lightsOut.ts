export type Board = boolean[];

export const SIZES = [
  { size: 3, label: '3×3', scramble: 6 },
  { size: 5, label: '5×5', scramble: 14 },
  { size: 7, label: '7×7', scramble: 28 },
];

export function press(board: Board, size: number, row: number, col: number): Board {
  const next = board.slice();
  const neighbors = [
    [row, col],
    [row - 1, col],
    [row + 1, col],
    [row, col - 1],
    [row, col + 1],
  ];

  for (const [r, c] of neighbors) {
    if (r >= 0 && c >= 0 && r < size && c < size) next[r * size + c] = !next[r * size + c];
  }

  return next;
}

export const isSolved = (board: Board) => board.every((lit) => !lit);

export function scramble(size: number, presses: number, random = Math.random): Board {
  const pick = () => Math.floor(random() * size);
  let board: Board;

  do {
    board = Array<boolean>(size * size).fill(false);
    for (let i = 0; i < presses; i++) board = press(board, size, pick(), pick());
  } while (isSolved(board));

  return board;
}
