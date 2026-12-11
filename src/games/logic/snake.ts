/**
 * Logika murni Snake — tanpa canvas, tanpa React.
 *
 * Bagian tersulit game ini bukan menggambarnya, melainkan aturan tabrakan
 * saat ular sedang tumbuh. Dipisahkan ke sini supaya bisa diuji langsung.
 */

export const COLS = 21;
export const ROWS = 21;

export type Direction = 'up' | 'down' | 'left' | 'right';

export interface Point {
  x: number;
  y: number;
}

export const VECTOR: Record<Direction, Point> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

export const OPPOSITE: Record<Direction, Direction> = {
  up: 'down',
  down: 'up',
  left: 'right',
  right: 'left',
};

export interface SnakeState {
  snake: Point[];
  dir: Direction;
  lastDir: Direction;
  queue: Direction[];
  food: Point;
  alive: boolean;
  pulse: number;
}

/** Hasil satu langkah. */
export type StepResult = 'moved' | 'grew' | 'dead' | 'full';

export type Random = () => number;

/** Menaruh makanan di petak kosong acak. null kalau papan sudah penuh. */
export function placeFood(snake: Point[], random: Random = Math.random): Point | null {
  const taken = new Set(snake.map((part) => `${part.x},${part.y}`));
  const free: Point[] = [];

  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      if (!taken.has(`${x},${y}`)) free.push({ x, y });
    }
  }

  return free.length === 0 ? null : free[Math.floor(random() * free.length)];
}

export function createState(random: Random = Math.random): SnakeState {
  const midY = Math.floor(ROWS / 2);
  const snake = [
    { x: 5, y: midY },
    { x: 4, y: midY },
    { x: 3, y: midY },
  ];

  return {
    snake,
    dir: 'right',
    lastDir: 'right',
    queue: [],
    food: placeFood(snake, random) ?? { x: 0, y: 0 },
    alive: true,
    pulse: 0,
  };
}

/** Panjang awal ular, dipotong dari skor supaya skor mulai dari 0. */
export const START_LENGTH = 3;

export const scoreOf = (state: SnakeState): number => state.snake.length - START_LENGTH;

/**
 * Mendaftarkan belokan.
 *
 * Dibandingkan dengan arah TERAKHIR di antrean, bukan arah saat ini. Tanpa
 * antrean, menekan Atas lalu Kanan sangat cepat dalam satu langkah membuat
 * belokan kedua hilang.
 */
export function turn(state: SnakeState, direction: Direction): void {
  if (!state.alive) return;

  const reference = state.queue.length > 0 ? state.queue[state.queue.length - 1] : state.lastDir;
  if (direction === reference || direction === OPPOSITE[reference]) return;
  if (state.queue.length < 3) state.queue.push(direction);
}

/** Memajukan ular satu petak. Mengubah `state` di tempat. */
export function step(state: SnakeState, random: Random = Math.random): StepResult {
  if (state.queue.length > 0) state.dir = state.queue.shift() as Direction;
  state.lastDir = state.dir;

  const delta = VECTOR[state.dir];
  const head = { x: state.snake[0].x + delta.x, y: state.snake[0].y + delta.y };

  if (head.x < 0 || head.y < 0 || head.x >= COLS || head.y >= ROWS) {
    state.alive = false;
    return 'dead';
  }

  /*
   * Petak ekor boleh ditempati, karena ekor bergeser pada langkah yang sama.
   * KECUALI kalau ular sedang tumbuh: ekornya tetap di tempat, jadi petak
   * itu masih mematikan. Ini sumber bug klasik di Snake.
   */
  const willGrow = head.x === state.food.x && head.y === state.food.y;
  const body = willGrow ? state.snake : state.snake.slice(0, -1);

  if (body.some((part) => part.x === head.x && part.y === head.y)) {
    state.alive = false;
    return 'dead';
  }

  state.snake.unshift(head);

  if (!willGrow) {
    state.snake.pop();
    return 'moved';
  }

  const food = placeFood(state.snake, random);
  if (!food) {
    state.alive = false;
    return 'full';
  }

  state.food = food;
  return 'grew';
}
