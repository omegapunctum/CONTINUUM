import type { AtlasObject } from './records';

const url = 'https://www.cathedrale-amiens.fr/decouvrir/histoire-du-monument';
const locator = 'La plus vaste église gothique de France';

export const amiens: AtlasObject = {
  id: 'amiens-notre-dame',
  label: 'Амьенский собор',
  entries: [
    {
      id: 'amiens-main-structure',
      label: 'Строительство основного корпуса',
      dating: { kind: 'period', start: { year: 1220, precision: 'exact' }, end: { year: 1269, precision: 'exact' } },
      source: { url, locator, originalDate: '1220 … 1269' },
    },
    {
      id: 'amiens-roof-frame',
      label: 'Установка стропильной конструкции',
      dating: { kind: 'period', start: { year: 1284, precision: 'exact' }, end: { year: 1305, precision: 'exact' } },
      source: { url, locator, originalDate: 'entre 1284 et 1305' },
    },
  ],
};
