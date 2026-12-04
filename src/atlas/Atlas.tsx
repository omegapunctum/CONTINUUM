import { useState } from 'react';
import { formatYear, yearToX } from '../domain/time';
import { entryDate, type TimelineEntry } from './records';
import { amiens } from './amiens';
import { chartresWithWestRose, westRose } from './westRose';
import roseIcon from './symbols/rose-window.svg';
import { ObjectCard } from './ObjectCard';
import { TimelineMark, kindLabels } from './TimelineMark';
import { examples, gallery } from './example';

import { rulerYears, type YearRange } from '../domain/viewport';
import { useAtlasNavigation } from './useAtlasNavigation';

const cathedrals = [chartresWithWestRose, amiens];
const historical = {
  title: 'Готические соборы', context: 'Франция',
  entries: cathedrals.map(building => building.entries[0]),
  initialRange: [1185, 1280] as YearRange, bounds: [1170, 1310] as YearRange,
};
const demonstration = {
  title: 'Архитектура', context: 'Ансамбль галереи', entries: examples,
  initialRange: [-4, 6] as YearRange, bounds: [-8, 10] as YearRange,
};
export function Atlas({ demo = false }: { demo?: boolean }) {
  const { title, context, entries, initialRange, bounds } = demo ? demonstration : historical;
  const [active, setActive] = useState<TimelineEntry>(entries[0]);
  const object = demo ? (gallery.entries.includes(active) ? gallery : undefined)
    : active === westRose.entries[0] ? westRose
    : cathedrals.find(candidate => candidate.entries[0] === active);
  const related = object === westRose ? chartresWithWestRose
    : object?.id === westRose.hostId ? westRose : undefined;
  const { plot, width, range, step } = useAtlasNavigation(initialRange, bounds);
  const ticks = rulerYears(range, width);
  const percent = (year: number) => yearToX(year, range[0], range[1], 100);
  const span = range[1] - range[0];
  return <>
    <header><a className="brand" href={import.meta.env.BASE_URL} aria-label="CONTINUUM — главная">CONTINUUM</a></header>
    <main className="atlas">
      <h1>{title}</h1>
      {demo && <p className="fixture">Демонстрационная шкала · вымышленные объекты и даты</p>}
      <section className="sheet" aria-label="Хронология">
        {demo && <div className="context">{context}</div>}
        <div className="tracks" ref={plot}>
          {ticks.map(year => <i aria-hidden="true" key={year} className="guide" style={{left: percent(year) + '%'}} />)}
          {entries.map((item, index) => <div className="track" key={item.id}>
            <TimelineMark label={demo ? undefined : cathedrals[index].label} range={range} detailsId="selection" item={item} selected={active.id === item.id} onSelect={() => setActive(item)} />
          </div>)}
          {!demo && <section className="art-lane" aria-labelledby="art-heading">
            <h2 id="art-heading">Искусство</h2>
            <div className="track">
              <TimelineMark label={westRose.label} symbol={roseIcon} range={range} detailsId="selection"
                item={westRose.entries[0]} selected={active === westRose.entries[0]}
                onSelect={() => setActive(westRose.entries[0])} />
            </div>
          </section>}
          <div className="ruler" aria-label="Годы">
            {ticks.map(year => <span key={year} style={{left: percent(year) + '%'}}>{formatYear(year)}</span>)}
          </div>
        </div>
        <div className="navigation" role="group" aria-label="Навигация по времени">
          <button type="button" aria-label="К более ранним годам" title="Раньше" disabled={range[0] <= bounds[0]} onClick={() => step(1, -.25)}>←</button>
          <button type="button" aria-label="К более поздним годам" title="Позже" disabled={range[1] >= bounds[1]} onClick={() => step(1, .25)}>→</button>
          <button type="button" aria-label="Отдалить шкалу" title="Отдалить" disabled={span >= bounds[1] - bounds[0]} onClick={() => step(1.5)}>−</button>
          <button type="button" aria-label="Приблизить шкалу" title="Приблизить" disabled={span <= 2} onClick={() => step(1 / 1.5)}>+</button>
        </div>
      </section>
      <div id="selection" aria-live="polite" aria-atomic="true">
        <span>{demo ? kindLabels[active.dating.kind] : object?.label}</span>
        <h2>{active.label}</h2><p>{entryDate(active)}</p>
      </div>
      {object &&
        <ObjectCard key={object.id} object={object} related={related} initialEntry={active} />}
    </main>
  </>;
}
