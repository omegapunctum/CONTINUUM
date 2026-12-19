export type YearRange = readonly [number, number];

const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(high, value));

// Repeated zooms can leave an integral year a few floating-point steps outside the viewport.
function snapBoundary(year: number): number {
  const integer = Math.round(year);
  return Math.abs(integer - year) < 1e-10 ? integer : year;
}

// Fractional viewport edges preserve smooth movement. Historical dates stay integral.
export function navigate(range: YearRange, bounds: YearRange, factor: number, anchor: number, shift = 0): YearRange {
  const span = range[1] - range[0];
  const extent = bounds[1] - bounds[0];
  const nextSpan = clamp(span * factor, Math.min(2, extent), extent);
  const start = clamp(range[0] + (span - nextSpan) * clamp(anchor, 0, 1) + shift,
    bounds[0], bounds[1] - nextSpan);
  return [snapBoundary(start), snapBoundary(start + nextSpan)];
}

export function rulerYears(range: YearRange, width: number, labelSpacing = 96): number[] {
  const desired = (range[1] - range[0]) / Math.max(1, width / labelSpacing);
  const power = 10 ** Math.floor(Math.log10(Math.max(1, desired)));
  const step = power * ([1, 2, 5, 10].find(multiplier => multiplier * power >= desired) ?? 10);
  const years: number[] = [];
  for (let year = Math.ceil(range[0] / step) * step; year <= range[1]; year += step) years.push(year);
  return years;
}
