import assert from 'node:assert/strict';
import test from 'node:test';
import { SIZES, isSolved, press, scramble, type Board } from '../src/games/logic/lightsOut.ts';

const empty = (size: number): Board => Array(size * size).fill(false);
const litIndices = (board: Board) => board.flatMap((on, index) => (on ? [index] : []));

function solvable(board: Board, size: number) {
  for (let mask = 0; mask < 1 << size; mask++) {
    let next = board.slice();
    for (let c = 0; c < size; c++) if (mask & (1 << c)) next = press(next, size, 0, c);
    for (let r = 1; r < size; r++) {
      for (let c = 0; c < size; c++) if (next[(r - 1) * size + c]) next = press(next, size, r, c);
    }
    if (isSolved(next)) return true;
  }
  return false;
}

test('a press flips a cross', () => {
  assert.deepEqual(litIndices(press(empty(5), 5, 2, 2)), [7, 11, 12, 13, 17]);
});

test('a corner press flips three lights', () => {
  assert.equal(litIndices(press(empty(5), 5, 0, 0)).length, 3);
});

test('pressing twice cancels out', () => {
  assert.ok(isSolved(press(press(empty(5), 5, 1, 3), 5, 1, 3)));
});

test('scrambled boards are unsolved but solvable', () => {
  for (const { size, scramble: presses } of SIZES) {
    for (let i = 0; i < 40; i++) {
      const board = scramble(size, presses);
      assert.ok(!isSolved(board));
      assert.ok(solvable(board, size));
    }
  }
});
