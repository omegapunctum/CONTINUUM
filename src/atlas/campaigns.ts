import packet from './campaigns.json' with {type:'json'};
import type { Building, TimelineEntry } from './records.ts';
import type { Style } from './styleFocus.ts';

// Only a named campaign can supply an overview mark. A family's membership
// is never copied to a later event or to the whole lifespan of the building.
type Caption = [label:string, style:Style, role?:string];
const captions: Record<string,Caption> = {
  recGtdK01R2xntQTg:['От начала строительства до освящения','romanesque','extent'],
  rec5E8FLf5XvOD2fJ:['Завершение базилики по проекту мастера Матео','romanesque'],
  recprPcxq0m5WDK7f:['Установка перемычек Портика Славы',null],
  recsyPMgKD41WLynQ:['Освящение романской базилики',null],
  recXTMGyY73LmQeYF:['Строительство нормандского корпуса','norman'],
  recTHRSbCE10cFrIG:['Пристройка капеллы Девяти алтарей','early-english','remodelling'],
  recB1rR3mPQeWyY7l:['Надстройка верхнего яруса башни',null,'remodelling'],
  recUaUCpZ6bKaE3yC:['Перестройка западного фасада',null,'remodelling'],
  recQYy42MUtfTEO4K:['Строительство хора и обхода','gothic'],
  rec3dat05LtX8oD6i:['Освящение восточной части',null],
  rec2JOAMXcvCJrERd:['Перестройка нефа, трансепта и верхней части хора с перерывами','gothic','remodelling'],
  recY3oSrJfpvTsSM6:['Освящение базилики после перестройки',null],
  recLTQVYLA0LlNcyP:['Возведение купола во Флоренции','renaissance'],
  recBE8Zst4RdnUX9C:['Завершение фонаря купола',null],
  reckCsQ1wDAW0zNCW:['Установка позолоченного шара Верроккьо',null],
  recXsspk3TkEWuamg:['Падение шара после удара молнии',null],
  recA1kxvpFWA5xFxv:['Установка воссозданного шара',null],
  recTnokByjmCXGOw5:['Строительство виллы','renaissance'],
};

function building(main: string, label?:string): Building {
  const subject = packet.find(s => s.entries.some(e => e.id === main));
  if (!subject) throw new Error('Missing campaign ' + main);
  const entries = subject.entries.map((row):TimelineEntry => {
    const {id,start,end,from,to,kind,url,part} = row;
    if (!Object.hasOwn(captions,id) || from !== 'Точно' || !url.startsWith('https://'))
      throw new Error('Unreviewed campaign ' + id);
    const [label,,role] = captions[id];
    const source = {url,title:new URL(url).hostname.replace(/^www\./,''),locator:part,
      originalDate: end === null ? String(start) : start + '–' + (to === 'Около' ? '≈' : '') + end};
    const base = {id, label, role, source, subject:part};
    const when = {year:start,precision:'exact'} as const;
    if (kind === 'event' && end === null && to === null)
      return {...base, dating:{kind:'event',when}};
    if (kind !== 'period' || end === null || start >= end || (to !== 'Точно' && to !== 'Около'))
      throw new Error('Unreviewed campaign dating ' + id);
    return {...base,dating:{kind:'period',start:when,end:{year:end,precision:to === 'Точно'?'exact':'circa'}}};
  });
  const primary = entries.find(e=>e.id===main)!;
  return {id:subject.id,label:label ?? subject.name,entries:[primary,...entries.filter(e=>e!==primary)]};
}

export const santiago = building('recGtdK01R2xntQTg');
export const durham = building('recXTMGyY73LmQeYF');
export const saintDenis = building('recQYy42MUtfTEO4K');
export const florence = building('recLTQVYLA0LlNcyP','Купол Брунеллески');
export const rotonda = building('recTnokByjmCXGOw5','Вилла «Ла Ротонда»');
export const campaignStyle = (entry: TimelineEntry) => captions[entry.id]?.[1] ?? null;
