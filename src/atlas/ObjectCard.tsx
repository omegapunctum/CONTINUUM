import { useLanguage } from '../language';
import { Fragment, useId, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { describeDating } from '../domain/dating';
import { localRanges } from './localRanges';
import { formatYear } from '../domain/time';
import { entryDate, type Building, type Artwork, type TimelineEntry } from './records';
import { TimelineKey } from './TimelineKey';
import { art } from './artView';
import { TimelineMark, kindLabels } from './TimelineMark';

export function ObjectCard({ object, related, initialEntry, opener }: {
  opener: RefObject<HTMLButtonElement | null>;
  object: Building | Artwork; related?: Building | Artwork; initialEntry: TimelineEntry;
}) {
  const { language, t } = useLanguage();
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [current, setCurrent] = useState(object);
  const [active, setActive] = useState(initialEntry);
  const isArtwork = 'medium' in current;
  const next = current === object ? related : object;
  const artEntries = !isArtwork && next && 'medium' in next ? next.entries : undefined;
  const titleId = useId();
  const detailsId = useId();
  const ranges = localRanges(current.entries);
  const first = ranges[0][0];
  const last = ranges[ranges.length - 1][1];
  const singleYear = first === last;
  const axisYear = (year: number) => first >= 1000 ? String(year) : formatYear(year, language);
  const accounts = [active, ...(active.otherAccounts ?? [])];

  useLayoutEffect(() => {
    if (dialog.current?.open) heading.current?.focus({ preventScroll: true });
  }, [current]);

  function open() {
    setCurrent(object);
    setActive(initialEntry);
    // Let the native dialog restore focus synchronously, including on a second tap.
    opener.current?.focus({ preventScroll: true });
    dialog.current?.showModal();
  }

  return <>
    <button className="card-opener" type="button" aria-haspopup="dialog" ref={opener} onClick={open}>
      {t('medium' in object ? 'О произведении' : 'О здании')} <span aria-hidden="true">↗</span>
    </button>
    <dialog className="object-card" ref={dialog} aria-labelledby={titleId}>
      <div className="card-heading">
        <h2 id={titleId} ref={heading} tabIndex={-1}>{t(current.label)}</h2>
        <button type="button" className="close-card" aria-label={t('Закрыть карточку')}
          onClick={() => dialog.current?.close()}>×</button>
      </div>
      {isArtwork && <div className="artwork-detail">
        <img src={art.find(row => row.object.id === current.id)?.symbol} alt="" />
        <p>{t(current.medium)}</p>
      </div>}
      {!singleYear && <div className="object-axis" role="group" aria-label={t(isArtwork ? 'Хронология произведения' : 'Хронология здания')}>
        <div className={['local-ranges', ranges.length > 1 && 'folded', artEntries && 'with-art'].filter(Boolean).join(' ')}>
          {ranges.map(([from, to], index) => <Fragment key={from}>
            {index > 0 && <span className="axis-break"
              role="img" aria-label={t('Промежуток между показанными записями') + ' · ' + ranges[index - 1][1] + '–' + from}
              title={t('Промежуток между показанными записями')}>
              <span aria-hidden="true">//</span>
              <small>{axisYear(ranges[index - 1][1])}–{axisYear(from)}</small>
            </span>}
            <div className="object-rail" style={{ flexGrow: Math.max(1, to - from) }}>
              {current.entries.map(entry =>
                <TimelineMark key={entry.id} item={entry}
                  range={[from, to]}
                  selected={active.id === entry.id} detailsId={detailsId}
                  compact artRow={artEntries?.includes(entry)} onSelect={() => setActive(entry)} />)}
            </div>
          </Fragment>)}
        </div>
        <div className="object-years" aria-hidden="true">
          <span>{axisYear(first)}</span>
          <span>{axisYear(last)}</span>
        </div>
      </div>}
      <div className="object-detail" id={detailsId} aria-live="polite" aria-atomic="true">
        <p>{t(active.role === 'attested_in_use' ? 'Свидетельство использования' : kindLabels[active.dating.kind])}</p>
        <h3>{t(active.label)}</h3>
        {accounts.length === 1 ? <p>{entryDate(active, language)}</p> : <p>{t('Источники расходятся в годе начала работ.')}</p>}
      </div>
      {accounts.map(({ dating, source }) => source && <div key={source.url + source.locator}>
        <a className="date-source" href={source.url} target="_blank" rel="noreferrer"
          title={source.locator}>
          {accounts.length === 1 ? t('Источник') + ' · ' + source.locator :
            describeDating(dating, language, false).text + ' · ' + t(source.title ?? source.locator)} ↗︎
        </a>
      </div>)}
      {!singleYear && <TimelineKey key={current.id} active={active} entries={current.entries}
        folded={ranges.length > 1} linkedArt={Boolean(artEntries)} />}
      {next && <button className="related-object" type="button" onClick={() => {
        // The artwork and its host share the installation entry.
        const shared = next.entries.find(entry => current.entries.includes(entry));
        setActive(shared ?? next.entries[0]);
        setCurrent(next);
      }}>{t(isArtwork ? 'К собору' : 'К витражу')} · {t(next.label)}</button>}
    </dialog>
  </>;
}
