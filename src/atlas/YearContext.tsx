import { useLanguage } from '../language';
import { entryDate, type TimelineEntry } from './records';
import type { readYear } from './yearReading';

export function YearContext({ reading, onSelect }: {
  reading: ReturnType<typeof readYear>; onSelect: (entry: TimelineEntry) => void;
}) {
  const { language, t } = useLanguage();
  const { active, previous, next, alternative, context } = reading;
  const pause = active?.role === 'construction_hiatus';
  function row(title: string, entry: TimelineEntry) {
    return <button key={entry.id} className="year-reference" type="button" onClick={() => onSelect(entry)}
      aria-label={[t(title), entryDate(entry, language), t(entry.label)].join(' · ')} title={t(entry.label)}>
      <span>{t(title)}</span>
      <span><span className="reference-date">{entryDate(entry, language)}</span>{t(entry.label)}</span>
    </button>;
  }
  return <div className="year-context">
    {alternative && row('Другая датировка', alternative)}
    {context.map(item => row(item.dating.kind === 'period' ? 'Период на шкале' : 'В том же году', item))}
    {previous && (!active || active.dating.kind === 'event' || (pause && !context.length)) && row('Ранее на шкале', previous)}
    {(!active || (pause && !context.length)) && next && row('Далее на шкале', next)}
  </div>;
}
