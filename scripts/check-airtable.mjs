import { mkdirSync, readFileSync, writeFileSync, appendFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { proposedPacket, review, timeFields, manifest } from './architecture-review.mjs';
import { renderReview } from './render-review.mjs';

class ReviewError extends Error {}

const types = { event: 'Событие', period: 'Период', window: 'Окно датировки' };

// Compare the public projection only. Never copy free text, credentials, or
// Airtable's response into the checkout, an artifact, or diagnostic output.
function projection(subjects) {
  return [
    ['Features', subjects.map(s => [s.feature_record, {
      'CONTINUUM — Архитектура': s.claims.map(c => c.id).sort(),
      id: s.id, name_ru: s.feature_label, longitude: s.coordinates[0],
      latitude: s.coordinates[1], coordinates_confidence: s.coordinates_confidence,
    }])],
    ['CONTINUUM — Архитектура', subjects.flatMap(s => s.claims.map(c => [c.id, {
      'Объект ARTEMIS': [s.feature_record], 'Объект работ': c.subject,
      'Смысл датировки': c.label, 'Тип элемента': types[c.kind],
      'Начало для шкалы': c.start, 'Конец для шкалы': c.end,
      'Точность начала': c.start_precision, 'Точность конца': c.end_precision,
      'Источник датировки': c.source.url,
    }]))],
  ];
}

async function read(base, token, table, expected, request) {
  const url = new URL('https://api.airtable.com/v0/' + base + '/' + encodeURIComponent(table));
  const ids = expected.map(([id]) => id);
  if (!ids.every(id => /^rec[a-zA-Z0-9]{14}$/.test(id)) || ids.length > 100)
    throw new ReviewError('Invalid review scope.');
  url.searchParams.set('filterByFormula', 'OR(' + ids.map(id => "RECORD_ID()='" + id + "'").join(',') + ')');
  for (const field of Object.keys(expected[0][1])) url.searchParams.append('fields[]', field);
  const response = await request(url, {
    method: 'GET', redirect: 'error', signal: AbortSignal.timeout(15000),
    headers: { Authorization: 'Bearer ' + token },
  });
  if (!response.ok) {
    const reason = { 401: 'Token rejected', 403: 'Check base access and data.records:read',
      404: 'Check the base and table names', 422: 'Check field names and formula',
      429: 'Rate limited. Retry later' }[response.status] || 'Request failed';
    throw new ReviewError('Airtable HTTP ' + response.status + '. ' + reason + '.');
  }
  const { records, offset } = await response.json();
  if (offset || !Array.isArray(records) || records.length !== ids.length ||
      new Set(records.map(r => r.id)).size !== ids.length)
    throw new ReviewError('Incomplete or duplicate records in ' + table + '.');
  return expected.flatMap(([id, fields]) => {
    const row = records.find(r => r.id === id);
    if (!row?.fields) throw new ReviewError('Missing reviewed row ' + id + '.');
    return Object.entries(fields).flatMap(([field, value]) => {
      const actual = row.fields[field];
      const normalized = Array.isArray(actual) ? [...actual].sort() : actual;
      if (JSON.stringify(normalized) === JSON.stringify(value)) return [];
      return [{ id, field, value: timeFields.has(field) ? normalized : undefined }];
    });
  });
}

async function compare(packet, { AIRTABLE_TOKEN: token, AIRTABLE_BASE: base }, request = fetch) {
  if (!token?.trim()) throw new ReviewError('Missing AIRTABLE_TOKEN.');
  if (!/^app[a-zA-Z0-9]{14}$/.test(base)) throw new ReviewError('Missing or invalid AIRTABLE_BASE.');
  manifest(packet);
  const changes = [];
  for (const [table, expected] of projection(packet.subjects))
    changes.push(...await read(base, token, table, expected, request));
  return changes;
}

function stopForReview(changes) {
  throw new ReviewError('Editorial review needed for ' + changes.map(c => c.id + ' / ' + c.field).join(', '));
}

export async function verify(packet, env, request = fetch) {
  const changes = await compare(packet, env, request);
  if (changes.length) stopForReview(changes);
  const details = manifest(packet);
  return 'Matched ' + details.subjects + ' features and ' + details.claims +
    ' claims against ' + details.release_id + '.';
}

export async function prepare(packet, plan, env, request = fetch) {
  const draft = proposedPacket(packet, plan);
  const edits = await compare(draft, env, request);
  if (edits.some(edit => !timeFields.has(edit.field))) stopForReview(edits);
  try {
    const report = review(packet, draft, edits);
    return { report, html: renderReview(draft, report) };
  } catch {
    if (edits.length) stopForReview(edits);
    throw new ReviewError('Review could not be generated.');
  }
}

function readInput(name) {
  return JSON.parse(readFileSync(new URL('../src/atlas/' + name + '.json', import.meta.url)));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const packet = readInput('architecture-pilot');
    const output = process.argv[2];
    if (!output) console.log(await verify(packet, process.env));
    else {
      const { report, html } = await prepare(packet, readInput('architecture-proposal'), process.env);
      mkdirSync(output);
      writeFileSync(join(output, 'index.html'), html);
      writeFileSync(join(output, 'review.json'), JSON.stringify(report, null, 2) + '\n');
      const message = 'Checked ' + report.subjects + ' features. Baseline ' + report.original_claims +
        ' claims. Proposed ' + report.proposed_claims + ' claims. Changes ' + report.changes.length +
        '. Status ' + report.status + '. No data published.';
      console.log(message);
      if (report.proposal) console.log('Checked proposal ' + report.proposal);
      if (process.env.GITHUB_STEP_SUMMARY)
        appendFileSync(process.env.GITHUB_STEP_SUMMARY, '## Architecture review\n\n' + message +
          '\n\nOpen index.html in the review artifact to compare dates.\n');
      if (report.status === 'blocked') process.exitCode = 1;
    }
  } catch (error) {
    console.error(error instanceof ReviewError ? error.message : 'Review failed. Check the plan, connection and response format.');
    process.exitCode = 1;
  }
}
