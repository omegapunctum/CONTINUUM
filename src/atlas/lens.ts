import type { YearRange } from '../domain/viewport.ts';
import { navigate } from '../domain/viewport.ts';

export const bounds: YearRange = [1000,1650];
export const eras = {
  romanesque:[1040,1190], gothic:[1090,1330], renaissance:[1390,1630],
} as const;

// Navigation blends over overlapping examples. These stops are not
// historical limits and must never be used to assign a building's style.
function blend(year: number, from: number, to: number) {
  const t = Math.max(0, Math.min(1, (year-from)/(to-from)));
  return t*t*(3-2*t);
}
export function stylePosition(range: YearRange) {
  const year = (range[0]+range[1])/2;
  return blend(year,1130,1194) + blend(year,1420,1515);
}
export function zoomLevel(range: YearRange, width: number) {
  const years = range[1] - range[0];
  if (years >= Math.min(480, 300 + width * .15)) return 'points';
  if (years <= Math.min(105, width / 5)) return 'phases';
  return 'symbols';
}

export function startRange(params: URLSearchParams, anchor?: number): YearRange {
  const era = params.get('era');
  const raw = params.get('view');
  if (raw && /^\d{4}-\d{4}$/.test(raw)) {
    const [a,b] = raw.split('-').map(Number);
    if (a >= bounds[0] && b <= bounds[1] && b-a >= 2) return [a,b];
  }
  if (era && Object.hasOwn(eras,era)) return eras[era as keyof typeof eras];
  if (anchor !== undefined && (anchor < eras.gothic[0] || anchor > eras.gothic[1]))
    return navigate(eras.gothic,bounds,1,.5,anchor-1210);
  return eras.gothic;
}
