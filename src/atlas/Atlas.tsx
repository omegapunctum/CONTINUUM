import { useState } from 'react';
import { formatYear, yearToX } from '../domain/time';
import { entryDate, type TimelineEntry } from './records';
import { chartres } from './chartres';
import { ObjectCard } from './ObjectCard';
import { TimelineMark, kindLabels } from './TimelineMark';
import { examples, gallery } from './example';

import { rulerYears, type YearRange } from '../domain/viewport';
import { useAtlasNavigation } from './useAtlasNavigation';

const historical = {
  title: chartres.label, context: 'Шартр, Франция · Высокая готика',
  building: chartres, entries: chartres.entries,
  initialRange: [1188, 1238] as YearRange, bounds: [1180, 1250] as YearRange,
};
const demonstration = {
  title: 'Архитектура', context: 'Ансамбль галереи',
  building: gallery, entries: examples,
  initialRange: [-4, 6] as YearRange, bounds: [-8, 10] as YearRange,
};
export function Atlas({ demo = false }: { demo?: boolean }) {
  const { title, context, building, entries, initialRange, bounds } = demo ? demonstration : historical;
  const [active, setActive] = useState<TimelineEntry>(entries[0]);
  const { plot, width, range, step } = useAtlasNavigation(initialRange, bounds);
  const ticks = rulerYears(range, width);
  const percent = (year: number) => yearToX(year, range[0], range[1], 100);
  const span = range[1] - range[0];
  return <>
    <header><a className="brand" href="/" aria-label="CONTINUUM — главная">CONTINUUM</a></header>
    <main className="atlas">
      <h1>{title}</h1>
      {demo && <p className="fixture">Демонстрационная шкала · вымышленные объекты и даты</p>}
      <section className="sheet" aria-label="Хронология">
        <div className="context">{context}</div>
        <div className="tracks" ref={plot}>
          {ticks.map(year => <i aria-hidden="true" key={year} className="guide" style={{left: percent(year) + '%'}} />)}
          {entries.map(item => <div className="track" key={item.id}>
            <TimelineMark range={range} detailsId="selection" item={item} selected={active.id === item.id} onSelect={() => setActive(item)} />
          </div>)}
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
        <span>{kindLabels[active.dating.kind]}</span>
        <h2>{active.label}</h2><p>{entryDate(active)}</p>
      </div>
      {building.entries.some(entry => entry.id === active.id) &&
        <ObjectCard building={building} initialEntry={active} />}
    </main>
  </>;
}
