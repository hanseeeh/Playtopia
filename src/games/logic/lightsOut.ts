/**
 * Logika murni Lights Out.
 *
 * Menekan satu lampu membalik lampu itu beserta tetangga atas, bawah,
 * kiri, dan kanannya.
 */

export type Board = boolean[];

export interface SizeConfig {
  size: number;
  label: string;
  scramble: number;
}

export const SIZES: readonly SizeConfig[] = [
  { size: 3, label: '3×3', scramble: 6 },
  { size: 5, label: '5×5', scramble: 14 },
  { size: 7, label: '7×7', scramble: 28 },
];

/** Satu tekanan penuh: lampu itu sendiri dan empat tetangganya. */
export function press(board: Board, size: number, row: number, col: number): Board {
  const next = board.slice();
  const toggle = (r: number, c: number) => {
    if (r < 0 || c < 0 || r >= size || c >= size) return;
    next[r * size + c] = !next[r * size + c];
  };

  toggle(row, col);
  toggle(row - 1, col);
  toggle(row + 1, col);
  toggle(row, col - 1);
  toggle(row, col + 1);

  return next;
}

export const isSolved = (board: Board): boolean => board.every((lamp) => !lamp);

/**
 * Mengacak papan dengan cara MENEKAN tombol acak dari posisi semua mati —
 * bukan menyalakan lampu secara acak.
 *
 * Bedanya penting: karena setiap tekanan bisa dibatalkan oleh tekanan yang
 * sama (operasinya involusi), papan hasil cara ini dijamin selalu punya
 * solusi. Menyalakan lampu secara acak tidak menjamin itu.
 */
export type Random = () => number;

export function scramble(size: number, times: number, random: Random = Math.random): Board {
  const acak = () => Math.floor(random() * size);
  let board: Board;

  do {
    board = Array<boolean>(size * size).fill(false);
    for (let i = 0; i < times; i++) {
      board = press(board, size, acak(), acak());
    }
  } while (isSolved(board));

  return board;
}
