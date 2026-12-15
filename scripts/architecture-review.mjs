import { release } from './architecture-release.mjs';

export const manifest = packet => JSON.parse(release(packet)['manifest.json']);

// Only evidence explicitly staged in Git may introduce a new record or replace
// a citation. The base digest prevents replay on top of another release.
export function proposedPacket(packet, plan) {
  if (plan.version !== 1 || plan.base !== manifest(packet).release_id || !Array.isArray(plan.additions))
    throw new Error('Review plan is stale or unsupported');
  const draft = structuredClone(packet);
  for (const { subject_id, claim } of plan.additions) {
    const subject = draft.subjects.find(row => row.id === subject_id);
    if (!subject || !/^rec[a-zA-Z0-9]{14}$/.test(claim.id) ||
        !['event','period','window'].includes(claim.kind)) throw new Error('Invalid proposed identity');
    const day = claim.source?.displayDay;
    if (day !== undefined && (claim.kind !== 'event' || claim.start_precision !== 'Точно' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(day) || Number(day.slice(0,4)) !== claim.start ||
      new Date(day).toISOString().slice(0,10) !== day)) throw new Error('Invalid source day');
    subject.claims.push(structuredClone(claim));
  }
  manifest(draft);
  return draft;
}

export const timeFields = new Map([
  ['Начало для шкалы', 'start'], ['Конец для шкалы', 'end'],
  ['Точность начала', 'start_precision'], ['Точность конца', 'end_precision'],
]);

function dates(claim) {
  const values = { start: claim.start, start_precision: claim.start_precision };
  if (claim.kind !== 'event') Object.assign(values, { end: claim.end, end_precision: claim.end_precision });
  return values;
}

// An unstaged edit may be visualized but never inherits the old evidence.
// Only bounded numeric years and known precision values may enter the report.
function revised(claim, edits) {
  const result = dates(claim);
  for (const { field, value } of edits) {
    const key = timeFields.get(field);
    if (!key || !(key in result)) throw new Error('Invalid timeline field');
    if (key.endsWith('_precision')) {
      const allowed = claim.kind === 'window' ? ['Век'] : ['Точно','Около'];
      if (!allowed.includes(value)) throw new Error('Unknown precision');
    } else if (!Number.isSafeInteger(value) || value < 1 || value > 9999) {
      throw new Error('Unsupported timeline year');
    }
    result[key] = value;
  }
  if (result.end !== undefined && result.start > result.end) throw new Error('Reversed dates');
  return result;
}

export function review(packet, draft, edits) {
  const before = manifest(packet);
  const after = manifest(draft);
  const changes = [];
  for (const subject of draft.subjects) {
    const prior = packet.subjects.find(s => s.id === subject.id);
    for (const claim of subject.claims) {
      const old = prior.claims.find(c => c.id === claim.id);
      const fields = edits.filter(edit => edit.id === claim.id);
      if (old && !fields.length) continue;
      changes.push({ subject_id: subject.id, id: claim.id, type: fields.length ? 'verify_evidence' : 'addition',
        before: old ? dates(old) : null, after: revised(claim, fields) });
    }
  }
  return { version: 1, baseline: before.release_id,
    status: edits.length ? 'blocked' : changes.length ? 'pending' : 'matched',
    proposal: edits.length ? null : after.release_id,
    subjects: after.subjects, original_claims: before.claims, proposed_claims: after.claims, changes };
}
