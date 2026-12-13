import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { amiens } from '../src/atlas/amiens.ts';

test('map and timeline replay the same seven editorial claims', () => {
  const dir = mkdtempSync(join(tmpdir(), 'architecture-'));
  function run() {
    execFileSync(process.execPath, ['scripts/export-architecture-pilot.mjs', dir]);
    return ['architecture.geojson', 'architecture-timeline.json'].map(name => readFileSync(join(dir, name), 'utf8'));
  }
  try {
    const result = run();
    assert.deepEqual(run(), result);
    const [map, timelines] = result.map(text => JSON.parse(text));
    assert.equal(map.features.length, 3);
    assert.equal(timelines.flatMap(item => item.entries).length, 7);
    for (const feature of map.features) {
      const timeline = timelines.find(item => item.subject_id === feature.id);
      assert.deepEqual(timeline.entries, feature.properties.claims);
    }
    assert.deepEqual(amiens.entries.map(item => item.id), timelines[0].entries.map(item => item.id));
    const pause = timelines[1].entries.find(item => item.role === 'construction_hiatus');
    assert.deepEqual([pause.start, pause.start_precision, pause.end], [1520, 'Около', 1842]);
    const temple = timelines[2].entries[0];
    assert.equal(temple.kind, 'window');
    assert.equal(temple.additional_accounts[1].latest, null);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

import { createHash } from 'node:crypto';
import { project, release } from '../scripts/architecture-release.mjs';
import packet from '../src/atlas/architecture-pilot.json' with { type: 'json' };
import { formatYear } from '../src/domain/time.ts';

test('the verified map references and temporal records stay independent', () => {
  const { map, timelines } = project(packet);
  const point = map.features.find(f => f.id === amiens.id);
  assert.equal(amiens.id, '0e38f9d1-5c22-48ae-89dc-0937f48b1204');
  assert.equal(point.properties.feature_record, 'rec4hR92QrsId6aUH');
  assert.equal(point.properties.coordinates_confidence, 'approximate');
  assert.deepEqual(point.geometry.coordinates, [2.302111111111111, 49.89458333333333]);
  point.properties.claims[0].start = 0;
  assert.equal(timelines.find(t => t.subject_id === amiens.id).entries[0].start, 1220);
  const temple = timelines.flatMap(t => t.entries).find(c => c.role === 'dating_window');
  assert.deepEqual([temple.start, temple.end], [1, 100]);
  const [bounded, textual] = temple.additional_accounts;
  assert.deepEqual([bounded.earliest, bounded.latest], [2, 5]);
  assert.equal(formatYear(textual.earliest), '10 до н. э.');
  assert.equal(textual.latest, null);
});

test('release digests match both exported files and change with source data', () => {
  const files = release(packet);
  const manifest = JSON.parse(files['manifest.json']);
  assert.deepEqual([manifest.schema_version, manifest.subjects, manifest.claims], [1, 3, 7]);
  for (const name of ['architecture.geojson', 'architecture-timeline.json']) {
    assert.equal(createHash('sha256').update(files[name]).digest('hex'), manifest.sha256[name]);
  }
  const changed = structuredClone(packet);
  changed.subjects[0].claims[0].source.locator += ' (revision)';
  assert.notEqual(JSON.parse(release(changed)['manifest.json']).release_id, manifest.release_id);
});

test('reject invalid releases before writing any projection', () => {
  const mutations = [
    p => { p.version = 2; },
    p => { p.subjects[0].feature_record = p.subjects[1].feature_record; },
    p => { p.subjects[1].claims[0].id = p.subjects[0].claims[0].id; },
    p => { p.subjects[0].coordinates[1] = -100; },
    p => { p.subjects[0].claims[0].start_precision = ''; },
    p => { p.subjects[0].claims[1].end = 1200; },
    p => { p.subjects[1].claims[1].end = 1322; },
    p => { p.subjects[2].claims[0].additional_accounts[1].earliest = -10; },
    p => { p.subjects[2].claims[0].additional_accounts[1].latest = 1; },
    p => { p.subjects[2].claims[0].additional_accounts[0].locator = ' '; },
  ];
  for (const mutate of mutations) {
    const bad = structuredClone(packet);
    mutate(bad);
    assert.throws(() => release(bad));
  }
});
