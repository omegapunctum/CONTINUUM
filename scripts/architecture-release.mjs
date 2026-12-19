import { createHash } from 'node:crypto';

const digest = value => createHash('sha256').update(value).digest('hex');
const present = value => typeof value === 'string' && value.trim().length > 0;
const year = Number.isSafeInteger;

function check(condition, message) {
  if (!condition) throw new Error(message);
}

function checkEvidence(source) {
  check(source && [source.locator, source.originalDate].every(present) &&
    URL.canParse(source.url) && new URL(source.url).protocol === 'https:', 'Missing or invalid evidence');
}

function checkPoint({ coordinates, point_source }) {
  check(present(point_source) && Array.isArray(coordinates) && coordinates.length === 2 &&
    coordinates.every((v, i) => Number.isFinite(v) && Math.abs(v) <= [180, 90][i]), 'Invalid point');
}

function checkClaim(c) {
  check([c.role, c.label, c.subject, c.start_precision].every(present) && year(c.start),
    'Missing role, subject, start or precision');
  checkEvidence(c.source);
  if (c.kind === 'event') {
    check(c.end === undefined && c.end_precision === undefined, 'An event has no end');
  } else {
    check(['period', 'window'].includes(c.kind) && year(c.end) &&
      c.end >= c.start && present(c.end_precision), 'Invalid period or window');
  }
  for (const account of c.additional_accounts ?? []) {
    checkEvidence(account);
    if (account.kind === 'window') {
      check(year(account.earliest) && year(account.latest) && account.latest >= account.earliest,
        'Invalid alternative window');
    } else {
      // The textual lower bound is historical. Coordinates use astronomical years.
      const match = /^([1-9]\d*) (BCE|CE)$/.exec(account.historical_earliest);
      check(account.kind === 'textual_window' && match && account.latest === null &&
        year(account.earliest) && account.earliest === (match[2] === 'BCE' ? 1 - Number(match[1]) : Number(match[1])),
        'Invalid historical bound or fabricated endpoint');
    }
  }
}

export function project(packet) {
  check(packet.version === 1 && Array.isArray(packet.subjects) && packet.subjects.length > 0,
    'Unknown or empty architecture packet');
  const ids = new Set();
  function reserve(id) {
    check(present(id) && !ids.has(id), 'Missing or duplicate identifier');
    ids.add(id);
  }

  const features = [];
  const timelines = [];
  for (const s of packet.subjects) {
    reserve(s.id);
    reserve(s.feature_record);
    checkPoint(s);
    if (s.alternate_point) checkPoint(s.alternate_point);
    check(present(s.label) && present(s.coordinates_confidence) && s.claims?.length > 0,
      'Incomplete subject');
    for (const c of s.claims) {
      reserve(c.id);
      checkClaim(c);
    }
    const identity = { label: s.label, feature_record: s.feature_record };
    features.push({
      type: 'Feature', id: s.id, geometry: { type: 'Point', coordinates: [...s.coordinates] },
      properties: { ...identity, location_role: 'modern_reference', point_source: s.point_source,
        coordinates_confidence: s.coordinates_confidence, claims: structuredClone(s.claims) },
    });
    timelines.push({ subject_id: s.id, ...identity, entries: structuredClone(s.claims) });
  }
  return { map: { type: 'FeatureCollection', features }, timelines };
}

export function release(packet) {
  const { map, timelines } = project(packet);
  const encode = value => JSON.stringify(value, null, 2) + '\n';
  const files = { 'architecture.geojson': encode(map), 'architecture-timeline.json': encode(timelines) };
  const manifest = {
    schema_version: packet.version, reviewed_on: packet.reviewed_on,
    release_id: 'sha256:' + digest(encode(packet)), year_numbering: 'astronomical',
    subjects: timelines.length, claims: timelines.flatMap(t => t.entries).length,
    sha256: Object.fromEntries(Object.entries(files).map(([name, data]) => [name, digest(data)])),
  };
  return { ...files, 'manifest.json': encode(manifest) };
}
