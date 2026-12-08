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
