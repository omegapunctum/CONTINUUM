import test from 'node:test';
import assert from 'node:assert/strict';
import { prepare, verify } from '../scripts/check-airtable.mjs';
import packet from '../src/atlas/architecture-pilot.json' with { type: 'json' };

import plan from '../src/atlas/architecture-proposal.json' with { type: 'json' };
import { proposedPacket } from '../scripts/architecture-review.mjs';

const env = { AIRTABLE_TOKEN: 'test-only', AIRTABLE_BASE: 'app00000000000000' };
function fixture(change = () => {}, data = packet, relink = () => {}) {
  const calls = [];
  const request = async (url, opts) => {
    calls.push(url);
    assert.equal(url.origin, 'https://api.airtable.com');
    assert.equal(opts.method, 'GET');
    assert.equal(opts.redirect, 'error');
    assert.equal(opts.headers.Authorization, 'Bearer test-only');
    assert.ok(!url.href.includes('test-only'));
    const features = url.pathname.endsWith('/Features');
    const records = data.subjects.flatMap(s => features ? [{
      id: s.feature_record, fields: { 'CONTINUUM — Архитектура': s.claims.map(c => c.id).reverse(), id: s.id, name_ru: s.feature_label, longitude: s.coordinates[0],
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
    else relink(records);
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

test('the staged foundation is distinct from the period, stays outside the reviewed release and replays', async () => {
  const baseline = JSON.stringify(packet);
  const draft = proposedPacket(packet, plan);
  const result = await prepare(packet, plan, env, fixture(undefined,draft).request);
  assert.equal(result.report.status, 'pending');
  assert.equal(result.report.original_claims, 7);
  assert.equal(result.report.proposed_claims, 9);
  assert.equal(result.report.changes.length, 2);
  assert.equal(result.report.changes[0].before, null);
  assert.deepEqual(result.report.changes.map(c => c.after.start).sort(), [1218,1248]);
  assert.match(result.html,/Пожар в прежнем соборе/);
  assert.match(result.html,/Закладка первого камня/);
  assert.equal(JSON.stringify(packet),baseline);
  assert.deepEqual(await prepare(packet,plan,env,fixture(undefined,draft).request),result);
});

test('unexpected linked records block a partial export even when all known records still match', async () => {
  const {request} = fixture(undefined,packet,r => r[0].fields['CONTINUUM — Архитектура'].push('private'));
  await assert.rejects(verify(packet,env,request),e => /Архитектура/.test(e.message) && !e.message.includes('private'));
});

test('a revised date is visible but cannot reuse the previous source or release digest',async () => {
  const empty = {...plan, additions:[]};
  const {request} = fixture(rows => { rows[0].fields['Конец для шкалы'] = 1270; });
  const result = await prepare(packet,empty,env,request);
  assert.equal(result.report.status,'blocked');
  assert.equal(result.report.proposal,null);
  assert.equal(result.report.changes[0].before.end,1269);
  assert.equal(result.report.changes[0].after.end,1270);
  assert.doesNotMatch(result.html,/href=/);
  assert.equal((await prepare(packet,empty,env,fixture().request)).report.status,'matched');
});

test('malformed dates, changed sources and raw strings cannot reach the preview', async () => {
  for (const [field,value] of [['Конец для шкалы',1000],['Начало для шкалы','private'],
    ['Точность начала','private'],['Источник датировки','private']]) {
    const {request} = fixture(rows => { rows[0].fields[field] = value; });
    await assert.rejects(prepare(packet,{...plan,additions:[]},env,request),
      e => /Editorial review/.test(e.message) && !e.message.includes('private'));
  }
});

test('stale plans, duplicate claim IDs and false calendar days fail before reading Airtable', async () => {
  const {request,calls} = fixture();
  for (const alter of [p => {p.base = 'old';},p => p.additions.push(p.additions[0]),
    p => {p.additions[0].claim.source.displayDay = '1248-02-31';}]) {
    const copy = structuredClone(plan);
    alter(copy);
    await assert.rejects(prepare(packet,copy,env,request));
  }
  assert.equal(calls.length,0);
});
