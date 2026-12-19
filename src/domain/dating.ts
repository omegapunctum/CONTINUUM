import { formatYear, type Language } from './time.ts';

export type DatedYear = { precision: 'exact' | 'circa'; year: number };
export type Dating =
  | { kind: 'event'; when: DatedYear }
  | { kind: 'window'; earliest: number; latest: number }
  | { kind: 'alternatives'; years: readonly [number, number, ...number[]] }
  | { kind: 'period'; start: DatedYear; end: DatedYear | { precision: 'by'; year: number } };

const words = {
  ru: { circa: 'около ', from: 'Между ', and: ' и ', or: ' или ' },
  en: { circa: 'c. ', from: 'Between ', and: ' and ', or: ' or ' },
  es: { circa: 'hacia ', from: 'Entre ', and: ' y ', or: ' o ' },
};

// The extent positions the mark. For alternatives only the named years are candidates.
export function describeDating(date: Dating, language: Language = 'ru', showEra = true) {
  const copy = words[language];
  const yearText = (year: number) => showEra ? formatYear(year, language) : String(year);
  const label = (value: DatedYear | { precision: 'by'; year: number }) => {
    if (value.precision === 'by') return { ru: 'к ', en: 'by ', es: 'para ' }[language] + yearText(value.year);
    return (value.precision === 'circa' ? copy.circa : '') + yearText(value.year);
  };
  switch (date.kind) {
    case 'event': {
      const year = date.when.year;
      return { first: year, last: year, text: label(date.when) };
    }
    case 'window':
      if (date.latest < date.earliest) throw new RangeError('Reversed event window');
      return { first: date.earliest, last: date.latest,
        text: copy.from + yearText(date.earliest) + copy.and + yearText(date.latest) };
    case 'alternatives': {
      const years = [...new Set(date.years)].sort((a, b) => a - b);
      if (years.length < 2) throw new RangeError('Expected at least two distinct candidate years');
      return { first: years[0], last: years[years.length - 1], text: years.map(yearText).join(copy.or) };
    }
    case 'period':
      if (date.end.year < date.start.year) throw new RangeError('Reversed construction period');
      return { first: date.start.year, last: date.end.year, text: label(date.start) + ' — ' + label(date.end) };
  }
}
