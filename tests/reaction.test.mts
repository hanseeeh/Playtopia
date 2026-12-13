import assert from 'node:assert/strict';
import test from 'node:test';
import { MAX_DELAY, MIN_DELAY, average, bestOf, grade, randomDelay } from '../src/games/logic/reaction.ts';

test('random delay stays within range and varies', () => {
  assert.equal(randomDelay(() => 0), MIN_DELAY);
  assert.equal(randomDelay(() => 1), MAX_DELAY);

  const delays = Array.from({ length: 2000 }, () => randomDelay());
  assert.ok(delays.every((ms) => ms >= MIN_DELAY && ms <= MAX_DELAY));
  assert.ok(new Set(delays).size > 100);
});

test('average and best', () => {
  assert.equal(average([]), null);
  assert.equal(average([200, 201]), 201);
  assert.equal(average([200, 300, 400]), 300);
  assert.equal(bestOf([]), null);
  assert.equal(bestOf([320, 210, 265]), 210);
});

test('grade boundaries', () => {
  assert.equal(grade(179).label, 'Luar biasa');
  assert.equal(grade(180).label, 'Cepat');
  assert.equal(grade(250).label, 'Bagus');
  assert.equal(grade(500).label, 'Santai');
});
