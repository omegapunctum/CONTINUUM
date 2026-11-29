import { describeDating } from '../domain/dating';
import { yearToX } from '../domain/time';
import type { Example } from './example';

export const kindLabels = {
  event: 'Событие', window: 'Возможное время события',
  alternatives: 'Варианты датировки события', period: 'Период работ',
};

export function TimelineMark({ item, selected, onSelect, range, detailsId, compact = false }: {
  item: Example; selected: boolean; onSelect: () => void;
  range: readonly [number, number]; detailsId: string; compact?: boolean;
}) {
  const percent = (year: number) => yearToX(year, range[0], range[1], 100);
  const date = item.dating;
  const { first, last, text } = describeDating(date);
  const candidates = date.kind === 'alternatives'
    ? [...new Set(date.years)].filter(year => year >= range[0] && year <= range[1]) : undefined;
  if (last < range[0] || first > range[1] || candidates?.length === 0) return null;
  const left = candidates ? Math.min(...candidates) : Math.max(first, range[0]);
  const right = candidates ? Math.max(...candidates) : Math.min(last, range[1]);
  const single = first === last || candidates?.length === 1;
  const approximate = date.kind === 'event' && date.when.precision === 'circa';
  const className = ['mark', date.kind, single && 'single', approximate && 'circa',
    date.kind === 'period' && left === first && date.start.precision === 'circa' && 'soft-start',
    date.kind === 'period' && right === last && date.end.precision === 'circa' && 'soft-end'].filter(Boolean).join(' ');
  return <button className={className} style={{left: percent(left) + '%', width: percent(right) - percent(left) + '%'}}
    type="button" aria-pressed={selected} aria-controls={detailsId}
    aria-label={[item.label, kindLabels[date.kind], text].join(', ')} onClick={onSelect}>
    {candidates
      ? candidates.map(year => <span className="candidate" aria-hidden="true" key={year}
        style={{left: (single ? 50 : yearToX(year, left, right, 100)) + '%'}} />)
      : <span className="ink" aria-hidden="true" />}
    {!compact && <span className="mark-label">{item.label}</span>}
  </button>;
}
