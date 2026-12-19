import { useLanguage } from '../language';
import type { TimelineEntry } from './records';
import { keyLabels, isAlteration, timelineKey, type SymbolKind } from './timelineKey';

const glyphs: Record<SymbolKind, string> = {
  cursor: 'cursor', by: 'period by-end', attested: 'event by-event', slow: 'period slowdown', hiatus: 'period hiatus',
  extent: 'period extent', period: 'period', change: 'period alteration', start: 'period soft-start', end: 'period soft-end',
  event: 'event', circa: 'event circa', window: 'window', alternatives: 'alternatives',
  gap: 'break', connector: 'connector', selected: 'selected', disputed: 'disputed',
};

function Sample({ kind, active }: { kind: SymbolKind; active?: TimelineEntry }) {
  const date = active?.dating;
  const symbol = kind === 'selected' && active && date
    ? date.kind === 'event' && date.when.precision === 'circa' ? 'circa'
    : active.role === 'extent' ? 'extent' : isAlteration(active) ? 'change' : active.role === 'construction_hiatus' ? 'hiatus'
    : active.role === 'slowdown' ? 'slow' : active.role === 'attested_by' ? 'attested'
    : date.kind === 'period' && date.end.precision === 'by' ? 'by'
    : active.otherAccounts?.length ? 'disputed' : date.kind
    : kind;
  return <span aria-hidden="true" className={['mark key-symbol', glyphs[symbol], kind === 'selected' && 'selected'].filter(Boolean).join(' ')}>
    {kind === 'gap' ? '//' : symbol === 'alternatives'
      ? <><span className="candidate" /><span className="candidate" /></>
      : <><span className="ink" />{symbol === 'disputed' && <span className="ink second-account" />}</>}
  </span>;
}

export function TimelineKey({ entries, folded, linkedArt, separated, active, showYear }: {
  entries: readonly TimelineEntry[]; folded: boolean; linkedArt: boolean; separated?:boolean; showYear: boolean; active?: TimelineEntry;
}) {
  const { t } = useLanguage();
  return <details className="timeline-key">
    <summary>{t('Условные обозначения')}</summary>
    <ul>{timelineKey(entries, folded, linkedArt, showYear, separated).filter(k => active || k !== 'selected').map(kind =>
      <li key={kind}><Sample kind={kind} active={active} />{t(keyLabels[kind])}</li>
    )}</ul>
  </details>;
}
