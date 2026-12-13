import test from 'node:test';
import assert from 'node:assert/strict';
import { readYear, yearStops, parseYear } from '../src/atlas/yearReading.ts';
import { chartresWithWestRose, westRose } from '../src/atlas/westRose.ts';
import { chapel, chapelOverview } from '../src/atlas/cambridge.ts';
import { entryDate } from '../src/atlas/records.ts';
import { timelineKey } from '../src/atlas/timelineKey.ts';

const { entries } = chartresWithWestRose;

test('1221 is choir use inside the rebuilding span, with a separate approximate rose record', () => {
  const reading = readYear(entries, 1221);
  assert.equal(reading.active.role, 'attested_in_use');
  assert.equal(reading.active.source.locator, '1221');
  assert.deepEqual(reading.context.map(e => e.claimId), ['gothic-rebuild']);
  assert.equal(reading.previous, westRose.entries[0]);
  assert.equal(entryDate(reading.previous, 'en'), 'c. 1215');
  assert.equal(readYear(entries, 1222).active.claimId, 'gothic-rebuild');
  assert.equal(readYear(entries, 1230).active.dating.end.precision, 'circa');
});

test('same-year records remain independently selectable without inventing events', () => {
  const fire = readYear(entries, 1194);
  assert.equal(fire.active.claimId, 'fire');
  assert.equal(readYear(entries, 1194, fire.context[0]).active.claimId, 'gothic-rebuild');
  assert.equal(readYear(entries, 1221, fire.active).active.claimId, 'choir-in-use');
  assert.equal(readYear(entries, 1221, fire.context[0]).active.claimId, 'gothic-rebuild');
});

test('a folded gap is empty and both disputed starts remain addressable', () => {
  const gap = readYear(entries, 1350);
  assert.equal(gap.active, undefined);
  assert.equal(gap.previous.claimId, 'consecration');
  assert.equal(gap.next.claimId, 'north-spire');
  assert.deepEqual(yearStops(entries), [1194, 1215, 1221, 1230, 1245, 1250, 1260, 1506, 1507, 1513]);
  for (const year of [1506, 1507]) assert.equal(readYear(entries, year).active.otherAccounts.length, 1);
});

test('query years are bounded and cannot introduce false precision', () => {
  const stops = yearStops(entries);
  for (const value of ['1193', '1514', '1221.1', '1230x', null, '']) assert.equal(parseYear(value, stops), undefined);
  for (const value of [1194, 1221, 1350, 1513]) assert.equal(parseYear(String(value), stops), value);
});

test('Cambridge distinguishes reduced activity from a gap and a by-date from an exact day', () => {
  assert.equal(entryDate(chapelOverview, 'en'), '1446 — by 1515');
  assert.equal(entryDate(chapelOverview, 'ru'), '1446 — к 1515');
  assert.equal(entryDate(chapelOverview, 'es'), '1446 — para 1515');
  assert.equal(entryDate(readYear(chapel.entries, 1446).active, 'en'), '25 July 1446');
  assert.equal(readYear(chapel.entries, 1470).active.role, 'slowdown');
  assert.equal(readYear(chapel.entries, 1490).active, undefined);
  assert.equal(readYear(chapel.entries, 1512).active.role, 'attested_by');
  assert.equal(readYear(chapel.entries, 1515).active.dating.end.precision, 'by');
  assert.deepEqual(timelineKey(chapel.entries, false, false, true),
    ['period', 'event', 'by', 'attested', 'slow', 'cursor', 'selected']);
  assert.ok(chapel.entries.every(e => e.source.url === chapelOverview.source.url && e.source.locator));
});

test('Canterbury retains four source rows and separates an alternate start from the tower span', async () => {
  const { canterbury } = await import('../src/atlas/canterbury.ts');
  const records = canterbury.entries;
  assert.equal(new Set(records.map(e => e.evidenceGroup ?? e.id)).size, 4);
  assert.equal(readYear(records, 1174).active.dating.kind, 'event');
  assert.equal(readYear(records, 1175).active.dating.kind, 'period');
  assert.equal(readYear(records, 1270).active, undefined);
  const a = readYear(records, 1491);
  const b = readYear(records, 1494);
  assert.equal(a.active.dating.kind, 'window');
  assert.equal(a.active.dating.latest, 1492);
  assert.equal(a.active.dating.end, undefined);
  assert.equal(b.active.dating.end.year, 1503);
  assert.equal(b.alternative, a.active);
  assert.equal(a.alternative, b.active);
  assert.notEqual(a.active.source.url, b.active.source.url);
  assert.equal(readYear(records, 1493).active, undefined);
});
