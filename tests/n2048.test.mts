import assert from 'node:assert/strict';
import test from 'node:test';
import { SIZE, hasMoves, move, slideLine } from '../src/games/logic/n2048.ts';

test('slideLine merges each tile at most once', () => {
  const cases: [number[], number[], number][] = [
    [[0, 0, 0, 0], [0, 0, 0, 0], 0],
    [[2, 0, 0, 0], [2, 0, 0, 0], 0],
    [[0, 0, 0, 2], [2, 0, 0, 0], 0],
    [[2, 2, 0, 0], [4, 0, 0, 0], 4],
    [[2, 0, 2, 0], [4, 0, 0, 0], 4],
    [[2, 2, 2, 0], [4, 2, 0, 0], 4],
    [[2, 2, 2, 2], [4, 4, 0, 0], 8],
    [[2, 2, 4, 0], [4, 4, 0, 0], 4],
    [[4, 4, 2, 2], [8, 4, 0, 0], 12],
    [[2, 4, 2, 4], [2, 4, 2, 4], 0],
    [[4, 2, 2, 4], [4, 4, 4, 0], 4],
  ];

  for (const [input, line, gained] of cases) {
    assert.deepEqual(slideLine(input), { line, gained, moved: line.some((value, i) => value !== input[i]) });
  }
});

test('a stuck board cannot move', () => {
  const board = [2, 4, 8, 16, 32, 64, 128, 256, 512, 1024, 2, 4, 8, 16, 32, 64];
  const result = move(board, 'left');

  assert.equal(result.moved, false);
  assert.deepEqual(result.board, board);
  assert.equal(hasMoves(board), false);
  assert.equal(move(board, 'up').board.length, SIZE * SIZE);
});

test('a board with twins still has moves', () => {
  assert.equal(hasMoves([2, 2, 8, 16, 32, 64, 128, 256, 512, 1024, 2, 4, 8, 16, 32, 64]), true);
  assert.equal(hasMoves([2, 4, 8, 16, 32, 64, 128, 256, 512, 1024, 2, 4, 8, 16, 32, 32]), true);
  assert.equal(hasMoves([2, 4, 8, 16, 32, 64, 128, 256, 512, 1024, 2, 4, 8, 16, 32, 4]), true);
});
