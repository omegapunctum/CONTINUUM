import test from 'node:test';
import assert from 'node:assert/strict';
import { chartresWithWestRose } from '../src/atlas/westRose.ts';
import { amiens } from '../src/atlas/amiens.ts';
import { localRanges } from '../src/atlas/localRanges.ts';
import { timelineKey } from '../src/atlas/timelineKey.ts';

test('Chartres explains the folded gap, alternate starts, approximate dates and linked artwork once', () => {
  const { entries } = chartresWithWestRose;
  const keys = timelineKey(entries, localRanges(entries).length > 1, true);
  assert.deepEqual(keys, ['period', 'change', 'event', 'circa', 'end', 'disputed', 'gap', 'connector', 'selected']);
  assert.deepEqual(timelineKey([...entries].reverse(), true, true), keys);
});

test('Amiens shows only intervals and selection without a speculative hiatus', () => {
  const { entries } = amiens;
  assert.deepEqual(timelineKey(entries, localRanges(entries).length > 1, false), ['period', 'selected']);
});
