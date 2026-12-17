import { useLanguage } from '../language';
import { useRef, useState } from 'react';
import { formatYear, yearToX } from '../domain/time';
import { entryDate, type TimelineEntry } from './records';
import { cologne } from './cologne';
import cologneSymbol from './symbols/cologne.svg';
import { campaignRows } from './campaignRows';
import { canterbury } from './canterbury';
import canterburySymbol from './symbols/canterbury.svg';
import { chapel, chapelOverview } from './cambridge';
import chapelSymbol from './symbols/kings.svg';
import { amiens } from './amiens';
import { chartresWithWestRose, westRose } from './westRose';
import { withEvents } from './proposal';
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
];

const overview = [...architecture, ...art];
const additions = typeof __REVIEW_ADDITIONS__ === 'undefined' ? null : __REVIEW_ADDITIONS__;
const previews = new Map(architecture.map(({ object }) => [object.id, withEvents(object, additions)]));

function overviewEntry(subject: typeof overview[number]['object']) {
  return subject === chapel ? chapelOverview : subject.entries[0];
}

function overviewStyle(subject: typeof overview[number]['object'], entry?: TimelineEntry): Style {
  if (entry && subject !== chapel && entry !== overviewEntry(subject)) return null;
  if (subject === chartresWithWestRose || subject === amiens || subject === cologne) return 'high';
  if (subject === canterbury) return 'early-english';
  if (subject === chapel) return 'perpendicular';
  if (subject === westRose) return 'gothic';
  if (subject === winchesterBible) return 'romanesque';
  return null;
}

const historical = {
  initialRange: [1125, 1540] as YearRange, bounds: [1100, 1570] as YearRange,
};
const demonstration = {
  initialRange: [-4, 6] as YearRange, bounds: [-8, 10] as YearRange,
};

export function Atlas({ demo = false }: { demo?: boolean }) {
  const { initialRange, bounds } = demo ? demonstration : historical;
  const { language, t } = useLanguage();
  const [active, setActive] = useState<TimelineEntry | undefined>(() => {
    if (demo) return examples[0];
    const id = new URLSearchParams(location.search).get('object');
    // Existing links use the reader slug. Editorial imports can replace the object ID.
    if (id === 'amiens-notre-dame') return amiens.entries[0];
    const match = overview.find(row => row.object.id === id);
    return match && overviewEntry(match.object);
  });
  const opener = useRef<HTMLButtonElement>(null);
  const [focus, setFocus] = useState(() => demo ? null : parseFocus(new URLSearchParams(location.search).get('style')));
  function changeStyle(value: Focus) {
    setFocus(value);
    const url = new URL(location.href);
    if (value) url.searchParams.set('style', value);
    else url.searchParams.delete('style');
    history.replaceState(history.state, '', url);
  }
  const object = demo
    ? (active && gallery.entries.includes(active) ? gallery : undefined)
    : overview.find(row => overviewEntry(row.object) === active)?.object;
  const related = object === westRose ? chartresWithWestRose
    : object?.id === westRose.hostId ? westRose : undefined;
  const { plot, width, range, step } = useAtlasNavigation(initialRange, bounds);
  const ticks = rulerYears(range, width);
  const percent = (year: number) => yearToX(year, range[0], range[1], 100);
  const span = range[1] - range[0];

  const placement = campaignRows(architecture.map(row => overviewEntry(row.object).dating), range, width);
  function renderObject({ object: subject, symbol }: typeof overview[number], slot?: number) {
    const item = overviewEntry(subject);
    const tone = emphasis(overviewStyle(subject), focus);
    function select() {
      if (active === item) {
        opener.current?.click();
        return;
      }
      setActive(item);
      const url = new URL(location.href);
      url.searchParams.set('object', subject.id);
      url.searchParams.delete('year');
      url.searchParams.delete('entry');
      url.searchParams.delete('review');
      history.replaceState(history.state, '', url);
    }
    return <div key={subject.id} className="track" style={slot === undefined ? undefined : { gridRow: 3 + slot }} data-related={subject === related} data-muted={tone === 'muted'} data-tone={tone}>
      <TimelineMark symbol={symbol} label={t(subject.label)} range={range} detailsId="selection"
        item={item} selected={active === item} onSelect={select} />
      <span className="campaign-caption" aria-hidden="true">{t(subject.label)} · {entryDate(item, language)}</span>
    </div>;
  }

  return <main className="atlas">
      {demo && <h1>{t('Архитектура')}</h1>}
      {demo && <p className="fixture">{t('Демонстрационная шкала · вымышленные объекты и даты')}</p>}
      <section className={demo ? 'sheet' : 'sheet gothic-sheet'} data-style-focus={!!focus} aria-label={t('Хронология')}>
        {!demo && <StyleHeading focus={focus} onChange={changeStyle} />}
        {demo && <div className="context">{t('Ансамбль галереи')}</div>}
        <div className="tracks" ref={plot}>
          {ticks.map(year => <i aria-hidden="true" key={year} className="guide" style={{left: percent(year) + '%'}} />)}
          {demo ? examples.map(item => <div className="track" key={item.id}>
            <TimelineMark range={range} detailsId="selection" item={item}
              selected={active === item} onSelect={() => setActive(item)} />
          </div>) : <>
            <section className="architecture-lane" aria-labelledby="architecture-heading">
              <h2 id="architecture-heading">{t('Архитектура')}</h2>
              <div className="use-label">{t('Храмы')}</div>
              {architecture.map((row, i) => renderObject(row, placement.get(i)))}
            </section>
            <section className="art-lane" data-stagger={width * 55 / span < 76} aria-labelledby="art-heading">
              <h2 id="art-heading">{t('Искусство')}</h2>
              {art.map(row => renderObject(row))}
            </section>
          </>}
          <div className="ruler" aria-label={t('Годы')}>
            {ticks.map(year => <span key={year} style={{left: percent(year) + '%'}}>{demo ? formatYear(year, language) : year}</span>)}
          </div>
        </div>
        <div className="navigation" role="group" aria-label={t('Навигация по времени')}>
          <button type="button" aria-label={t('К более ранним годам')} disabled={range[0] <= bounds[0]} onClick={() => step(1, -.25)}>←</button>
          <button type="button" aria-label={t('К более поздним годам')} disabled={range[1] >= bounds[1]} onClick={() => step(1, .25)}>→</button>
          <button type="button" aria-label={t('Отдалить шкалу')} disabled={span >= bounds[1] - bounds[0]} onClick={() => step(1.5)}>−</button>
          <button type="button" aria-label={t('Приблизить шкалу')} disabled={span <= 2} onClick={() => step(1 / 1.5)}>+</button>
        </div>
      </section>
      <div className={demo ? undefined : "overview-detail"}>
        <div id="selection" hidden={!active} aria-live="polite" aria-atomic="true">
          {active && <>
            <span>{t(demo ? kindLabels[active.dating.kind] : active.label)}</span>
            <h2>{t(demo ? active.label : object?.label ?? '')}</h2>
            <p>{entryDate(active, language)}</p>
          </>}
        </div>
        {active && object &&
          <ObjectCard key={object.id} object={object} preview={previews.get(object.id)}
            related={related} styleOf={overviewStyle} initialEntry={object === chapel ? chapel.entries[0] : active} opener={opener} />}
      </div>
    </main>;
}
