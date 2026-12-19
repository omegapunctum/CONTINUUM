import type { Artwork } from './records.ts';

// Editorial records and sources from the concept atlas.
export const winchesterBible: Artwork = {
  id: 'winchester-bible',
  label: 'Винчестерская Библия',
  medium: 'Иллюминированная рукопись',
  entries: [{
    id: 'winchester-bible-start',
    label: 'Начало работы над рукописью',
    dating: { kind: 'event', when: { precision: 'circa', year: 1160 } },
    source: {
      locator: 'The Metropolitan Museum of Art',
      originalDate: 'c. 1160',
      url: 'https://www.metmuseum.org/exhibitions/listings/2014/winchester-bible/blog/posts/the-morgan-leaf-and-the-winchester-bible',
    },
  }],
};

export const scrovegniFrescoes: Artwork = {
  id: 'scrovegni-frescoes',
  label: 'Фрески капеллы Скровеньи',
  medium: 'Фреска · Джотто',
  entries: [{
    id: 'scrovegni-frescoes-painting',
    label: 'Роспись капеллы',
    dating: { kind: 'period', start: { year: 1303, precision: 'exact' }, end: { year: 1305, precision: 'exact' } },
    source: {
      locator: 'Cappella degli Scrovegni',
      originalDate: '1303–1305',
      url: 'https://cappelladegliscrovegni.it/index.php/en/la-cappella-di-giotto',
    },
  }],
};
