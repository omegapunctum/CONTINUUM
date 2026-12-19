import { describeDating, type Dating } from '../domain/dating.ts';
import type { YearRange } from '../domain/viewport.ts';

// Share a row only when both the visible period and the enlarged symbol fit.
// The returned row numbers are display offsets. Never move a historical anchor.
export function campaignRows(dates: readonly Dating[], [from, to]: YearRange, width: number, padding?: number, points = false) {
  const px = (year: number) => (year - from) * width / (to - from);
  const radius = padding ?? Math.max(32, Math.min(48, width * .07));
  const spans = dates.flatMap((date, index) => {
    const { first, last } = describeDating(date);
    if (last < from || first > to) return [];
    const start = px(Math.max(from, first)), end = px(Math.min(to, last));
    const center = (start + end) / 2;
    const label = padding && !points ? Math.max(radius,Math.min(width-radius,center)) : center;
    return [{ index, left: points ? center-radius : Math.min(start, label - radius, center - 23),
      right: points ? center+radius : Math.max(end, label + radius, center + 23) }];
  }).sort((a, b) => a.left - b.left);
  const edges: number[] = [];
  const rows = new Map<number, number>();
  for (const { index, left, right } of spans) {
    const free = edges.findIndex(edge => edge + 2 < left);
    const slot = free === -1 ? edges.length : free;
    edges[slot] = right;
    rows.set(index, slot);
  }
  return rows;
}
