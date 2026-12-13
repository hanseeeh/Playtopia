import assert from 'node:assert/strict';
import test from 'node:test';
import { AI, HUMAN, emptyBoard, emptyCells, minimax, winner, type Board } from '../src/games/logic/tictactoe.ts';

test('AI never loses against random moves', () => {
  for (let game = 0; game < 3000; game++) {
    const board = emptyBoard();
    let turn = HUMAN;

    while (!winner(board)) {
      const cells = emptyCells(board);
      board[turn === HUMAN ? cells[Math.floor(Math.random() * cells.length)] : minimax(board, AI).move] = turn;
      turn = turn === HUMAN ? AI : HUMAN;
    }

    assert.notEqual(winner(board), HUMAN);
  }
});

test('AI takes its own win before blocking', () => {
  const board: Board = ['X', 'X', '', 'O', 'O', '', '', '', ''];
  assert.equal(minimax(board, AI).move, 5);
});

test('AI blocks two in a row', () => {
  const board: Board = ['X', 'X', '', '', 'O', '', '', '', ''];
  assert.equal(minimax(board, AI).move, 2);
});

test('winner detects rows, diagonals, draws and unfinished boards', () => {
  assert.equal(winner(['O', 'O', 'O', 'X', 'X', '', '', '', '']), AI);
  assert.equal(winner(['X', 'O', 'O', '', 'X', '', '', '', 'X']), HUMAN);
  assert.equal(winner(['X', 'O', 'X', 'X', 'O', 'O', 'O', 'X', 'X']), 'draw');
  assert.equal(winner(emptyBoard()), null);
});
