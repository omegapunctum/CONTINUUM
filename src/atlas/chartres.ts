import type { AtlasObject } from './records';

// Read-only editorial snapshot. Entry IDs are the architecture table's source rows.
// The building ID is the stable ARTEMIS identifier linked by both rows.
const chronology = 'https://www.cathedrale-chartres.org/cathedrale/monument/lhistoire/les-grandes-dates/';

// One installation claim is shared by the artwork and its host's chronology.
const hostId = 'dc4b7dde-e7b6-4a71-8bf2-0b7056266635';
export const westRose: AtlasObject = {
  id: 'chartres-west-rose',
  label: 'Западная роза Шартрского собора',
  artwork: { hostId, medium: 'Витраж' },
  entries: [{
    id: 'chartres-west-rose-installation',
    label: 'Установка западной розы',
    dating: { kind: 'event', when: { precision: 'circa', year: 1215 } },
    source: {
      url: 'https://www.cathedrale-chartres.org/wp-content/uploads/2025/11/Fiche-KT-Francais.pdf',
      locator: 'La Rose ouest', originalDate: 'vers 1215',
    },
  }],
};

export const chartres: AtlasObject = {
  id: hostId,
  label: 'Шартрский собор',
  entries: [
    {
      id: 'recrOgPC0vot999OS',
      label: 'Перестройка основного готического корпуса',
      shortLabel: 'Перестройка корпуса',
      dating: {
        kind: 'period',
        start: { precision: 'exact', year: 1194 },
        end: { precision: 'circa', year: 1230 },
      },
      source: { url: chronology, locator: '1194 – v.1230', originalDate: '1194 – v.1230' },
    },
    {
      id: 'recvQL2KSWpE4jMNP',
      label: 'Пожар в романском соборе',
      shortLabel: 'Пожар',
      dating: { kind: 'event', when: { precision: 'exact', year: 1194 } },
      source: { url: chronology, locator: '1194', originalDate: '1194 : Le 10 juin',
        displayDate: '10 июня 1194 года' },
    },
    westRose.entries[0],
  ],
};
