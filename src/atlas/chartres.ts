import type { Building } from './records';

// Read-only editorial snapshot. Entry IDs are the architecture table's source rows.
// The building ID is the stable ARTEMIS identifier linked by both rows.
const chronology = 'https://www.cathedrale-chartres.org/cathedrale/monument/lhistoire/les-grandes-dates/';

export const chartres: Building = {
  id: 'dc4b7dde-e7b6-4a71-8bf2-0b7056266635',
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
  ],
};
