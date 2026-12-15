import type { Building, TimelineEntry } from './records.ts';

type Addition = typeof import('./architecture-proposal.json').additions[number];
export type ReviewMode = 'current' | 'proposed';

export function reviewMode(value: string | null): ReviewMode | null {
  return value === 'current' || value === 'proposed' ? value : null;
}

// This pilot handles an event on an existing rail. Overview entries are shared
// by identity and stay unchanged when switching between the two versions.
export function withEvent(object: Building, addition: Addition | null): Building['entries'] | undefined {
  if (!addition || object.id !== addition.subject_id) return;
  const { claim } = addition;
  if (claim.kind !== 'event' || claim.role !== 'foundation_stone' || claim.start_precision !== 'Точно'
      || object.entries.some(entry => entry.id === claim.id)) throw new Error('Unsupported review event');
  const event: TimelineEntry = {
    id: claim.id, label: claim.label, subject: claim.subject, role: claim.role,
    source: { ...claim.source, title: 'Kölner Dom · 1248' },
    dating: { kind: 'event', when: { year: claim.start, precision: 'exact' } },
  };
  return [object.entries[0], ...object.entries.slice(1), event];
}
