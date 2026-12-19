import type { Building, TimelineEntry } from './records.ts';

type Addition = typeof import('./architecture-proposal.json').additions[number];
export type ReviewMode = 'current' | 'proposed';

export function reviewMode(value: string | null): ReviewMode | null {
  return value === 'current' || value === 'proposed' ? value : null;
}

// Keep the approved overview entry first. Other events are scoped by UUID.
export function withEvents(object: Building, additions: readonly Addition[] | null): Building['entries'] | undefined {
  const scoped = additions?.filter(row => row.subject_id === object.id);
  if (!scoped?.length) return;
  const ids = new Set(object.entries.map(entry => entry.id));
  const events = scoped.map(({claim}): TimelineEntry => {
    if (claim.kind !== 'event' || claim.start_precision !== 'Точно' || ids.has(claim.id))
      throw new Error('Unsupported or duplicate review event');
    ids.add(claim.id);
    const title = new URL(claim.source.url).hostname.replace(/^www\./, '');
    return {
      id:claim.id, label:claim.label, subject:claim.subject, role:claim.role,
      source: { ...claim.source, title },
      dating: { kind:'event', when:{ year:claim.start, precision:'exact' } },
    };
  });
  return [object.entries[0], ...object.entries.slice(1), ...events];
}
