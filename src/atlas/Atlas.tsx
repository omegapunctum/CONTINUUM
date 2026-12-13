import { useState } from 'react';
import { formatYear, yearToX } from '../domain/time';
import { entryDate, type TimelineEntry } from './records';
import { amiens } from './amiens';
import { chartres } from './chartres';
import { ObjectCard } from './ObjectCard';
import { TimelineMark, kindLabels } from './TimelineMark';
import { examples, gallery } from './example';

import { rulerYears, type YearRange } from '../domain/viewport';
import { useAtlasNavigation } from './useAtlasNavigation';

import chartresSymbol from './symbols/chartres.svg';
import amiensSymbol from './symbols/amiens.svg';

const symbols = new Map([[chartres.id, chartresSymbol], [amiens.id, amiensSymbol]]);
const cathedrals = [chartres, amiens];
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
  const [hasSelection, setHasSelection] = useState(demo);
  const [styleFocused, setStyleFocused] = useState(false);
  const buildings = demo ? [gallery] : cathedrals;
  const building = buildings.find(candidate => candidate.entries.some(entry => entry.id === active.id));
  const { plot, width, range, step } = useAtlasNavigation(initialRange, bounds);
  const ticks = rulerYears(range, width);
  const percent = (year: number) => yearToX(year, range[0], range[1], 100);
  const span = range[1] - range[0];
  return <>
    <header><a className="brand" href={import.meta.env.BASE_URL} aria-label="CONTINUUM — главная">CONTINUUM</a></header>
    <main className="atlas">
      {demo && <h1>{title}</h1>}
      {demo && <p className="fixture">Демонстрационная шкала · вымышленные объекты и даты</p>}
      <section className={demo ? 'sheet' : 'sheet gothic-sheet'} data-style-focus={styleFocused} aria-label="Хронология">
        {!demo && <>
          <h1 className="style-heading"><button type="button" aria-pressed={styleFocused}
            onClick={() => setStyleFocused(value => !value)}>Готика</button></h1>
          <div className="use-label">Храмы</div>
        </>}
        {demo && <div className="context">{context}</div>}
        <div className="tracks" ref={plot}>
          {ticks.map(year => <i aria-hidden="true" key={year} className="guide" style={{left: percent(year) + '%'}} />)}
          {entries.map((item, index) => <div className="track" key={item.id}>
            <TimelineMark symbol={demo ? undefined : symbols.get(cathedrals[index].id)} label={demo ? undefined : cathedrals[index].label} range={range} detailsId="selection" item={item} selected={hasSelection && active.id === item.id} onSelect={() => { setActive(item); setHasSelection(true); }} />
            {!demo && <span className="campaign-caption" aria-hidden="true">
              {cathedrals[index].label} · {entryDate(item)}
            </span>}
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
      <div id="selection" hidden={!hasSelection} aria-live="polite" aria-atomic="true">
        <span>{demo ? kindLabels[active.dating.kind] : building?.label}</span>
        <h2>{active.label}</h2><p>{entryDate(active)}</p>
      </div>
      {hasSelection && building &&
        <ObjectCard key={building.id} building={building} initialEntry={active} />}
    </main>
  </>;
}
