export const SIZE = 4;
export const WIN_TILE = 2048;

export type Board = number[];
export type Direction = 'up' | 'down' | 'left' | 'right';

export function slideLine(line: readonly number[]) {
  const values = line.filter((value) => value !== 0);
  const out: number[] = [];
  let gained = 0;

  for (let i = 0; i < values.length; i++) {
    if (values[i] === values[i + 1]) {
      out.push(values[i] * 2);
      gained += values[i] * 2;
      i++;
    } else {
      out.push(values[i]);
    }
  }

  while (out.length < SIZE) out.push(0);

  return { line: out, gained, moved: out.some((value, i) => value !== line[i]) };
}

function lineIndices(direction: Direction, i: number) {
  return Array.from({ length: SIZE }, (_, j) => {
    if (direction === 'left') return i * SIZE + j;
    if (direction === 'right') return i * SIZE + SIZE - 1 - j;
    if (direction === 'up') return j * SIZE + i;
    return (SIZE - 1 - j) * SIZE + i;
  });
}

export function move(board: Board, direction: Direction) {
  const next = board.slice();
  let gained = 0;
  let moved = false;

  for (let i = 0; i < SIZE; i++) {
    const indices = lineIndices(direction, i);
    const result = slideLine(indices.map((index) => next[index]));
    indices.forEach((index, j) => (next[index] = result.line[j]));
    gained += result.gained;
    moved ||= result.moved;
  }

  return { board: next, gained, moved };
}

export function hasMoves(board: Board) {
  return board.some((value, index) => {
    const right = index % SIZE < SIZE - 1 ? board[index + 1] : undefined;
    const below = board[index + SIZE];
    return value === 0 || value === right || value === below;
  });
}

export function spawn(board: Board): Board {
  const empty = board.flatMap((value, index) => (value === 0 ? [index] : []));
  if (empty.length === 0) return board;

  const next = board.slice();
  next[empty[Math.floor(Math.random() * empty.length)]] = Math.random() < 0.9 ? 2 : 4;
  return next;
}

export const newBoard = () => spawn(spawn(Array<number>(SIZE * SIZE).fill(0)));
