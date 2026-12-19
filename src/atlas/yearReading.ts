import { describeDating, type Dating } from '../domain/dating.ts';
import type { TimelineEntry } from './records.ts';

// An anchor is a navigation target, never an inferred historical event.
function anchors(date: Dating) {
  if (date.kind === 'alternatives') return [...date.years];
  const { first, last } = describeDating(date);
  return [first, last];
}

export function yearStops(entries: readonly TimelineEntry[]) {
  return [...new Set(entries.flatMap(entry =>
    [entry, ...(entry.otherAccounts ?? [])].flatMap(a => anchors(a.dating))
  ))].sort((a, b) => a - b);
}

function includes(date: Dating, year: number) {
  if (date.kind === 'alternatives') return date.years.includes(year);
  const { first, last } = describeDating(date);
  return year >= first && year <= last;
}

export function readYear(entries: readonly TimelineEntry[], year: number, preferred?: TimelineEntry) {
  const relevant = entries.filter(entry =>
    [entry, ...(entry.otherAccounts ?? [])].some(a => includes(a.dating, year)));
  const active: TimelineEntry | undefined = preferred && relevant.includes(preferred) ? preferred :
    relevant.find(e => e.dating.kind === 'event') ??
    relevant.find(e => describeDating(e.dating).first === year) ?? relevant.at(0);
  const previous = entries.filter(e => describeDating(e.dating).last < year)
    .sort((a, b) => describeDating(b.dating).last - describeDating(a.dating).last)[0];
  const next = entries.filter(e => describeDating(e.dating).first > year)
    .sort((a, b) => describeDating(a.dating).first - describeDating(b.dating).first)[0];
  const alternative = active?.evidenceGroup
    ? entries.find(entry => entry !== active && entry.evidenceGroup === active.evidenceGroup) : undefined;
  return { active, previous, next, alternative, context: relevant.filter(e => e !== active) };
}

export function parseYear(raw: string | null, stops: number[]) {
  if (!raw || !/^\d+$/.test(raw)) return;
  const year = Number(raw);
  if (Number.isSafeInteger(year) && year >= stops[0] && year <= stops[stops.length - 1]) return year;
}
