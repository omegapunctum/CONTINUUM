import { describeDating } from '../domain/dating.ts';
import type { Building } from './records';

type Range = [number, number];

// Fold a dominant gap between records. A break says nothing about activity in those years.
export function localRanges(entries: Building['entries']): Range[] {
  const dates = entries.map(entry => describeDating(entry.dating)).sort((a, b) => a.first - b.first);
  const first = dates[0].first;
  const last = Math.max(...dates.map(date => date.last));
  let covered = first;
  for (const date of dates) {
    const gap = date.first - covered;
    if (gap >= 100 && gap > (last - first) / 2 && covered > first && date.first < last) {
      return [[first, covered], [date.first, last]];
    }
    covered = Math.max(covered, date.last);
  }
  return [[first, last]];
}
