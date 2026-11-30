import assert from 'node:assert/strict';
import test from 'node:test';
import { chartres } from '../src/atlas/chartres.ts';
import { describeDating } from '../src/domain/dating.ts';
import { entryDate } from '../src/atlas/records.ts';

test('Chartres retains the campaign boundary and separately sourced fire at its start', () => {
  const [campaign, fire] = chartres.entries;
  assert.notEqual(campaign.id, fire.id);
  assert.equal(campaign.dating.kind, 'period');
  assert.deepEqual(campaign.dating.end, { precision: 'circa', year: 1230 });
  assert.equal(fire.dating.kind, 'event');
  assert.equal(describeDating(campaign.dating).first, describeDating(fire.dating).first);
  assert.match(entryDate(campaign), /около 1230/);
  assert.equal(entryDate(fire), '10 июня 1194 года');
  for (const entry of chartres.entries) {
    assert.equal(new URL(entry.source.url).hostname, 'www.cathedrale-chartres.org');
    assert.ok(entry.source.originalDate && entry.source.locator);
  }
});

test('the west rose has its own identity and shares its installation claim with the host', async () => {
  const { westRose } = await import('../src/atlas/chartres.ts');
  assert.notEqual(westRose.id, chartres.id);
  assert.equal(westRose.artwork.hostId, chartres.id);
  const [installation] = westRose.entries;
  assert.equal(chartres.entries.find(entry => entry.id === installation.id), installation);
  assert.deepEqual(installation.dating, { kind: 'event', when: { precision: 'circa', year: 1215 } });
  assert.ok(installation.source.url && installation.source.locator);
});
