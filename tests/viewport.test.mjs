import test from 'node:test';
import assert from 'node:assert/strict';
import { navigate, rulerYears } from '../src/domain/viewport.ts';

test('zoom preserves the year under an off-center pointer', () => {
  const range = [-4, 6];
  const next = navigate(range, [-8, 10], .5, .2);
  assert.deepEqual(next, [-3, 2]);
  assert.equal(next[0] + .2 * (next[1] - next[0]), -2);
});

test('panning stops at the edge without shrinking the range; zoom has limits', () => {
  assert.deepEqual(navigate([-4, 6], [-8, 10], 1, .5, 100), [0, 10]);
  assert.deepEqual(navigate([-4, 6], [-8, 10], 1, .5, -100), [-8, 2]);
  assert.deepEqual(navigate([-4, 6], [-8, 10], 10, .5), [-8, 10]);
  assert.deepEqual(navigate([-4, 6], [-8, 10], .001, .5), [0, 2]);
});

test('repeated zoom keeps an event exactly at the final boundary visible', () => {
  let range = [-4, 6];
  for (let index = 0; index < 5; index++) range = navigate(range, [-8, 10], 1 / 1.5, .5);
  assert.deepEqual(range, [0, 2]);
});

test('fractional edges produce whole-year ticks that thin on narrow screens', () => {
  const wide = rulerYears([-3.2, 5.1], 800);
  const narrow = rulerYears([-3.2, 5.1], 240);
  assert.ok(wide.includes(0) && narrow.length < wide.length);
  assert.ok([...wide, ...narrow].every(year => Number.isInteger(year) && year >= -3.2 && year <= 5.1));
});
