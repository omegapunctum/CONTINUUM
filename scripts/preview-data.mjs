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
  // https://github.com/omegapunctum/CONTINUUM/actions/runs/50440824959
  if (digest(packet) !== 'sha256:bd3a68c99d31ccaa51e2001e6f83946c48bba613a211e3da6bfb4f0151cf1432')
    throw new Error('Review the changed proposal against Airtable first');
  return plan.additions;
}

export function inventoryData(additions) {
  const subjects = JSON.parse(readFileSync(new URL('./architecture-inventory.json',import.meta.url)));
  if (createHash('sha256').update(JSON.stringify(subjects)).digest('hex') !==
      '93624f2cac391867addacae8792a70f8092d955602d951176a55f3749927461e')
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
  // This separately curated comparison is only present in the editorial build.
  const reviews = JSON.parse(readFileSync(new URL('./date-reviews.json', import.meta.url)));
  checkReviews(reviews, subjects);
  return { subjects, additions, baseline: baseline.subjects, reviews };
}

export function checkReviews(reviews, subjects) {
  const seen = new Set();
  for (const review of reviews) {
    const owner = subjects.find(s => s.id === review.subject);
    if (!owner?.entries.some(row => row.id === review.entry) || seen.has(review.subject))
      throw new Error('Review target is missing, duplicated or attached to the wrong subject');
    if (review.group !== undefined && !['new','expanded','previous'].includes(review.group))
      throw new Error('Invalid review group');
    seen.add(review.subject);
    if (![review.start, review.end].every(n => Number.isSafeInteger(n) && n !== 0) ||
        review.end < review.start || !review.scope?.trim() || !review.note?.trim() ||
        !review.refs?.length || !review.refs.every(ref => {
          if (!ref.label?.trim() || !URL.canParse(ref.url)) return false;
          const url = new URL(ref.url);
          return url.protocol === 'https:' && !url.username && !url.password;
        })) throw new Error('Invalid date review or citation');
  }
}
