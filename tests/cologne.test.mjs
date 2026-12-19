import test from 'node:test';
import assert from 'node:assert/strict';
import { cologne } from '../src/atlas/cologne.ts';
import { chartresWithWestRose } from '../src/atlas/westRose.ts';
import { readYear, yearStops } from '../src/atlas/yearReading.ts';
import { localRanges } from '../src/atlas/localRanges.ts';
import { entryDate } from '../src/atlas/records.ts';
import { timelineKey } from '../src/atlas/timelineKey.ts';
import { campaignRows } from '../src/atlas/campaignRows.ts';
import packet from '../src/atlas/architecture-pilot.json' with { type: 'json' };

const { entries } = cologne;
test('Cologne uses the four reviewed IDs and keeps the later work off the medieval overview', () => {
  const subject = packet.subjects.find(row => row.id === cologne.id);
  assert.deepEqual(entries.map(row => row.id), subject.claims.map(row => row.id));
  assert.equal(entryDate(entries[0], 'en'), '1248 — c. 1520');
  assert.deepEqual(yearStops(entries), [1248, 1322, 1520, 1842, 1880]);
  assert.deepEqual(localRanges(entries), [[1248, 1880]]);
  const choir = readYear(entries, 1322);
  assert.equal(choir.active.role, 'consecration');
  assert.equal(entryDate(choir.active,'en'), '27 September 1322');
  assert.equal(choir.active.source.originalDate, '27. September 1322');
  assert.deepEqual(choir.context, [entries[0]]);
});

test('a sourced hiatus fills the axis while a missing record remains empty', () => {
  const pause = readYear(entries, 1600);
  assert.equal(pause.active.role, 'construction_hiatus');
  assert.equal(pause.active.dating.start.precision, 'circa');
  assert.equal(pause.previous.role, 'construction');
  assert.equal(pause.next.role, 'completion_campaign');
  assert.ok(pause.active.source.url.startsWith('https://www.koelner-dom.de/'));
  assert.ok(timelineKey(entries,false,false).includes('hiatus'));
  assert.equal(readYear(chartresWithWestRose.entries,1350).active, undefined);
  assert.ok(!timelineKey(chartresWithWestRose.entries,true,false).includes('hiatus'));
});

test('shared endpoints do not create new events and selections survive either boundary', () => {
  for (const year of [1520, 1842]) {
    const { active, context } = readYear(entries, year);
    assert.equal(context.length, 1);
    assert.equal(active.dating.kind, 'period');
    assert.equal(context[0].dating.kind, 'period');
    assert.equal(readYear(entries, year, context[0]).active, context[0]);
  }
  assert.equal(readYear(entries, 1880).active.role, 'completion_campaign');
});

test('overlapping campaigns and nearby silhouettes remain selectable at different scales', () => {
  const records = [1179, 1212, 1244, 1384, 1480].map(year => ({kind:'event', when:{year, precision:'exact'}}));
  const narrow = campaignRows(records, [1125,1540], 220);
  assert.equal(new Set([narrow.get(0),narrow.get(1),narrow.get(2)]).size, 3);
  assert.equal(campaignRows(records, [1200, 1310], 850).size, 2);
  assert.deepEqual([...campaignRows(records, [1200, 1310], 850).values()], [0,0]);
  const overlap = campaignRows([entries[0].dating, records[3]], [1300,1400], 800);
  assert.notEqual(overlap.get(0),overlap.get(1));
});
