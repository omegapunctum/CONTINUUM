import { chartres } from './chartres.ts';
import type { Artwork, Building, TimelineEntry } from './records.ts';

// One editorial claim, reused in both timelines. It is not part of the pinned ARTEMIS packet.
const installation: TimelineEntry = {
  id: 'chartres-west-rose-installation',
  label: 'Установка западной розы',
  dating: { kind: 'event', when: { precision: 'circa', year: 1215 } },
  source: {
    url: 'https://www.cathedrale-chartres.org/wp-content/uploads/2025/11/Fiche-KT-Francais.pdf',
    locator: 'La Rose ouest',
    originalDate: 'vers 1215',
  },
};

export const westRose: Artwork = {
  id: 'chartres-west-rose',
  label: 'Западная роза Шартрского собора',
  hostId: chartres.id,
  medium: 'Витраж',
  description: 'В круглом окне западного фасада изображён Страшный суд. Это первая из трёх больших роз собора.',
  entries: [installation],
};

export const chartresWithWestRose: Building = {
  ...chartres,
  entries: [...chartres.entries, installation],
};
