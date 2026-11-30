import { useState } from 'react';
import { formatYear, yearToX } from '../domain/time';
import { entryDate, type TimelineEntry } from './records';
import { amiens } from './amiens';
import cathedralIcon from './symbols/cathedral.svg';
import roseIcon from './symbols/rose-window.svg';
import { chartres, westRose } from './chartres';
import { ObjectCard } from './ObjectCard';
import { TimelineMark, kindLabels } from './TimelineMark';
import { examples, gallery } from './example';

import { rulerYears, type YearRange } from '../domain/viewport';
import { useAtlasNavigation } from './useAtlasNavigation';

const cathedrals = [chartres, amiens];
const subjects = [...cathedrals, westRose];
const historical = {
  title: 'Хронология', context: 'Готика',
  entries: subjects.map(building => building.entries[0]),
  initialRange: [1185, 1280] as YearRange, bounds: [1170, 1310] as YearRange,
};
const demonstration = {
  title: 'Архитектура', context: 'Ансамбль галереи', entries: examples,
  initialRange: [-4, 6] as YearRange, bounds: [-8, 10] as YearRange,
};
export function Atlas({ demo = false }: { demo?: boolean }) {
  const { title, context, entries, initialRange, bounds } = demo ? demonstration : historical;
  const [active, setActive] = useState<TimelineEntry>(entries[0]);
  const collection = demo ? [gallery] : subjects;
  const subject = demo ? (gallery.entries.some(entry => entry.id === active.id) ? gallery : undefined)
    : subjects.find(candidate => candidate.entries[0].id === active.id);
  const { plot, width, range, step } = useAtlasNavigation(initialRange, bounds);
  const ticks = rulerYears(range, width);
  const percent = (year: number) => yearToX(year, range[0], range[1], 100);
  const span = range[1] - range[0];
  return <>
    <header><a className="brand" href={import.meta.env.BASE_URL} aria-label="CONTINUUM — главная">CONTINUUM</a></header>
    <main className="atlas">
      <h1 className={demo ? undefined : 'sr-only'}>{title}</h1>
      {demo && <p className="fixture">Демонстрационная шкала · вымышленные объекты и даты</p>}
      <section className="sheet" aria-label="Хронология">
        <div className="context">{context}</div>
        <div className="tracks" ref={plot}>
          {ticks.map(year => <i aria-hidden="true" key={year} className="guide" style={{left: percent(year) + '%'}} />)}
          {demo ? entries.map(item => <div className="track" key={item.id}>
            <TimelineMark range={range} detailsId="selection" item={item} selected={active.id === item.id} onSelect={() => setActive(item)} />
          </div>) : [
            { label: 'Архитектура', items: cathedrals, icon: cathedralIcon },
            { label: 'Искусство', items: [westRose], icon: roseIcon },
          ].map(group => <section className="subject-lane" key={group.label} aria-label={group.label}>
            <h2>{group.label}</h2>
            {group.items.map(object => {
              const item = object.entries[0];
              return <div className="track" key={object.id}>
                <TimelineMark label={object.label} symbol={group.icon} range={range} detailsId="selection"
                  item={item} selected={active.id === item.id} onSelect={() => setActive(item)} />
              </div>;
            })}
          </section>)}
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
        <span>{demo ? kindLabels[active.dating.kind] : subject?.label}</span>
        <h2>{active.label}</h2><p>{entryDate(active)}</p>
      </div>
      {subject &&
        <ObjectCard key={subject.id} subject={subject} collection={collection} initialEntry={active} />}
    </main>
  </>;
}
