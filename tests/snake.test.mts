import assert from 'node:assert/strict';
import test from 'node:test';
import { COLS, ROWS, createState, placeFood, scoreOf, step, turn, type Direction, type Point, type SnakeState } from '../src/games/logic/snake.ts';

const make = (snake: Point[], food: Point, dir: Direction = 'right'): SnakeState => ({
  snake: snake.map((part) => ({ ...part })),
  dir,
  queue: [],
  food,
  alive: true,
});

test('hits the wall on step 16', () => {
  const state = createState();
  state.food = { x: 0, y: 0 };
  let steps = 0;
  while (state.alive) {
    step(state);
    steps++;
  }
  assert.equal(steps, 16);
});

test('may enter the cell the tail just left', () => {
  const state = make([{ x: 2, y: 2 }, { x: 2, y: 3 }, { x: 3, y: 3 }, { x: 3, y: 2 }], { x: 10, y: 10 });
  assert.equal(step(state), 'moved');
});

test('dies when hitting its own body', () => {
  const state = make([{ x: 2, y: 2 }, { x: 2, y: 3 }, { x: 3, y: 3 }, { x: 3, y: 2 }, { x: 4, y: 2 }], { x: 10, y: 10 });
  assert.equal(step(state), 'dead');
  assert.equal(state.alive, false);
});

test('eats, grows and places new food off the body', () => {
  const state = make([{ x: 5, y: 5 }, { x: 4, y: 5 }, { x: 3, y: 5 }], { x: 6, y: 5 });
  assert.equal(step(state), 'grew');
  assert.equal(state.snake.length, 4);
  assert.equal(scoreOf(state), 1);
  assert.ok(!state.snake.some((part) => part.x === state.food.x && part.y === state.food.y));
});

test('keeps its length when not eating', () => {
  const state = make([{ x: 5, y: 5 }, { x: 4, y: 5 }, { x: 3, y: 5 }], { x: 15, y: 15 });
  step(state);
  assert.equal(state.snake.length, 3);
  assert.equal(scoreOf(state), 0);
});

test('turn rules', () => {
  const state = make([{ x: 5, y: 5 }, { x: 4, y: 5 }, { x: 3, y: 5 }], { x: 15, y: 15 });
  turn(state, 'left');
  turn(state, 'right');
  assert.deepEqual(state.queue, []);
  turn(state, 'up');
  turn(state, 'down');
  turn(state, 'left');
  assert.deepEqual(state.queue, ['up', 'left']);
});

test('no food spot on a full board', () => {
  const full: Point[] = [];
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) full.push({ x, y });
  assert.equal(placeFood(full), null);
  assert.notEqual(placeFood(full.slice(1)), null);
});
