/**
 * Logika murni 2048.
 *
 * Inti permainannya hanya satu fungsi: slideLine. Untuk keempat arah,
 * papan dibaca sebagai empat "baris" dengan urutan indeks berbeda, lalu
 * diproses fungsi yang sama — jauh lebih sedikit kode, dan jauh lebih
 * sedikit kemungkinan bug, dibanding menulis empat rutin terpisah.
 */

export const SIZE = 4;
export const WIN_TILE = 2048;

export type Board = number[];
export type Direction = 'up' | 'down' | 'left' | 'right';

export interface SlideResult {
  line: number[];
  gained: number;
  moved: boolean;
}

/**
 * Menggeser satu baris ke arah indeks 0 dan menggabungkan yang kembar.
 *
 * Aturan yang sering salah: satu petak hanya boleh bergabung sekali per
 * gerakan. [2,2,4] menjadi [4,4], bukan [8].
 */
export function slideLine(line: readonly number[]): SlideResult {
  const values = line.filter((value) => value !== 0);
  const out: number[] = [];
  let gained = 0;

  for (let i = 0; i < values.length; i++) {
    if (values[i] === values[i + 1]) {
      const merged = values[i] * 2;
      out.push(merged);
      gained += merged;
      i++; // lewati pasangannya
    } else {
      out.push(values[i]);
    }
  }

  while (out.length < SIZE) out.push(0);

  return { line: out, gained, moved: out.some((value, i) => value !== line[i]) };
}

/**
 * Indeks papan untuk "baris" ke-i pada arah tertentu, terurut dari petak
 * terdepan (tujuan geseran) ke belakang.
 */
export function lineIndices(direction: Direction, i: number): number[] {
  const indices: number[] = [];

  for (let j = 0; j < SIZE; j++) {
    if (direction === 'left') indices.push(i * SIZE + j);
    else if (direction === 'right') indices.push(i * SIZE + (SIZE - 1 - j));
    else if (direction === 'up') indices.push(j * SIZE + i);
    else indices.push((SIZE - 1 - j) * SIZE + i);
  }

  return indices;
}

export interface MoveResult {
  board: Board;
  gained: number;
  moved: boolean;
}

export function move(board: Board, direction: Direction): MoveResult {
  const next = board.slice();
  let gained = 0;
  let moved = false;

  for (let i = 0; i < SIZE; i++) {
    const indices = lineIndices(direction, i);
    const result = slideLine(indices.map((index) => next[index]));

    if (result.moved) moved = true;
    gained += result.gained;
    indices.forEach((index, j) => {
      next[index] = result.line[j];
    });
  }

  return { board: next, gained, moved };
}

export function hasMoves(board: Board): boolean {
  if (board.includes(0)) return true;

  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const value = board[r * SIZE + c];
      if (c + 1 < SIZE && board[r * SIZE + c + 1] === value) return true;
      if (r + 1 < SIZE && board[(r + 1) * SIZE + c] === value) return true;
    }
  }

  return false;
}

/** Menaruh satu petak baru di posisi kosong acak. 90% berupa 2, 10% berupa 4. */
export function spawn(board: Board): Board {
  const empty = board.reduce<number[]>((acc, value, index) => {
    if (value === 0) acc.push(index);
    return acc;
  }, []);

  if (empty.length === 0) return board;

  const next = board.slice();
  next[empty[Math.floor(Math.random() * empty.length)]] = Math.random() < 0.9 ? 2 : 4;
  return next;
}

export const newBoard = (): Board => spawn(spawn(Array<number>(SIZE * SIZE).fill(0)));
