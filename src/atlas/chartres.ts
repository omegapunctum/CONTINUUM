import packet from './chartres-v1.json' with { type: 'json' };
import { describeDating, type DatedYear, type Dating } from '../domain/dating.ts';
import type { Building, DatedAccount, TimelineEntry } from './records';

type Claim = typeof packet.claims[number];
type SourceDate = Claim['dates'][number];

const captions: Record<string, string> = {
  'gothic-rebuild': 'Перестройка основного готического корпуса',
  fire: 'Пожар в романском соборе',
  'choir-in-use': 'К этому году хор уже использовали',
  gables: 'Строительство трёх фронтонов',
  consecration: 'Освящение собора',
  'north-spire': 'Строительство северного шпиля',
};

function account(date: SourceDate, glyph: string): DatedAccount {
  const start: DatedYear = { year: date.start, precision: 'exact' };
  let dating: Dating;
  if (glyph === 'interval' && 'end' in date) {
    if (!['year', 'circa_year'].includes(date.end_precision)) throw new Error('Unknown boundary precision');
    dating = { kind: 'period', start, end: {
      year: date.end, precision: date.end_precision === 'circa_year' ? 'circa' : 'exact',
    } };
  } else if (glyph === 'marker' && !('end' in date)) {
    dating = { kind: 'event', when: start };
  } else {
    throw new Error('Inconsistent Chartres glyph and dating');
  }
  if (!date.source.startsWith('https://') || !date.locator) throw new Error('Missing evidence');
  const day = 'date' in date ? date.date : undefined;
  const originalDate = day ?? ('end' in date
    ? `${date.start}–${date.end_precision === 'circa_year' ? '≈' : ''}${date.end}` : String(date.start));
  return {
    dating,
    source: {
      url: date.source, locator: date.locator, originalDate,
      title: date.source.endsWith('Dossier-de-presse-Millenaire.pdf')
        ? 'Юбилейное издание, с. 10' : 'Хронология собора',
      displayDate: day ? new Intl.DateTimeFormat('ru', {
        day: 'numeric', month: 'long', timeZone: 'UTC',
      }).format(new Date(day)) + ' ' + start.year + ' года' : describeDating(dating).text.replaceAll(' н. э.', ''),
    },
  };
}

// The packet's claim IDs are local to its subject. Keep reader IDs stable across imports.
export function projectChartres(input: typeof packet): Building {
  const rows = new Set<string>();
  const entries = new Map<string, TimelineEntry>();
  for (const claim of input.claims) {
    if (!Object.hasOwn(captions, claim.id) || entries.has(claim.id) || rows.has(claim.input_record)) {
      throw new Error('Unexpected or duplicate Chartres record');
    }
    rows.add(claim.input_record);
    const accounts = claim.dates.map(date => account(date, claim.glyph))
      .sort((a, b) => describeDating(a.dating).first - describeDating(b.dating).first);
    const [first, ...others] = accounts;
    if (!first) throw new Error('Missing dated account');
    for (const other of others) {
      if (first.dating.kind !== 'period' || other.dating.kind !== 'period' ||
          first.dating.end.year !== other.dating.end.year ||
          first.dating.end.precision !== other.dating.end.precision) {
        throw new Error('Expected interval accounts with a shared end');
      }
    }
    entries.set(claim.id, {
      id: claim.input_record, claimId: claim.id, subject: claim.subject, role: claim.role,
      label: captions[claim.id], ...first, otherAccounts: others,
    });
  }
  const main = entries.get('gothic-rebuild');
  if (!main || entries.size !== Object.keys(captions).length) throw new Error('Incomplete Chartres packet');
  entries.delete('gothic-rebuild');
  return { id: input.subject.id, label: input.subject.label, entries: [main, ...entries.values()] };
}

export const chartres = projectChartres(packet);
