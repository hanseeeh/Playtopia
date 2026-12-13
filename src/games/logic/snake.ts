export const COLS = 21;
export const ROWS = 21;
export const START_LENGTH = 3;

export type Direction = 'up' | 'down' | 'left' | 'right';

export interface Point {
  x: number;
  y: number;
}

export interface SnakeState {
  snake: Point[];
  dir: Direction;
  queue: Direction[];
  food: Point;
  alive: boolean;
}

export const VECTOR: Record<Direction, Point> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const OPPOSITE: Record<Direction, Direction> = { up: 'down', down: 'up', left: 'right', right: 'left' };

const same = (a: Point, b: Point) => a.x === b.x && a.y === b.y;

export function placeFood(snake: Point[], random = Math.random): Point | null {
  const free: Point[] = [];
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      if (!snake.some((part) => same(part, { x, y }))) free.push({ x, y });
    }
  }
  return free.length === 0 ? null : free[Math.floor(random() * free.length)];
}

export function createState(): SnakeState {
  const y = Math.floor(ROWS / 2);
  const snake = [
    { x: 5, y },
    { x: 4, y },
    { x: 3, y },
  ];
  return { snake, dir: 'right', queue: [], food: placeFood(snake)!, alive: true };
}

export const scoreOf = (state: SnakeState) => state.snake.length - START_LENGTH;

export function turn(state: SnakeState, direction: Direction) {
  const previous = state.queue.at(-1) ?? state.dir;
  if (!state.alive || direction === previous || direction === OPPOSITE[previous] || state.queue.length >= 3) return;
  state.queue.push(direction);
}

export function step(state: SnakeState): 'moved' | 'grew' | 'dead' | 'full' {
  state.dir = state.queue.shift() ?? state.dir;

  const delta = VECTOR[state.dir];
  const head = { x: state.snake[0].x + delta.x, y: state.snake[0].y + delta.y };
  const grows = same(head, state.food);
  const body = grows ? state.snake : state.snake.slice(0, -1);
  const outside = head.x < 0 || head.y < 0 || head.x >= COLS || head.y >= ROWS;

  if (outside || body.some((part) => same(part, head))) {
    state.alive = false;
    return 'dead';
  }

  state.snake.unshift(head);
  if (!grows) {
    state.snake.pop();
    return 'moved';
  }

  const food = placeFood(state.snake);
  if (!food) {
    state.alive = false;
    return 'full';
  }

  state.food = food;
  return 'grew';
}
