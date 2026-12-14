import packet from './architecture-pilot.json' with { type: 'json' };
import type { Building, TimelineEntry } from './records';

const subject = packet.subjects.find(item => item.aliases?.includes('amiens-notre-dame'));
if (!subject) throw new Error('Missing Amiens subject');

const entries = subject.claims.map((claim): TimelineEntry => {
  if (claim.kind !== 'period' || claim.end === undefined ||
      claim.start_precision !== 'Точно' || claim.end_precision !== 'Точно') {
    throw new Error('Unexpected dating in the Amiens editorial packet');
  }
  return {
    id: claim.id, label: claim.label, role: claim.role, subject: claim.subject,
    dating: { kind: 'period', start: { year: claim.start, precision: 'exact' },
      end: { year: claim.end, precision: 'exact' } },
    source: claim.source,
  };
});
const main = entries.find(entry => entry.role === 'construction');
const parts = entries.filter(entry => entry !== main);
if (!main || parts.some(entry => entry.role === 'construction')) throw new Error('Missing Amiens overview campaign');
export const amiens: Building = { id: subject.id, label: subject.label, entries: [main, ...parts] };
