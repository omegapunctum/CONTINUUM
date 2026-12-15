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
  if (plan.base !== digest(packet) || plan.additions.length !== 1) throw new Error('Review baseline changed');
  const addition = plan.additions[0];
  const subject = packet.subjects.find(row => row.id === addition.subject_id);
  if (!subject) throw new Error('Unknown proposed subject');
  subject.claims.push(addition.claim);
  // https://github.com/omegapunctum/CONTINUUM/actions/runs/49557683847
  if (digest(packet) !== 'sha256:3e062f60afeb98e385242d8aa374f3d4ed00aa747e168427a55b9a30c4250d57')
    throw new Error('Review the changed proposal against Airtable first');
  return addition;
}
