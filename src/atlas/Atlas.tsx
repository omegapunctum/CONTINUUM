import { useRef, useState } from 'react';
import { formatYear, yearToX } from '../domain/time';
import { entryDate, type TimelineEntry } from './records';
import { amiens } from './amiens';
import { chartresWithWestRose, westRose } from './westRose';
import { ObjectCard } from './ObjectCard';
import { TimelineMark, kindLabels } from './TimelineMark';
import { examples, gallery } from './example';

import { rulerYears, type YearRange } from '../domain/viewport';
import { useAtlasNavigation } from './useAtlasNavigation';

import roseSymbol from './symbols/rose-window.svg';
import chartresSymbol from './symbols/chartres.svg';
import amiensSymbol from './symbols/amiens.svg';

const architecture = [
  { object: chartresWithWestRose, symbol: chartresSymbol },
  { object: amiens, symbol: amiensSymbol },
];
const art = [{ object: westRose, symbol: roseSymbol }];
const overview = [...architecture, ...art];

const historical = {
  initialRange: [1185, 1280] as YearRange, bounds: [1170, 1310] as YearRange,
};
const demonstration = {
  initialRange: [-4, 6] as YearRange, bounds: [-8, 10] as YearRange,
};

export function Atlas({ demo = false }: { demo?: boolean }) {
  const { initialRange, bounds } = demo ? demonstration : historical;
  const [active, setActive] = useState<TimelineEntry | undefined>(() => {
    if (demo) return examples[0];
    const id = new URLSearchParams(location.search).get('object');
    return overview.find(row => row.object.id === id)?.object.entries[0];
  });
  const opener = useRef<HTMLButtonElement>(null);
  const [styleFocused, setStyleFocused] = useState(false);
  const object = demo
    ? (active && gallery.entries.includes(active) ? gallery : undefined)
    : overview.find(row => row.object.entries[0] === active)?.object;
  const related = object === westRose ? chartresWithWestRose
    : object?.id === westRose.hostId ? westRose : undefined;
  const { plot, width, range, step } = useAtlasNavigation(initialRange, bounds);
  const ticks = rulerYears(range, width);
  const percent = (year: number) => yearToX(year, range[0], range[1], 100);
  const span = range[1] - range[0];

  function renderObject({ object: subject, symbol }: typeof overview[number]) {
    const item = subject.entries[0];
    function select() {
      if (active === item) {
        opener.current?.click();
        return;
      }
      setActive(item);
      const url = new URL(location.href);
      url.searchParams.set('object', subject.id);
      history.replaceState(history.state, '', url);
    }
    return <div key={subject.id} className="track" data-related={subject === related}>
      <TimelineMark symbol={symbol} label={subject.label} range={range} detailsId="selection"
        item={item} selected={active === item} onSelect={select} />
      <span className="campaign-caption" aria-hidden="true">{subject.label} · {entryDate(item)}</span>
    </div>;
  }

  return <>
    <header><a className="brand" href={import.meta.env.BASE_URL} aria-label="CONTINUUM — главная">CONTINUUM</a></header>
    <main className="atlas">
      {demo && <h1>Архитектура</h1>}
      {demo && <p className="fixture">Демонстрационная шкала · вымышленные объекты и даты</p>}
      <section className={demo ? 'sheet' : 'sheet gothic-sheet'} data-style-focus={styleFocused} aria-label="Хронология">
        {!demo && <h1 className="style-heading"><button type="button" aria-pressed={styleFocused}
            onClick={() => setStyleFocused(value => !value)}>Готика</button></h1>}
        {demo && <div className="context">Ансамбль галереи</div>}
        <div className="tracks" ref={plot}>
          {ticks.map(year => <i aria-hidden="true" key={year} className="guide" style={{left: percent(year) + '%'}} />)}
          {demo ? examples.map(item => <div className="track" key={item.id}>
            <TimelineMark range={range} detailsId="selection" item={item}
              selected={active === item} onSelect={() => setActive(item)} />
          </div>) : <>
            <section className="architecture-lane" aria-labelledby="architecture-heading">
              <h2 id="architecture-heading">Архитектура</h2>
              <div className="use-label">Храмы</div>
              {architecture.map(renderObject)}
            </section>
            <section className="art-lane" aria-labelledby="art-heading">
              <h2 id="art-heading">Искусство</h2>
              {art.map(renderObject)}
            </section>
          </>}
          <div className="ruler" aria-label="Годы">
            {ticks.map(year => <span key={year} style={{left: percent(year) + '%'}}>{demo ? formatYear(year) : year}</span>)}
          </div>
        </div>
        <div className="navigation" role="group" aria-label="Навигация по времени">
          <button type="button" aria-label="К более ранним годам" title="Раньше" disabled={range[0] <= bounds[0]} onClick={() => step(1, -.25)}>←</button>
          <button type="button" aria-label="К более поздним годам" title="Позже" disabled={range[1] >= bounds[1]} onClick={() => step(1, .25)}>→</button>
          <button type="button" aria-label="Отдалить шкалу" title="Отдалить" disabled={span >= bounds[1] - bounds[0]} onClick={() => step(1.5)}>−</button>
          <button type="button" aria-label="Приблизить шкалу" title="Приблизить" disabled={span <= 2} onClick={() => step(1 / 1.5)}>+</button>
        </div>
      </section>
      <div className={demo ? undefined : "overview-detail"}>
        <div id="selection" hidden={!active} aria-live="polite" aria-atomic="true">
          {active && <>
            <span>{demo ? kindLabels[active.dating.kind] : active.label}</span>
            <h2>{demo ? active.label : object?.label}</h2>
            <p>{entryDate(active)}</p>
          </>}
        </div>
        {active && object &&
          <ObjectCard key={object.id} object={object} related={related} initialEntry={active} opener={opener} />}
      </div>
    </main>
  </>;
}
