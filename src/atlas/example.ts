import type { AtlasObject, TimelineEntry } from './records';

// Synthetic interface fixtures. Three examples share coordinates so readers can
// compare a duration, a possible window and discrete candidate dates.
const construction: TimelineEntry = { id: 'example-gallery', label: 'Строительство галереи', dating: {
    kind: 'period', start: { precision: 'exact', year: -2 }, end: { precision: 'exact', year: 2 }
  } };
const arch: TimelineEntry = { id: 'example-arch', label: 'Закладка арки', dating: { kind: 'event', when: { precision: 'exact', year: 4 } } };

export const gallery: AtlasObject = {
  id: 'building-gallery', label: 'Галерея', entries: [construction, arch],
};

export const examples: readonly TimelineEntry[] = [
  construction,
  { id: 'example-portal', label: 'Установка портала', dating: { kind: 'window', earliest: -2, latest: 2 } },
  { id: 'example-spire', label: 'Закладка шпиля', dating: { kind: 'alternatives', years: [-2, 2] } },
  arch,
  { id: 'example-roof', label: 'Замена кровли', dating: { kind: 'event', when: { precision: 'circa', year: 1 } } },
];
