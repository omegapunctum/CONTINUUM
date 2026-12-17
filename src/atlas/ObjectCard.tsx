import { useLanguage } from '../language';
import { Fragment, useId, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { describeDating } from '../domain/dating';
import { localRanges } from './localRanges';
import { formatYear } from '../domain/time';
import { entryDate, type Building, type Artwork, type TimelineEntry } from './records';
import { TimelineKey } from './TimelineKey';
import { art } from './artView';
import { parseYear, readYear, yearStops } from './yearReading';
import { branches, type Style } from './styleFocus';
import { reviewMode, type ReviewMode } from './proposal';
import { YearPicker } from './YearPicker';
import { YearContext } from './YearContext';
import { TimelineMark, markLabel } from './TimelineMark';

function canExplore(object: Building) {
  return !('medium' in object) && object.entries.length > 1 && !!object.entries[0].source;
}

export function ObjectCard({ object, related, initialEntry, opener, styleOf, preview }: {
  preview?: Building['entries'];
  styleOf: (object: Building | Artwork, entry?: TimelineEntry) => Style;
  opener: RefObject<HTMLButtonElement | null>;
  object: Building | Artwork; related?: Building | Artwork; initialEntry: TimelineEntry;
}) {
  const { language, t } = useLanguage();
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [current, setCurrent] = useState(object);
  const [mode, setMode] = useState(() => preview ? reviewMode(new URLSearchParams(location.search).get('review')) : null);
  const entries = mode === 'proposed' && preview ? preview : current.entries;
  const axis = mode && preview ? preview : entries;
  const supportsYears = canExplore(object);
  const [initialYear] = useState(() => supportsYears
    ? parseYear(new URLSearchParams(location.search).get('year'), yearStops(axis)) : undefined);
  const [selection, setSelection] = useState(() => {
    const linked = new URLSearchParams(location.search).get('entry');
    return { year: initialYear ?? describeDating(initialEntry.dating).first,
      preferred: initialYear === undefined ? initialEntry : entries.find(e => e.id === linked || e.claimId === linked) };
  });
  const { year } = selection;
  const reading = readYear(entries, year, selection.preferred);
  const { active } = reading;
  const stops = yearStops(axis);
  const explore = canExplore(current);
  const style = active && styleOf(current, active);
  const isArtwork = 'medium' in current;
  const next = current === object ? related : object;
  const artEntries = !isArtwork && next && 'medium' in next ? next.entries : undefined;
  const titleId = useId();
  const detailsId = useId();
  const ranges = localRanges(axis);
  const first = ranges[0][0];
  const last = ranges[ranges.length - 1][1];
  const singleYear = first === last;
  const axisYear = (year: number) => first >= 1000 ? String(year) : formatYear(year, language);
  const accounts = active ? [active, ...(active.otherAccounts ?? [])] : [];

  function updateLink(subject: Building, value?: number, entry?: TimelineEntry) {
    if (!object.entries[0].source) return;
    const url = new URL(location.href);
    url.searchParams.set('object', subject.id);
    url.searchParams.delete('entry');
    if (value === undefined) url.searchParams.delete('year');
    else {
      url.searchParams.set('year', String(value));
      if (entry) url.searchParams.set('entry', entry.claimId ?? entry.id);
    }
    history.replaceState(history.state, '', url);
  }

  function compare(version: ReviewMode) {
    if (mode === version) return;
    setMode(version);
    setSelection({ year, preferred: undefined });
    const url = new URL(location.href);
    url.searchParams.set('review', version);
    url.searchParams.delete('entry');
    history.replaceState(history.state, '', url);
  }

  function select(entry: TimelineEntry, subject: Building = current) {
    // When inspecting a second record at the same year, keep the cursor in place.
    const retain = subject === current && reading.context.includes(entry);
    const value = retain ? year : describeDating(entry.dating).first;
    setSelection({ year: value, preferred: entry });
    if ('medium' in subject) updateLink(object);
    else updateLink(subject, value, entry);
  }

  useLayoutEffect(() => {
    if (initialYear !== undefined && !dialog.current?.open) {
      opener.current?.focus({ preventScroll: true });
      dialog.current?.showModal();
    }
  }, [initialYear, opener]);

  useLayoutEffect(() => {
    if (dialog.current?.open) heading.current?.focus({ preventScroll: true });
  }, [current]);

  function open() {
    setCurrent(object);
    const value = describeDating(initialEntry.dating).first;
    setSelection({ year: value, preferred: initialEntry });
    if (supportsYears) updateLink(object, value, initialEntry);
    // Let the native dialog restore focus synchronously, including on a second tap.
    opener.current?.focus({ preventScroll: true });
    dialog.current?.showModal();
  }

  return <>
    <button className="card-opener" type="button" aria-haspopup="dialog" ref={opener} onClick={open}>
      {t('medium' in object ? 'О произведении' : 'О здании')} <span aria-hidden="true">↗</span>
    </button>
    <dialog className="object-card" ref={dialog} aria-labelledby={titleId} onClose={() => {
      updateLink(object);
      if (mode) {
        setMode(null);
        const url = new URL(location.href);
        url.searchParams.delete('review');
        history.replaceState(history.state, '', url);
      }
    }}>
      <div className="card-heading">
        <h2 id={titleId} ref={heading} tabIndex={-1}>{t(current.label)}</h2>
        <button type="button" className="close-card" aria-label={t('Закрыть карточку')}
          onClick={() => dialog.current?.close()}>×</button>
      </div>
      {mode && <div className="review-switch" role="group" aria-label={t('Сравнение версий')}>
        <button type="button" aria-pressed={mode === 'current'} onClick={() => compare('current')}>{t('Сейчас')}</button>
        <button type="button" aria-pressed={mode === 'proposed'} onClick={() => compare('proposed')}>{t('Предложение')} <span>+{(preview?.length ?? 0) - object.entries.length}</span></button>
      </div>}
      {!mode && style && style !== 'gothic' && style !== 'romanesque' &&
        <p className="campaign-style">{t('Готика')} › {t(branches[style])}</p>}
      {isArtwork && <div className="artwork-detail">
        <img src={art.find(row => row.object.id === current.id)?.symbol} alt="" />
        <p>{t(current.medium)}</p>
      </div>}
      {explore && <YearPicker year={year} stops={stops} onChange={value => {
        setSelection({ year: value, preferred: undefined });
        updateLink(current, value);
      }} />}
      {!singleYear && <div className="object-axis" role="group" aria-label={t(isArtwork ? 'Хронология произведения' : 'Хронология здания')}>
        <div className={['local-ranges', (ranges.length > 1 || (explore && axis.some(e => e.dating.kind === 'event'))) && 'folded', artEntries && 'with-art'].filter(Boolean).join(' ')}>
          {ranges.map(([from, to], index) => <Fragment key={from}>
            {index > 0 && <span className="axis-break" data-in-gap={year > ranges[index - 1][1] && year < from}
              role="img" aria-label={t('Промежуток между показанными записями') + ' · ' + ranges[index - 1][1] + '–' + from}
              title={t('Промежуток между показанными записями')}>
              <span aria-hidden="true">//</span>
              <small>{axisYear(ranges[index - 1][1])}–{axisYear(from)}</small>
            </span>}
            <div className="object-rail" style={{ flexGrow: Math.max(1, to - from) }}>
              {explore && year >= from && year <= to && <span className="year-cursor" aria-hidden="true"
                style={{ left: (year - from) / (to - from) * 100 + '%' }} />}
              {entries.map(entry =>
                <TimelineMark key={entry.id} item={entry}
                  range={[from, to]}
                  selected={active?.id === entry.id} detailsId={detailsId}
                  compact artRow={artEntries?.includes(entry)} onSelect={() => select(entry)} />)}
            </div>
          </Fragment>)}
        </div>
        <div className="object-years" aria-hidden="true">
          <span>{axisYear(first)}</span>
          <span>{axisYear(last)}</span>
        </div>
      </div>}
      <div className="object-detail" id={detailsId} aria-live="polite" aria-atomic="true">
        {active ? <>
        {active.role !== 'construction_hiatus' && <p>{t(explore && active.dating.kind === 'period' && active.role !== 'slowdown'
          ? 'Период на шкале' : markLabel(active))}</p>}
        <h3>{t(active.label)}</h3>
        {accounts.length > 1 ? <p>{t('Источники расходятся в годе начала работ.')}</p>
          : (!explore || entryDate(active, language) !== String(year)) && <p>{entryDate(active, language)}</p>}
        {active.role === 'attested_in_use' && <p className="reading-note">{t('Запись не устанавливает дату завершения собора.')}</p>}
        </> : <>
          <h3>{t('За этот год нет записей')}</h3>
          <p>{t('Пробел в данных не означает остановку работ.')}</p>
        </>}
      </div>
      {accounts.map(({ dating, source }) => source && <div key={source.url + source.locator}>
        <a className="date-source" href={source.url} target="_blank" rel="noreferrer"
          title={source.locator}>
          {accounts.length === 1 ? t('Источник') + ' · ' + t(source.title ?? source.locator) :
            describeDating(dating, language, false).text + ' · ' + t(source.title ?? source.locator)} ↗︎
        </a>
      </div>)}
      {explore && <YearContext reading={reading} onSelect={select} />}
      {!singleYear && <TimelineKey key={current.id} active={active} showYear={explore} entries={entries}
        folded={ranges.length > 1} linkedArt={Boolean(artEntries)} />}
      {next && <button className="related-object" type="button" onClick={() => {
        // The artwork and its host share the installation entry.
        const shared = next.entries.find(entry => current.entries.includes(entry));
        select(shared ?? next.entries[0], next);
        setCurrent(next);
      }}>{t(isArtwork ? 'К собору' : 'К витражу')} · {t(next.label)}</button>}
    </dialog>
  </>;
}
