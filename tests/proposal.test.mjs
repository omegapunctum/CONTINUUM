import test from 'node:test';
import assert from 'node:assert/strict';
import { previewData } from '../scripts/preview-data.mjs';
import { cologne } from '../src/atlas/cologne.ts';
import { amiens } from '../src/atlas/amiens.ts';
import { withEvents, reviewMode } from '../src/atlas/proposal.ts';
import { entryDate } from '../src/atlas/records.ts';
import { readYear, yearStops } from '../src/atlas/yearReading.ts';

test('release builds exclude the unapproved record and URL parameters cannot supply data', () => {
  assert.equal(previewData({}), null);
  assert.equal(previewData({ RENDER_GIT_BRANCH: 'main', CONTINUUM_REVIEW: '1' }), null);
  assert.equal(withEvents(cologne, null), undefined);
  assert.equal(reviewMode('untrusted'), null);
  assert.equal(reviewMode('current'), 'current');
  assert.equal(reviewMode('proposed'), 'proposed');
});

test('preview distinguishes the foundation ceremony from the period without moving the rail', () => {
  const change = previewData({ RENDER_GIT_BRANCH: 'cont-007/chartres-art-integration' });
  assert.equal(withEvents(amiens, [change[0]]), undefined);
  const proposed = withEvents(cologne, change);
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
  assert.throws(() => withEvents({ ...cologne, entries:proposed },change));
});

test('Amiens review can start before the existing axis and does not inherit Cologne',()=>{
  const changes = previewData({CONTINUUM_REVIEW:'1'});
  const proposed = withEvents(amiens,changes);
  assert.equal(proposed[0],amiens.entries[0]);
  assert.equal(yearStops(proposed)[0],1218);
  assert.equal(readYear(amiens.entries,1218).active,undefined);
  assert.equal(readYear(proposed,1218).active.role,'fire');
  assert.equal(readYear(proposed,1248).active.role,'construction');
  assert.equal(readYear(proposed,1219).active,undefined);
  assert.equal(readYear(proposed,1220).active,amiens.entries[0]);
  assert.throws(()=>withEvents(amiens,[...changes,...changes]));
});

test('the preview snapshot covers the pilot and both additions exactly once', async () => {
  const { inventoryData } = await import('../scripts/preview-data.mjs');
  const changes = previewData({ CONTINUUM_REVIEW:'1' });
  const { subjects, baseline } = inventoryData(changes);
  assert.equal(subjects.length,40);
  assert.equal(new Set(subjects.flatMap(s => s.entries.map(e => e.id))).size,128);
  for (const subject of baseline) {
    const expected = [...subject.claims,...changes.filter(a => a.subject_id === subject.id).map(a => a.claim)];
    const rows = subjects.find(s => s.id === subject.id).entries;
    assert.equal(rows.length,expected.length);
    for (const claim of expected) {
      const row = rows.find(e => e.id === claim.id);
      assert.deepEqual([row.kind,row.start,row.end,row.from,row.to,row.url],
        [claim.kind,claim.start,claim.end ?? null,claim.start_precision,claim.end_precision ?? null,claim.source.url]);
    }
  }
  assert.throws(() => inventoryData([{...changes[0],claim:{...changes[0].claim,start:1200}}]));
});

test('editorial summaries retain separate scopes, sources and timeline dates', async () => {
  const { inventoryData, checkReviews } = await import('../scripts/preview-data.mjs');
  const { subjects, reviews } = inventoryData(previewData({ CONTINUUM_REVIEW:'1' }));
  assert.equal(reviews.length,18);
  const pairs = reviews.filter(r=>!r.group).map(r => {
    const entry = subjects.find(o => o.id === r.subject).entries.find(e => e.id === r.entry);
    return [r.start, r.end, entry.start, entry.end, entry.to];
  });
  assert.deepEqual(pairs, [
    [1194,1260,1194,1230,'Около'], [1248,1473,1248,1520,'Около'],
    [118,125,118,125,'Точно'], [72,82,72,82,'Точно'],
  ]);
  for (const [group, count, entries] of [['new',2,6],['expanded',3,17],['previous',9,43]]) {
    const chosen = reviews.filter(r=>r.group === group);
    assert.equal(chosen.length,count);
    assert.equal(chosen.flatMap(r=>subjects.find(s=>s.id === r.subject).entries).length,entries);
  }
  const [a,b] = reviews;
  for (const patch of [{entry:b.entry},{group:'unknown'},{start:0},{end:1100},{refs:[]},
    {refs:[{label:'Bad URL',url:'javascript:alert(1)'}]}]) {
    assert.throws(() => checkReviews([{...a,...patch}],subjects));
  }
  assert.throws(() => checkReviews([a,a],subjects));
});

test('the catalog review preserves uncertainty, scope and separate completion events', async () => {
  const { inventoryData } = await import('../scripts/preview-data.mjs');
  const { subjects } = inventoryData(previewData({ CONTINUUM_REVIEW:'1' }));
  const rows = name => subjects.find(subject => subject.name === name).entries;
  const [tomb, garden] = rows('Тадж-Махал');
  assert.deepEqual([tomb.start,tomb.end,garden.kind,garden.start],[1632,1648,'event',1653]);
  assert.match(tomb.from,/1631/);
  const palace = rows('Альгамбра').find(entry => entry.start === 1362);
  assert.deepEqual([palace.kind,palace.end],['window',1391]);
  assert.deepEqual(rows('Буржский собор').map(entry => entry.start),[1195,1324,1506,1508]);
});
