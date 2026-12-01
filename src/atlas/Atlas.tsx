import { useState } from 'react';
import { formatYear, yearToX } from '../domain/time';
import { describeDating } from '../domain/dating';
import { ObjectCard } from './ObjectCard';
import { TimelineMark, kindLabels } from './TimelineMark';
import { examples, gallery, type Example } from './example';

import { rulerYears, type YearRange } from '../domain/viewport';
import { useAtlasNavigation } from './useAtlasNavigation';

const initialRange: YearRange = [-4, 6];
const bounds: YearRange = [-8, 10];
export function Atlas() {
  const [active, setActive] = useState<Example>(examples[0]);
  const { plot, width, range, step } = useAtlasNavigation(initialRange, bounds);
  const ticks = rulerYears(range, width);
  const percent = (year: number) => yearToX(year, range[0], range[1], 100);
  const span = range[1] - range[0];
  return <>
    <header><a className="brand" href="/" aria-label="CONTINUUM — главная">CONTINUUM</a></header>
    <main className="atlas">
      <h1>Архитектура</h1>
      <p className="fixture">Демонстрационная шкала · вымышленные объекты и даты</p>
      <section className="sheet" aria-label="Хронология">
        <div className="context">Ансамбль галереи</div>
        <div className="tracks" ref={plot}>
          {ticks.map(year => <i aria-hidden="true" key={year} className="guide" style={{left: percent(year) + '%'}} />)}
          {examples.map(item => <div className="track" key={item.id}>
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
        <h2>{active.label}</h2><p>{describeDating(active.dating).text}</p>
      </div>
      {gallery.entries.some(entry => entry.id === active.id) &&
        <ObjectCard building={gallery} initialEntry={active} />}
    </main>
  </>;
}
