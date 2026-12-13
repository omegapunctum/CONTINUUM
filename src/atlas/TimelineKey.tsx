import { useLanguage } from '../language';
import type { TimelineEntry } from './records';
import { keyLabels, timelineKey, type SymbolKind } from './timelineKey';

const glyphs: Record<SymbolKind, string> = {
  period: 'period', start: 'period soft-start', end: 'period soft-end',
  event: 'event', circa: 'event circa', window: 'window', alternatives: 'alternatives',
  gap: 'break', connector: 'connector', selected: 'selected', disputed: 'disputed',
};

function Sample({ kind, active }: { kind: SymbolKind; active: TimelineEntry }) {
  const date = active.dating;
  const symbol = kind === 'selected'
    ? date.kind === 'event' && date.when.precision === 'circa' ? 'circa'
    : active.otherAccounts?.length ? 'disputed' : date.kind
    : kind;
  return <span aria-hidden="true" className={['mark key-symbol', glyphs[symbol], kind === 'selected' && 'selected'].filter(Boolean).join(' ')}>
    {kind === 'gap' ? '//' : symbol === 'alternatives'
      ? <><span className="candidate" /><span className="candidate" /></>
      : <><span className="ink" />{symbol === 'disputed' && <span className="ink second-account" />}</>}
  </span>;
}

export function TimelineKey({ entries, folded, linkedArt, active }: {
  entries: readonly TimelineEntry[]; folded: boolean; linkedArt: boolean; active: TimelineEntry;
}) {
  const { t } = useLanguage();
  return <details className="timeline-key">
    <summary>{t('Обозначения')}</summary>
    <ul>{timelineKey(entries, folded, linkedArt).map(kind =>
      <li key={kind}><Sample kind={kind} active={active} />{t(keyLabels[kind])}</li>
    )}</ul>
  </details>;
}
