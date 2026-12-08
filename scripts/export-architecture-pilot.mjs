import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import packet from '../src/atlas/architecture-pilot.json' with { type: 'json' };

const output = process.argv[2];
if (!output) throw new Error('Supply an output directory');
const subjects = new Set();
const claims = new Set();
const features = [];
const timelines = [];
for (const subject of packet.subjects) {
  if (subjects.has(subject.id)) throw new Error('Duplicate subject');
  subjects.add(subject.id);
  for (const claim of subject.claims) {
    if (claims.has(claim.id) || !claim.source.url || !claim.source.locator)
      throw new Error('Duplicate claim or missing evidence');
    claims.add(claim.id);
  }
  features.push({
    type: 'Feature', id: subject.id, geometry: { type: 'Point', coordinates: subject.coordinates },
    properties: { label: subject.label, location_role: 'modern_reference', point_source: subject.point_source, claims: subject.claims },
  });
  timelines.push({ subject_id: subject.id, label: subject.label, entries: subject.claims });
}
mkdirSync(output, { recursive: true });
for (const [file, data] of [['architecture.geojson', { type: 'FeatureCollection', features }],
  ['architecture-timeline.json', timelines]]) {
  writeFileSync(join(output, file), JSON.stringify(data, null, 2) + '\n');
}
