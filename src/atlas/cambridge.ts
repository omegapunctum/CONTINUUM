import type { Building, TimelineEntry } from './records.ts';

// The overview is the existing Airtable row. The smaller records are local,
// source-backed supplements. They do not claim new Airtable identifiers.
const source = (locator: string, originalDate: string) => ({
  url: 'https://www.kings.cam.ac.uk/history-chapel', locator, originalDate,
});
const period = (start: number, end: number, by = false): TimelineEntry['dating'] => ({
  kind: 'period', start: { year: start, precision: 'exact' },
  end: { year: end, precision: by ? 'by' : 'exact' },
});

export const chapelOverview: TimelineEntry = {
  id: 'recM233T9Bk8Y15xz', role: 'overview',
  label: 'Возведение основного корпуса', dating: period(1446, 1515, true),
  source: source('King’s College · 1446, 1515', '25 July 1446 … by 1515'),
};

export const chapel: Building = {
  id: '4be29573-1d63-43ab-90da-0438d4b923dc',
  label: 'Капелла Королевского колледжа в Кембридже',
  entries: [
    { id: 'kings-foundation', label: 'Закладка первого камня',
      dating: { kind: 'event', when: { year: 1446, precision: 'exact' } },
      source: source('King’s College · 1446', '1446-07-25') },
    { id: 'kings-walls', label: 'Фундаменты и стены', dating: period(1446, 1461),
      source: source('King’s College · 1446–1461', '1446 … by 1461') },
    { id: 'kings-slow', label: 'Работы шли медленно', role: 'slowdown', dating: period(1461, 1483),
      source: source('King’s College · 1461–1483', '1461 … 1483') },
    { id: 'kings-main', label: 'Возобновление работ и завершение основного корпуса',
      dating: period(1508, 1515, true),
      source: source('King’s College · 1508, 1515', '1508 … by 1515') },
    { id: 'kings-roof', label: 'Корпус уже был под крышей', role: 'attested_by',
      dating: { kind: 'event', when: { year: 1512, precision: 'exact' } },
      source: source('King’s College · 1512', 'By 1512') },
  ],
};
