import { isAlteration } from './timelineKey';
import { useLanguage } from '../language';
import { describeDating } from '../domain/dating';
import { yearToX } from '../domain/time';
import { entryDate, type TimelineEntry } from './records';

export const kindLabels = {
  event: 'Событие', window: 'Возможное время события',
  alternatives: 'Варианты датировки события', period: 'Период работ',
};

export function markLabel(item: TimelineEntry) {
  if (item.role === 'extent') return 'Общий интервал с перерывами';
  if (isAlteration(item)) return 'Изменение здания';
  if (item.role === 'attested_in_use') return 'Свидетельство использования';
  if (item.role === 'attested_by') return 'Состояние к указанному году';
  if (item.role === 'construction_hiatus') return 'Перерыв в строительстве';
  if (item.role === 'slowdown') return 'Замедление работ';
  if (item.role === 'overview') return 'Общий период строительства';
  return kindLabels[item.dating.kind];
}

export function TimelineMark({ item, selected, onSelect, onHint, point, range, detailsId, label, symbol, compact = false, artRow = false }: {
  point?: boolean;
  onHint?: (entry?: TimelineEntry) => void;
  item: TimelineEntry; selected: boolean; onSelect: React.MouseEventHandler<HTMLButtonElement>;
  range: readonly [number, number]; detailsId?: string; label?: string; symbol?: string; compact?: boolean; artRow?: boolean;
}) {
  const { language, t } = useLanguage();
  const percent = (year: number) => yearToX(year, range[0], range[1], 100);
  const date = item.dating;
  const { first, last } = describeDating(date);
  const candidates = date.kind === 'alternatives'
    ? [...new Set(date.years)].filter(year => year >= range[0] && year <= range[1]) : undefined;
  if (last < range[0] || first > range[1] || candidates?.length === 0) return null;
  const left = candidates ? Math.min(...candidates) : Math.max(first, range[0]);
  const right = candidates ? Math.max(...candidates) : Math.min(last, range[1]);
  const single = first === last || candidates?.length === 1;
  const approximate = date.kind === 'event' && date.when.precision === 'circa';
  const className = ['mark', item.role === 'extent' && 'extent', isAlteration(item) && 'alteration', item.role === 'construction_hiatus' && 'hiatus', item.role === 'slowdown' && 'slowdown',
    item.role === 'overview' && 'overview-period', item.role === 'attested_by' && 'by-event',
    date.kind === 'period' && right === last && date.end.precision === 'by' && 'by-end', symbol && 'illustrated', artRow && 'local-art', date.kind, item.otherAccounts?.length && 'disputed-start', single && 'single', approximate && 'circa',
    date.kind === 'period' && left === first && date.start.precision === 'circa' && 'soft-start',
    date.kind === 'period' && right === last && date.end.precision === 'circa' && 'soft-end'].filter(Boolean).join(' ');
  return <button className={className} style={point
    ? { left:percent((left+right)/2)+'%',width:44,transform:'translateX(-50%)' }
    : {left: percent(left) + '%', width: percent(right) - percent(left) + '%'}}
    onPointerEnter={event => { if (event.pointerType === 'mouse') onHint?.(item); }}
    onPointerLeave={() => onHint?.()}
    onFocus={event => { if (event.target.matches(':focus-visible')) onHint?.(item); }}
    onBlur={() => onHint?.()}
    type="button" aria-pressed={selected} aria-controls={detailsId} aria-haspopup={symbol ? 'dialog' : undefined}
    aria-label={[t(label ?? item.label), t(markLabel(item)), entryDate(item, language)].join(', ')} onClick={onSelect}>
    {candidates
      ? candidates.map(year => <span className="candidate" aria-hidden="true" key={year}
        style={{left: (single ? 50 : yearToX(year, left, right, 100)) + '%'}} />)
      : <span className="ink" aria-hidden="true" />}
    {compact && item.otherAccounts?.map(account =>
      <span className="ink second-account" key={account.source.url} aria-hidden="true"
        style={{left: yearToX(describeDating(account.dating).first, first, last, 100) + '%'}} />)}
    {symbol && <img className="object-symbol" src={symbol} alt="" draggable={false} />}
    {!compact && !symbol && <span className="mark-label">{t(label ?? item.shortLabel ?? item.label)}</span>}
  </button>;
}
