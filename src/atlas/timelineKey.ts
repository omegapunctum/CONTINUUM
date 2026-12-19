import type { TimelineEntry } from './records.ts';

export function isAlteration(entry: TimelineEntry) {
  return entry.claimId === 'gothic-rebuild' || entry.role === 'remodelling';
}

export const keyLabels = {
  period: 'Период работ',
  extent: 'Общий интервал с перерывами',
  change: 'Изменение здания',
  event: 'Событие',
  circa: 'Примерная дата события',
  by: 'Завершено к указанному году',
  attested: 'Состояние к указанному году',
  slow: 'Замедление работ',
  hiatus: 'Перерыв в строительстве',
  start: 'Примерное начало',
  end: 'Примерное окончание',
  window: 'Возможное время события',
  alternatives: 'Варианты датировки события',
  disputed: 'Источники по-разному датируют начало',
  gap: 'Пропуск между записями',
  connector: 'Привязка отметки к году',
  cursor: 'Выбранный год',
  selected: 'Выбрано на шкале',
};

export type SymbolKind = keyof typeof keyLabels;

export function timelineKey(entries: readonly TimelineEntry[], folded: boolean, linkedArt: boolean, showYear = false, separated = false) {
  const keys = new Set<SymbolKind>();
  for (const entry of entries) {
    const { dating, otherAccounts, role } = entry;
    if (dating.kind === 'period') {
      keys.add(role === 'extent' ? 'extent' : isAlteration(entry) ? 'change' : role === 'construction_hiatus' ? 'hiatus' : role === 'slowdown' ? 'slow' : 'period');
      if (dating.end.precision === 'by') keys.add('by');
      if (dating.start.precision === 'circa') keys.add('start');
      if (dating.end.precision === 'circa') keys.add('end');
      if (otherAccounts?.length) keys.add('disputed');
    } else if (dating.kind === 'event') {
      keys.add(role === 'attested_by' ? 'attested' : dating.when.precision === 'circa' ? 'circa' : 'event');
    } else {
      keys.add(dating.kind);
    }
  }
  if (folded) keys.add('gap');
  if ((linkedArt && folded) || separated) keys.add('connector');
  if (showYear) keys.add('cursor');
  if (entries.length > 1) keys.add('selected');
  return Object.keys(keyLabels).filter((key): key is SymbolKind => keys.has(key as SymbolKind));
}
