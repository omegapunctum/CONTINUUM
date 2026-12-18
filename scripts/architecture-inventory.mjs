import { createHash } from 'node:crypto';

export const table = 'CONTINUUM — Архитектура';
export const fields = ['Объект ARTEMIS', 'Объект работ', 'Смысл датировки', 'Тип элемента',
  'Начало для шкалы', 'Конец для шкалы', 'Точность начала', 'Точность конца', 'Источник датировки'];
const types = new Map([['Событие','event'],['Период','period'],['Окно датировки','window']]);
const record = /^rec[a-zA-Z0-9]{14}$/;
const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
const validYear = y => Number.isSafeInteger(y) && y !== 0 && Math.abs(y) < 100000;
const text = s => typeof s === 'string' && s.trim() && s.length <= 250;
export const checksum = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');

export function issue(row) {
  if (!row.from || (row.kind !== 'event' && !row.to)) return 'missing';
  const ordinary = new Set(['Точно', 'Около', 'К указанному году', 'Век']);
  return [row.from, row.to].some(p => p && !ordinary.has(p)) ? 'qualified' : null;
}

// This is an editorial projection. Negative values here are historical BCE
// labels. The reader's astronomical coordinate is derived separately.
export function inventory(architecture, features) {
  const subjects = new Map(), identities = new Set(), ids = new Set();
  for (const {id, fields:f} of features) {
    if (!record.test(id) || subjects.has(id) || !uuid.test(f.id) || identities.has(f.id) || !text(f.name_ru))
      throw new Error('Invalid or duplicate feature');
    identities.add(f.id);
    subjects.set(id,{id:f.id, name:f.name_ru, entries:[]});
  }
  for (const {id, fields:f} of architecture) {
    const link = f['Объект ARTEMIS'];
    const host = Array.isArray(link) && link.length === 1 && subjects.get(link[0]);
    if (!host || !record.test(id) || ids.has(id)) throw new Error('Invalid link or duplicate record');
    ids.add(id);
    const kind = types.get(f['Тип элемента']);
    const start = f['Начало для шкалы'], end = f['Конец для шкалы'];
    const from = f['Точность начала'] ?? null, to = f['Точность конца'] ?? null;
    const label = f['Смысл датировки'], part = f['Объект работ'], url = f['Источник датировки'];
    if (!kind || !validYear(start) || (kind === 'event' ? end !== undefined || to !== null :
      !validYear(end) || end < start)) throw new Error('Invalid date shape');
    if (!text(label) || !text(part) || (from !== null && !text(from)) || (to !== null && !text(to)))
      throw new Error('Missing editorial label');
    if (!URL.canParse(url) || new URL(url).protocol !== 'https:' ||
      new URL(url).username || new URL(url).password) throw new Error('Invalid source URL');
    host.entries.push({id, kind, start, end:end ?? null, from, to, label, part, url});
  }
  const byId = (a,b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
  for (const {id, fields:f} of features) {
    const entries = subjects.get(id).entries;
    entries.sort((a,b) => a.start-b.start || byId(a,b));
    if (!entries.length || !Array.isArray(f[table]) ||
        JSON.stringify([...f[table]].sort()) !== JSON.stringify(entries.map(c => c.id).sort()))
      throw new Error('Architecture backlinks do not match');
  }
  if (!ids.size) throw new Error('Empty architecture table');
  return [...subjects.values()].sort(byId);
}

export function compareInventory(baseline, latest) {
  const index = data => new Map(data.flatMap(s => s.entries.map(c => [c.id,checksum([s.id,s.name,c])])));
  const old = index(baseline), next = index(latest);
  const added = [...next.keys()].filter(k => !old.has(k)).length;
  const removed = [...old.keys()].filter(k => !next.has(k)).length;
  const changed = [...next.keys()].filter(k => old.has(k) && old.get(k) !== next.get(k)).length;
  const rows = latest.flatMap(s => s.entries);
  return { subjects:latest.length, records:rows.length, added, removed, changed,
    missing:rows.filter(c => issue(c) === 'missing').length,
    qualified:rows.filter(c => issue(c) === 'qualified').length,
    digest:checksum(latest) };
}

// Compare legacy card content independently of claim dates. A summary can
// legitimately end at a dedication or at the interruption of one facade.
export const summaryFields = ['date_start','date_end','title_short','description'];

export function summaryDigests(features) {
  const result = {};
  // Keep the original value for hashing. ARTEMIS can also carry full dates
  // or an absent end. Never turn a missing end into an ongoing interval.
  const year = value => {
    const m = typeof value === 'string' && /^(-?\d{4})(?:-\d{2}-\d{2})?$/.exec(value);
    return m && validYear(Number(m[1])) ? Number(m[1]) : null;
  };
  for (const {fields:f} of features) {
    if (!uuid.test(f.id) || Object.hasOwn(result,f.id)) throw new Error('Invalid summary identity');
    const start = year(f.date_start), end = year(f.date_end);
    if (start === null || (f.date_end != null && (end === null || start > end)))
      throw new Error('Invalid summary dates');
    if ([f.title_short,f.description].some(v => v != null && typeof v !== 'string'))
      throw new Error('Invalid summary text');
    result[f.id] = checksum(summaryFields.map(field => f[field] ?? null));
  }
  return Object.fromEntries(Object.entries(result).sort(([a],[b]) => a < b ? -1 : a > b ? 1 : 0));
}

export function changedSummaries(expected, features) {
  const actual = summaryDigests(features);
  // Report only IDs already in the reviewed set. Added subjects are caught
  // separately by the reciprocal inventory comparison.
  return Object.keys(expected).filter(id => expected[id] !== actual[id]);
}
