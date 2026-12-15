import test from 'node:test';
import assert from 'node:assert/strict';
import { previewData } from '../scripts/preview-data.mjs';
import { cologne } from '../src/atlas/cologne.ts';
import { amiens } from '../src/atlas/amiens.ts';
import { withEvent, reviewMode } from '../src/atlas/proposal.ts';
import { entryDate } from '../src/atlas/records.ts';
import { readYear, yearStops } from '../src/atlas/yearReading.ts';

test('release builds exclude the unapproved record and URL parameters cannot supply data', () => {
  assert.equal(previewData({}), null);
  assert.equal(previewData({ RENDER_GIT_BRANCH: 'main', CONTINUUM_REVIEW: '1' }), null);
  assert.equal(withEvent(cologne, null), undefined);
  assert.equal(reviewMode('untrusted'), null);
  assert.equal(reviewMode('current'), 'current');
  assert.equal(reviewMode('proposed'), 'proposed');
});

test('preview distinguishes the foundation ceremony from the period without moving the rail', () => {
  const change = previewData({ RENDER_GIT_BRANCH: 'cont-007/chartres-art-integration' });
  assert.equal(withEvent(amiens, change), undefined);
  const proposed = withEvent(cologne, change);
  assert.deepEqual(yearStops(proposed), yearStops(cologne.entries));
  assert.equal(cologne.entries.length, 4);
  const event = readYear(proposed,1248);
  assert.equal(event.active.role,'foundation_stone');
  assert.equal(entryDate(event.active,'en'), '15 August 1248');
  assert.equal(event.active.source.url,'https://www.koelner-dom.de/erleben/geschichte');
  assert.deepEqual(event.context,[cologne.entries[0]]);
  assert.equal(readYear(cologne.entries,1248,event.active).active, cologne.entries[0]);
  assert.equal(readYear(proposed,1249).active,cologne.entries[0]);
  assert.equal(readYear(proposed,1600).active.role,'construction_hiatus');
  assert.throws(() => withEvent({ ...cologne, entries:proposed },change));
});
