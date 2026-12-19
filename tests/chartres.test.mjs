import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import packet from '../src/atlas/chartres-v1.json' with { type: 'json' };
import { localRanges } from '../src/atlas/localRanges.ts';
import { chartres, projectChartres } from '../src/atlas/chartres.ts';
import { chartresWithWestRose, westRose } from '../src/atlas/westRose.ts';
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

test('the pinned ARTEMIS packet projects six claims and seven dated accounts without changing IDs', () => {
  const bytes = readFileSync(new URL('../src/atlas/chartres-v1.json', import.meta.url));
  const blob = createHash('sha1').update('blob ' + bytes.length + '\0').update(bytes).digest('hex');
  assert.equal(blob, 'ce7beb89360887e19913bd573fdd7607ab6d7838');
  assert.equal(chartres.id, packet.subject.id);
  assert.deepEqual(projectChartres(structuredClone(packet)), chartres);
  assert.equal(chartres.entries.length, 6);
  const claims = new Map(chartres.entries.map(entry => [entry.claimId, entry]));
  for (const claim of packet.claims) {
    const entry = claims.get(claim.id);
    assert.equal(entry.id, claim.input_record);
    assert.equal(entry.subject, claim.subject);
    assert.equal(entry.role, claim.role);
    const accounts = [entry, ...entry.otherAccounts];
    assert.equal(accounts.length, claim.dates.length);
    claim.dates.forEach((date, i) => {
      const { source, dating } = accounts[i];
      assert.equal(source.url, date.source);
      assert.equal(source.locator, date.locator);
      if (date.date) assert.equal(source.originalDate, date.date);
      const { first, last } = describeDating(dating);
      assert.deepEqual([first, last], [date.start, date.end ?? date.start]);
    });
  }
  assert.equal(claims.get('choir-in-use').role, 'attested_in_use');
  assert.equal(entryDate(claims.get('consecration')), '17 октября 1260 года');
  assert.equal(entryDate(claims.get('north-spire')), '1506 — 1513 или 1507 — 1513');
  assert.deepEqual(localRanges(chartres.entries), [[1194, 1260], [1506, 1513]]);
  const spanning = { dating: { kind: 'period', start: { year: 1250, precision: 'exact' },
    end: { year: 1513, precision: 'exact' } } };
  assert.deepEqual(localRanges([...chartres.entries, spanning]), [[1194, 1513]]);
});

test('duplicate identities and conflicting interval ends cannot be silently collapsed', () => {
  const duplicate = structuredClone(packet);
  duplicate.claims[1].input_record = duplicate.claims[0].input_record;
  assert.throws(() => projectChartres(duplicate), /duplicate/);
  const changed = structuredClone(packet);
  changed.claims.at(-1).dates[1].end++;
  assert.throws(() => projectChartres(changed), /shared end/);
});

test('the west rose shares one sourced installation with the cathedral without replacing imported claims', () => {
  const [installation] = westRose.entries;
  assert.equal(westRose.hostId, chartres.id);
  assert.notEqual(westRose.id, chartres.id);
  assert.deepEqual(installation.dating, { kind: 'event', when: { precision: 'circa', year: 1215 } });
  assert.equal(entryDate(installation), 'около 1215');
  assert.equal(installation.source.originalDate, 'vers 1215');
  assert.equal(installation.source.locator, 'La Rose ouest');
  assert.equal(chartresWithWestRose.entries.length, chartres.entries.length + 1);
  assert.ok(chartres.entries.every((entry, index) => entry === chartresWithWestRose.entries[index]));
  assert.equal(chartresWithWestRose.entries.at(-1), installation);
  assert.deepEqual(localRanges(chartresWithWestRose.entries), localRanges(chartres.entries));
});

test('language changes preserve approximate anchors, dated events and periods of art', async () => {
  const { winchesterBible, scrovegniFrescoes } = await import('../src/atlas/art.ts');
  assert.equal(entryDate(winchesterBible.entries[0], 'en'), 'c. 1160');
  assert.equal(entryDate(westRose.entries[0], 'es'), 'hacia 1215');
  assert.equal(entryDate(scrovegniFrescoes.entries[0], 'ru'), '1303 — 1305');
  const fire = chartres.entries.find(entry => entry.source.originalDate === '1194-06-10');
  assert.equal(entryDate(fire, 'en'), '10 June 1194');
  assert.equal(entryDate(fire, 'es'), '10 de junio de 1194');
});
