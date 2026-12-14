import test from 'node:test';
import assert from 'node:assert/strict';
import { verify } from '../scripts/check-airtable.mjs';
import packet from '../src/atlas/architecture-pilot.json' with { type: 'json' };

const env = { AIRTABLE_TOKEN: 'test-only', AIRTABLE_BASE: 'app00000000000000' };
function fixture(change = () => {}) {
  const calls = [];
  const request = async (url, opts) => {
    calls.push(url);
    assert.equal(url.origin, 'https://api.airtable.com');
    assert.equal(opts.method, 'GET');
    assert.equal(opts.redirect, 'error');
    assert.equal(opts.headers.Authorization, 'Bearer test-only');
    assert.ok(!url.href.includes('test-only'));
    const features = url.pathname.endsWith('/Features');
    const records = packet.subjects.flatMap(s => features ? [{
      id: s.feature_record, fields: { id: s.id, name_ru: s.feature_label, longitude: s.coordinates[0],
        latitude: s.coordinates[1], coordinates_confidence: s.coordinates_confidence },
    }] : s.claims.map(c => ({ id: c.id, fields: {
      'Объект ARTEMIS': [s.feature_record], 'Объект работ': c.subject,
      'Смысл датировки': c.label, 'Тип элемента': { period: 'Период', event: 'Событие', window: 'Окно датировки' }[c.kind],
      'Начало для шкалы': c.start, 'Конец для шкалы': c.end, 'До': 1473,
      'Точность начала': c.start_precision, 'Точность конца': c.end_precision,
      'Источник датировки': c.source.url,
    } })));
    for (const row of records) assert.ok(url.searchParams.get('filterByFormula').includes(row.id));
    assert.ok(!url.searchParams.getAll('fields[]').includes('До'));
    if (!features) change(records);
    return Response.json({ records: records.reverse() });
  };
  return { request, calls };
}

test('reads only the reviewed projection and ignores legacy date columns and row order', async () => {
  const { request, calls } = fixture();
  assert.match(await verify(packet, env, request), /Matched 3 features and 7 claims against sha256:/);
  assert.equal(calls.length, 2);
});

test('missing rows, relinking, precision, event ends and sources require review without printing values', async () => {
  for (const change of [r => r.pop(), r => { r[1] = r[0]; },
    r => { r[2].fields['Точность конца'] = 'Точно'; },
    r => { r[3].fields['Конец для шкалы'] = 1322; },
    r => { r[0].fields['Объект ARTEMIS'] = ['unreviewed']; },
    r => { r[4].fields['Источник датировки'] = 'unreviewed'; }]) {
    await assert.rejects(verify(packet, env, fixture(change).request), e =>
      /Incomplete|Editorial review/.test(e.message) && !e.message.includes('unreviewed'));
  }
});

test('invalid configuration stops before the network and API errors exclude the response', async () => {
  const { request, calls } = fixture();
  await assert.rejects(verify(packet, {}, request), /TOKEN/);
  await assert.rejects(verify(packet, { ...env, AIRTABLE_BASE: 'bad' }, request), /BASE/);
  assert.equal(calls.length, 0);
  await assert.rejects(verify(packet, env, async () => new Response('private', { status: 403 })),
    e => e.message.includes('403') && !e.message.includes('private'));
});
