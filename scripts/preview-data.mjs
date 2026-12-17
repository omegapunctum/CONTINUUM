import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const digest = value => 'sha256:' + createHash('sha256').update(JSON.stringify(value, null, 2) + '\n').digest('hex');
const read = name => JSON.parse(readFileSync(new URL('../src/atlas/' + name + '.json', import.meta.url)));

// Match the exact proposed packet checked by the scoped read-only Airtable run.
// Never inject the staged record into a normal release, even with a review URL.
export function previewData(env) {
  const branch = env.RENDER_GIT_BRANCH;
  const enabled = branch ? branch === 'cont-007/chartres-art-integration' : env.CONTINUUM_REVIEW === '1';
  if (!enabled) return null;
  const plan = read('architecture-proposal');
  const packet = read('architecture-pilot');
  if (plan.base !== digest(packet) || !plan.additions.length) throw new Error('Review baseline changed');
  for (const {subject_id, claim} of plan.additions) {
    const subject = packet.subjects.find(row => row.id === subject_id);
    if (!subject) throw new Error('Unknown proposed subject');
    subject.claims.push(claim);
  }
  // https://github.com/omegapunctum/CONTINUUM/actions/runs/50088710403
  if (digest(packet) !== 'sha256:bd3a68c99d31ccaa51e2001e6f83946c48bba613a211e3da6bfb4f0151cf1432')
    throw new Error('Review the changed proposal against Airtable first');
  return plan.additions;
}

export function inventoryData(additions) {
  const subjects = JSON.parse(readFileSync(new URL('./architecture-inventory.json',import.meta.url)));
  if (createHash('sha256').update(JSON.stringify(subjects)).digest('hex') !==
      'ed318cd6bf3deaa245eced3fdad23434c89d682ce753849540ff122b79e105d1')
    throw new Error('Recheck the inventory against Airtable');
  const baseline = read('architecture-pilot');
  // Drawing both rails from shared coordinates is safe only while every
  // pilot record has the same dates and evidence in the checked projection.
  const current = baseline.subjects.flatMap(s => s.claims.map(claim => ({subject_id:s.id,claim})));
  for (const {subject_id, claim} of [...current,...additions]) {
    const item = subjects.find(s => s.id === subject_id)?.entries.find(c => c.id === claim.id);
    if (!item || item.start !== claim.start || item.end !== (claim.end ?? null) ||
        item.from !== claim.start_precision || item.to !== (claim.end_precision ?? null) ||
        item.kind !== claim.kind || item.url !== claim.source.url)
      throw new Error('The review and inventory disagree');
  }
  return { subjects, additions, baseline: baseline.subjects };
}
