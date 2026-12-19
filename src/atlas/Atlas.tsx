import { useLanguage } from '../language';
import { type CSSProperties, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { describeDating } from '../domain/dating';
import { bounds as historicalBounds, startRange, stylePosition, zoomLevel } from './lens';
import { durham, santiago, saintDenis, florence, rotonda, campaignStyle } from './campaigns';
import durhamSymbol from './symbols/durham.svg';
import santiagoSymbol from './symbols/santiago.svg';
import denisSymbol from './symbols/saint-denis.svg';
import domeSymbol from './symbols/florence.svg';
import villaSymbol from './symbols/rotonda.svg';
import { formatYear, yearToX } from '../domain/time';
import { entryDate, type TimelineEntry } from './records';
import { cologne } from './cologne';
import cologneSymbol from './symbols/cologne.svg';
import { caption } from './phaseCaption';
import { campaignRows } from './campaignRows';
import { canterbury } from './canterbury';
import canterburySymbol from './symbols/canterbury.svg';
import { chapel, chapelOverview } from './cambridge';
import chapelSymbol from './symbols/kings.svg';
import { amiens } from './amiens';
import { chartresWithWestRose, westRose } from './westRose';
import { withEvents } from './proposal';
import { EntityPreview } from './EntityPreview';
import { usePreview } from './usePreview';
import { ObjectCard } from './ObjectCard';
import { TimelineMark, kindLabels } from './TimelineMark';
import { examples, gallery } from './example';

import { rulerYears, type YearRange } from '../domain/viewport';
import { useAtlasNavigation } from './useAtlasNavigation';

import { art } from './artView';
import { winchesterBible } from './art';
import { emphasis, parseFocus, type Focus, type Style } from './styleFocus';
import { StyleHeading } from './StyleHeading';
import chartresSymbol from './symbols/chartres.svg';
import amiensSymbol from './symbols/amiens.svg';

const architecture = [
  { object: chartresWithWestRose, symbol: chartresSymbol },
  { object: amiens, symbol: amiensSymbol },
  { object: chapel, symbol: chapelSymbol },
  { object: canterbury, symbol: canterburySymbol },
  { object: cologne, symbol: cologneSymbol },
  { object: santiago, symbol: santiagoSymbol },
  { object: durham, symbol: durhamSymbol },
  { object: saintDenis, symbol: denisSymbol },
  { object: florence, symbol: domeSymbol },
  { object: rotonda, symbol: villaSymbol },
];

const overview = [...architecture, ...art];
const additions = typeof __REVIEW_ADDITIONS__ === 'undefined' ? null : __REVIEW_ADDITIONS__;
const previews = new Map(architecture.map(({ object }) => [object.id, withEvents(object, additions)]));

function overviewEntry(subject: typeof overview[number]['object']) {
  return subject === chapel ? chapelOverview : subject.entries[0];
}

type Row = typeof overview[number];
function resolveEntry(subject:Row['object'], params:URLSearchParams) {
  const id = params.get('mark') ?? params.get('entry');
  return subject.entries.find(item => (item.id === id || item.claimId === id) &&
    (subject === westRose || !westRose.entries.includes(item))) ?? overviewEntry(subject);
}
function saveRange(url:URL, range:YearRange) {
  url.searchParams.set('view',Math.round(range[0])+'-'+Math.round(range[1]));
  url.searchParams.delete('era');
}
const owner = (entry?: TimelineEntry) => overview.find(row => overviewEntry(row.object) === entry)
  ?? architecture.find(row => entry && row.object.entries.includes(entry));

function overviewStyle(subject: typeof overview[number]['object'], entry?: TimelineEntry): Style {
  const scoped = campaignStyle(entry ?? overviewEntry(subject));
  if (scoped) return scoped;
  if (entry && subject !== chapel && entry !== overviewEntry(subject)) return null;
  if (subject === chartresWithWestRose || subject === amiens || subject === cologne) return 'high';
  if (subject === canterbury) return 'early-english';
  if (subject === chapel) return 'perpendicular';
  if (subject === westRose) return 'gothic';
  if (subject === winchesterBible) return 'romanesque';
  return null;
}

const architectureRows = architecture.flatMap(row => {
  const items = row.object.entries.filter(entry => !westRose.entries.includes(entry));
  return items.map(item => ({ ...row, item }));
});
const overviewRows = architecture.map(row => ({...row, item:overviewEntry(row.object)}));
const demonstration = {
  initialRange: [-4, 6] as YearRange, bounds: [-8, 10] as YearRange,
};

export function Atlas({ demo = false }: { demo?: boolean }) {
  const bounds = demo ? demonstration.bounds : historicalBounds;
  const { language, t } = useLanguage();
  const [active, setActive] = useState<TimelineEntry | undefined>(() => {
    if (demo) return examples[0];
    const params = new URLSearchParams(location.search);
    const id = params.get('object');
    // Existing links use the reader slug. Editorial imports can replace the object ID.
    if (id === 'amiens-notre-dame') return amiens.entries[0];
    const match = overview.find(row => row.object.id === id);
    return match && resolveEntry(match.object,params);
  });
  const [detail, setDetail] = useState(() => {
    const params = new URLSearchParams(location.search);
    return !demo && !!active && (params.has('year') || params.get('detail') === '1');
  });
  const [initialRange] = useState<YearRange>(() => {
    if (demo) return demonstration.initialRange;
    const params = new URLSearchParams(location.search);
    const anchor = active && describeDating(active.dating);
    return startRange(params, anchor && (anchor.first + anchor.last) / 2);
  });
  const pointer = useRef('');
  const preview = usePreview();
  const [focus, setFocus] = useState(() => demo ? null : parseFocus(new URLSearchParams(location.search).get('style')));
  function changeStyle(value: Focus) {
    preview.hide();
    setFocus(value);
    const url = new URL(location.href);
    if (value) url.searchParams.set('style', value);
    else url.searchParams.delete('style');
    history.replaceState(history.state, '', url);
  }
  const object = demo
    ? (active && gallery.entries.includes(active) ? gallery : undefined)
    : owner(active)?.object;
  const related = object === westRose ? chartresWithWestRose
    : object?.id === westRose.hostId ? westRose : undefined;
  const { plot, width, range, step } = useAtlasNavigation(initialRange, bounds);
  const picked = preview.peek ?? active;
  const shown = owner(picked)?.object;

  function select(subject: Row['object'], item: TimelineEntry, expand: boolean) {
    preview.hide();
    setActive(item);
    const url = new URL(location.href);
    saveRange(url,range);
    url.searchParams.set('object', subject.id);
    if (item === overviewEntry(subject)) url.searchParams.delete('mark');
    else url.searchParams.set('mark',item.id);
    for (const key of ['year','entry','review','detail']) url.searchParams.delete(key);
    history.replaceState(null, '', url);
    if (expand) {
      url.searchParams.set('detail','1');
      history.pushState({ card: true }, '', url);
      setDetail(true);
    }
  }

  function restore() {
    const anchor = plot.current?.querySelector<HTMLButtonElement>('.illustrated[aria-pressed=true]');
    anchor?.focus({ preventScroll:true });
    preview.hide();
  }

  const previousDetail = useRef(detail);
  useLayoutEffect(() => {
    // The modal keeps the background inert until React has removed it.
    if (previousDetail.current && !detail) restore();
    previousDetail.current = detail;
  }, [detail]);

  function dismiss() {
    if (preview.peek && preview.peek !== active) { preview.hide(); return; }
    restore();
    setActive(undefined);
    const url = new URL(location.href);
    url.searchParams.delete('object');
    url.searchParams.delete('mark');
    history.replaceState(null, '', url);
  }

  useEffect(() => {
    function back() {
      const params = new URLSearchParams(location.search);
      const expanded = params.get('detail') === '1' || params.has('year');
      setDetail(expanded);
      const subject = overview.find(row => row.object.id === params.get('object'));
      if (subject) setActive(resolveEntry(subject.object,params));
      setFocus(parseFocus(params.get('style')));
    }
    function key(event: KeyboardEvent) {
      if (event.key === 'Escape' && !demo && !detail && picked) dismiss();
    }
    window.addEventListener('popstate', back);
    window.addEventListener('keydown', key);
    return () => {
      window.removeEventListener('popstate', back);
      window.removeEventListener('keydown', key);
    };
  });

  function closeCard() {
    if (!demo && history.state?.card) history.back();
    else {
      const url = new URL(location.href);
      for (const key of ['year','entry','review','detail']) url.searchParams.delete(key);
      if (object && !demo) url.searchParams.set('object', object.id);
      history.replaceState(null, '', url);
      setDetail(false);
    }
  }
  const ticks = rulerYears(range, width, demo || width > 640 ? 96 : 56);
  const percent = (year: number) => yearToX(year, range[0], range[1], 100);
  const span = range[1] - range[0];
  useEffect(() => {
    if (demo || detail) return;
    const timer = window.setTimeout(() => {
      const url = new URL(location.href);
      saveRange(url,range);
      history.replaceState(history.state,'',url);
    },180);
    return () => clearTimeout(timer);
  },[range,demo,detail]);

  const level = zoomLevel(range,width);
  const close = level === 'phases';
  const display = close ? architectureRows : overviewRows;
  const temples = display.filter(row=>row.object!==rotonda);
  const houses = display.filter(row=>row.object===rotonda);
  const radius = level === 'points' ? 23 : close ? Math.min(110,width/2) :
    width < 285 ? 26 : undefined;
  const placement = campaignRows(temples.map(row => row.item.dating),range,width,radius,level === 'points');
  const artRows = campaignRows(art.map(row => row.object.entries[0].dating),range,width,radius,level === 'points');
  const visible = (item:TimelineEntry) => {
    const {first,last} = describeDating(item.dating);
    return last >= range[0] && first <= range[1];
  };
  const hasHouses = houses.some(row => visible(row.item));
  function renderObject({ object: subject, symbol }: Row, slot: number, item = overviewEntry(subject)) {
    const classification = overviewStyle(subject,item);
    const tone = emphasis(classification, focus);
    const reduced = tone === 'dot' || level === 'points';
    const chosen = object === subject && (!close || active === item || (subject === chapel && active === chapelOverview && item === chapel.entries[0]));
    const {first,last} = describeDating(item.dating);
    const midpoint = percent((Math.max(first,range[0])+Math.min(last,range[1]))/2);
    const labelWidth = Math.min(212,width-4);
    const labelX = Math.max(labelWidth/2, Math.min(width-labelWidth/2,midpoint*width/100));
    return <div key={subject.id+item.id} className="track" data-subject={subject.id} data-entry={item.id}
      style={{ gridRow: ('medium' in subject ? 2 : 3) + slot,
        '--label-shift': (labelX - midpoint*width/100)+'px', '--caption-width':labelWidth+'px' } as CSSProperties}
      data-related={subject === related} data-muted={tone === 'muted'} data-tone={tone} data-reduced={reduced}
      onPointerMove={e => { if (e.pointerType === 'mouse' && !e.buttons) preview.enter(item); }}
      onPointerDown={e => { pointer.current = e.pointerType; preview.hide(); }}
      onPointerLeave={e => { if (e.pointerType === 'mouse') preview.leave(); }}
      onFocus={e => { if (e.target.matches(':focus-visible')) preview.focus(item); }}
      onBlur={preview.leave}>
      <TimelineMark symbol={symbol} point={reduced} label={t(subject.label)+(close ? ' · '+t(item.label) : '')} range={range} detailsId={picked === item ? "selection" : undefined}
        item={item} selected={chosen} onSelect={event => {
          select(subject, item, event.detail === 0 || pointer.current === 'mouse');
        }} />
      {close && !reduced && <div className="phase-caption" aria-hidden="true"
        style={{left:labelX,width:labelWidth}}>
        <span>{caption(subject.label,language,t)}</span>
        <strong>{entryDate(item,language)}</strong>
        <span>{caption(item.label,language,t)}</span>
      </div>}
    </div>;
  }

  return <main className="atlas">
      {demo && <h1>{t('Архитектура')}</h1>}
      {demo && <p className="fixture">{t('Демонстрационная шкала · вымышленные объекты и даты')}</p>}
      <section className={demo ? 'sheet' : 'sheet gothic-sheet'} data-level={demo ? undefined : level} data-style-focus={!!focus} aria-label={t('Хронология')}>
        {!demo && <StyleHeading position={stylePosition(range)} focus={focus} onChange={changeStyle} />}
        {demo && <div className="context">{t('Ансамбль галереи')}</div>}
        <div className="tracks" ref={plot} onWheelCapture={preview.hide}
          onPointerDownCapture={preview.hide}>
          {ticks.map(year => <i aria-hidden="true" key={year} className="guide" style={{left: percent(year) + '%'}} />)}
          {demo ? examples.map(item => <div className="track" key={item.id}>
            <TimelineMark range={range} detailsId="selection" item={item}
              selected={active === item} onSelect={() => setActive(item)} />
          </div>) : <>
            <section className="architecture-lane" aria-labelledby="architecture-heading">
              <h2 id="architecture-heading">{t('Архитектура')}</h2>
              <div className="use-label">{t('Храмы')}</div>
              {temples.map((row,i) => placement.has(i) && renderObject(row,placement.get(i)!,row.item))}
            </section>
            {hasHouses && <section className="architecture-lane house-lane" aria-label={t('Виллы')}>
              <div className="use-label">{t('Виллы')}</div>
              {houses.map(row => visible(row.item) && renderObject(row,0,row.item))}
            </section>}
            {!placement.size && !hasHouses && !artRows.size && <p className="no-records">{t('В этом интервале нет записей')}</p>}
            <section className="art-lane" aria-labelledby="art-heading">
              <h2 id="art-heading">{t('Искусство')}</h2>
              {art.map((row,i) => artRows.has(i) && renderObject(row,artRows.get(i)!))}
            </section>
          </>}
          <div className="ruler" aria-label={t('Годы')}>
            {ticks.map(year => <span key={year} style={{left: percent(year) + '%'}}>{demo ? formatYear(year, language) : year}</span>)}
          </div>
        </div>
        <div className="navigation" role="group" aria-label={t('Навигация по времени')}>
          <button type="button" aria-label={t('К более ранним годам')} disabled={range[0] <= bounds[0]} onClick={() => { preview.hide(); step(1, -.25); }}>←</button>
          <button type="button" aria-label={t('К более поздним годам')} disabled={range[1] >= bounds[1]} onClick={() => { preview.hide(); step(1, .25); }}>→</button>
          <button type="button" aria-label={t('Отдалить шкалу')} disabled={span >= bounds[1] - bounds[0]} onClick={() => { preview.hide(); step(1.5); }}>−</button>
          <button type="button" aria-label={t('Приблизить шкалу')} disabled={span <= 2} onClick={() => { preview.hide(); step(1 / 1.5); }}>+</button>
        </div>
      </section>
      {demo && <div id="selection" aria-live="polite">
        {active && <><span>{t(kindLabels[active.dating.kind])}</span>
          <h2>{t(active.label)}</h2><p>{entryDate(active, language)}</p></>}
        {object && <button className="card-opener" type="button" onClick={() => setDetail(true)}>{t('О здании')}</button>}
      </div>}
      {!demo && !detail && shown && picked &&
        <EntityPreview key={shown.id} object={shown} entry={picked} style={overviewStyle(shown,picked)}
          pinned={picked === active} hold={preview.hold} leave={preview.leave}
          open={() => select(shown,picked,true)} dismiss={dismiss} />}
      {detail && active && object &&
        <ObjectCard key={object.id} object={object} preview={previews.get(object.id)} onDismiss={closeCard}
          related={related} styleOf={overviewStyle} initialEntry={active === chapelOverview ? chapel.entries[0] : active} />}
    </main>;
}
