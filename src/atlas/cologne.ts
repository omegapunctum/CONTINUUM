import packet from './architecture-pilot.json' with { type: 'json' };
import type { Building, TimelineEntry } from './records.ts';
import type { DatedYear } from '../domain/dating.ts';

const subject = packet.subjects.find(row => row.id === '47080747-1fb1-4dff-aaa7-5d777ef079b2');
if (!subject) throw new Error('Missing Cologne subject');

function bound(year: number, precision?: string): DatedYear {
  if (precision !== 'Точно' && precision !== 'Около') throw new Error('Unreviewed Cologne precision');
  return { year, precision: precision === 'Около' ? 'circa' : 'exact' };
}

const labels = new Map([
  ['construction', 'Средневековый этап строительства'],
  ['consecration', 'Освящение хора'],
  ['construction_hiatus', 'Перерыв в достройке собора'],
  ['completion_campaign', 'Достройка собора'],
]);

const entries = subject.claims.map((row): TimelineEntry => {
  const label = labels.get(row.role);
  if (!label || row.kind !== (row.role === 'consecration' ? 'event' : 'period'))
    throw new Error('Unexpected Cologne record');
  const start = bound(row.start, row.start_precision);
  const title = row.role === 'completion_campaign' ? 'Dombaumeister e.V.' : 'Kölner Dombauhütte · с. 1';
  const base = { id: row.id, role: row.role, subject: row.subject, label, source: { ...row.source, title } };
  if (row.kind === 'event') {
    // The day belongs to the source transcription. Keep the coordinate at year resolution.
    const match = /^(\d{1,2})\. September (\d{4})$/.exec(row.source.originalDate);
    const date = match && Number(match[2]) === row.start ? match[2] + '-09-' + match[1].padStart(2, '0') : undefined;
    return { ...base, source: { ...base.source, displayDay: date }, dating: { kind: 'event', when: start } };
  }
  if (row.end === undefined) throw new Error('Missing Cologne period end');
  return { ...base, dating: { kind: 'period', start, end: bound(row.end, row.end_precision) } };
});
const overview = entries.find(e => e.role === 'construction');
if (!overview || entries.length !== labels.size || new Set(entries.map(e => e.role)).size !== labels.size)
  throw new Error('Incomplete Cologne chronology');
export const cologne: Building = { id: subject.id, label: subject.label,
  entries: [overview, ...entries.filter(e => e !== overview)] };
