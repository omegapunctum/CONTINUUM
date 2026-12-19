/* global document, history, location */
import data from './data.mjs';

const $ = selector => document.querySelector(selector);
const element = (tag, text = '', className = '') => {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = className;
  return node;
};
const additions = new Set(data.additions.map(a => a.claim.id));
const reviews = new Map(data.reviews.map(r => [r.subject,r]));
const prior = new Set(data.baseline.flatMap(s => s.claims.map(c => c.id)));
// Only two disputed starts have a second representation in the illustrated atlas.
const illustratedVariants = new Set(['recQAEu2o8yYMjuDE','recX6HfgpFsuVOxAT']);
const qualified = row => !['Точно','Около','Век','К указанному году'].includes(row.from);
const normalize = str => str.toLowerCase().replaceAll('ё','е');
const year = n => n < 0 ? -n + ' до н. э.' : String(n);
const prefix = p => ({ 'Около':'ок. ', 'К указанному году':'к ' })[p] ?? '';
function dates(row) {
  if (row.from === 'Век' && row.start === 1 && row.end === 100) return 'I век н. э.';
  const first = prefix(row.from) + year(row.start);
  if (row.kind === 'event') return first;
  return first + ' – ' + prefix(row.to) + year(row.end) + (qualified(row) ? ' *' : '');
}

function timeline(subject, selected) {
  const box = element('div','','comparison');
  const rows = subject.entries;
  const min = Math.min(...rows.map(e => e.start));
  const max = Math.max(...rows.map(e => e.end ?? e.start));
  const time = n => n < 0 ? n + 1 : n;
  const x = n => min === max ? 50 : 100 * (time(n)-time(min))/(time(max)-time(min));
  const compared = rows.filter(e => prior.has(e.id));
  const rails = [['Airtable',rows]];
  if (compared.length) rails.unshift(['Пробный импорт',compared]);
  for (const [label, entries] of rails) {
    const title = element('div','','axis-label');
    title.append(element('strong',label),element('span',min === max ? year(min) : year(min)+' — '+year(max)));
    box.append(title);
    const rail = element('div','','rail');
    rail.setAttribute('aria-hidden','true');
    rail.style.height = rows.length * 15 + 'px';
    for (const row of entries) {
      const mark = element('i','', 'mark ' + row.kind);
      mark.classList.toggle('active',row === selected);
      mark.classList.toggle('pause',row.label === 'Перерыв в достройке');
      mark.classList.toggle('approx',row.kind === 'event' && row.from === 'Около');
      mark.classList.toggle('soft',row.to === 'Около' || row.to === 'К указанному году');
      mark.classList.toggle('fuzzy',row.kind === 'period' && row.from === 'Около');
      mark.style.left = x(row.start) + '%';
      mark.style.top = (rows.indexOf(row)*15+5)+'px';
      if (row.end != null) mark.style.width = (x(row.end)-x(row.start))+'%';
      rail.append(mark);
    }
    box.append(rail);
  }
  return box;
}

function show(subject, match) {
  const card = $('#card');
  if (!subject) {
    card.replaceChildren(element('p','Совпадений нет. Измените запрос или фильтр.'));
    return;
  }
  const rows = subject.entries;
  const preview = rows.find(e => additions.has(e.id));
  const variant = rows.find(qualified);
  const panel = element('div');
  const detail = element('div','','detail');
  const choices = element('div');
  const name = element('h2',subject.name);
  card.replaceChildren(name);
  if (preview || illustratedVariants.has(variant?.id)) {
    const open = element('a', preview ? 'Сравнить в карточке ↗︎' : 'Варианты в карточке ↗︎', 'open');
    open.href = '../atlas/?lang=ru&object='+subject.id+'&year='+(preview ?? variant).start+(preview ? '&review=proposed' : '');
    card.append(open);
  }
  const review = reviews.get(subject.id);
  if (review) {
    const note = element('section','','summary-note');
    const details = element('details');
    details.open = filter === 'reviews';
    details.append(element('summary','Обоснование и источники'),element('p',review.note));
    for (const ref of review.refs) {
      const link = element('a',ref.label+' ↗');
      link.href = ref.url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      details.append(link);
    }
    note.append(element('strong','Сводка ARTEMIS · '+year(review.start)+' – '+year(review.end)),
      element('p',review.scope),details);
    card.append(note);
  }
  card.append(panel,choices,detail);
  function select(row) {
    const url = new URL(location.href);
    if (filter === 'all') url.searchParams.delete('filter');
    else url.searchParams.set('filter',filter);
    url.searchParams.set('object',subject.id);
    url.searchParams.set('entry',row.id);
    history.replaceState(null,'',url);
    panel.replaceChildren(timeline(subject,row));
    if (variant) panel.append(element('p','* Начало работ — '+variant.from+'. На шкале отмечен '+variant.start+' год.','eyebrow'));
    Array.from(choices.children).forEach((b,i) => b.setAttribute('aria-pressed',String(rows[i] === row)));
    const source = element('a','Источник · '+new URL(row.url).hostname.replace(/^www\./,'')+' ↗︎');
    source.href = row.url;
    source.target = '_blank';
    source.rel = 'noopener noreferrer';
    const kind = row.kind === 'window' ? 'Диапазон датировки' : row.kind === 'event' ? 'Событие' : 'Период';
    detail.replaceChildren(element('p',row.part),element('p',kind+' · '+dates(row),'muted'),source);
  }
  for (const row of rows) {
    const button = element('button','','choice');
    const text = element('span',row.label);
    if (additions.has(row.id)) text.append(element('small','Предложено','added'));
    button.append(text,element('span',dates(row),'date'));
    button.onclick = () => select(row);
    choices.append(button);
  }
  select(match ?? (['reviews','new','expanded'].includes(filter) ? rows.find(r => r.id === review?.entry) : undefined) ?? preview ?? variant ?? rows[0]);
}

const params = new URL(location.href).searchParams;
const subjects = data.subjects.sort((a,b) => a.name.localeCompare(b.name,'ru'));
let selected = params.get('object') ?? subjects.find(s => s.entries.some(e => additions.has(e.id)))?.id;
const filters = document.querySelectorAll('[data-filter]');
let filter = Array.from(filters).find(b => b.dataset.filter === params.get('filter'))?.dataset.filter ?? 'all';
const mobile = $('#mobile');
const list = $('#list');
const query = $('#query');
function render(initial = false) {
  const needle = normalize(query.value.trim());
  const matches = e => normalize([e.label,e.part,dates(e),e.from].join(' ')).includes(needle);
  function inGroup(subject) {
    if (filter === 'all') return true;
    if (filter === 'reviews') return reviews.has(subject.id);
    if (filter === 'pending') return subject.entries.some(e => additions.has(e.id));
    if (filter === 'uncertain') return subject.entries.some(qualified);
    return reviews.get(subject.id)?.group === filter;
  }
  const found = subjects.filter(s => inGroup(s) &&
    (normalize(s.name).includes(needle) || s.entries.some(matches) ||
      (reviews.has(s.id) && normalize([reviews.get(s.id).scope, reviews.get(s.id).note,
        reviews.get(s.id).start, reviews.get(s.id).end].join(' ')).includes(needle))));
  $('#counts').textContent = 'Объекты · '+found.length+'　Записи · '+found.reduce((n,s) => n+s.entries.length,0);
  filters.forEach(b => b.setAttribute('aria-pressed',String(filter === b.dataset.filter)));
  list.replaceChildren();
  mobile.replaceChildren();
  mobile.disabled = !found.length;
  function choose(subject) {
    selected = subject?.id;
    mobile.value = selected ?? '';
    Array.from(list.children).forEach((b,i) => b.setAttribute('aria-current',String(subject === found[i])));
    const row = subject?.entries.find(e => initial && e.id === params.get('entry')) ??
      (needle && subject ? subject.entries.find(matches) : undefined);
    show(subject,row);
  }
  for (const subject of found) {
    const button = element('button',subject.name);
    button.append(element('small',subject.entries.some(e => additions.has(e.id)) ? '+' : String(subject.entries.length)));
    button.onclick = () => choose(subject);
    list.append(button);
    const option = element('option',subject.name);
    option.value = subject.id;
    mobile.append(option);
  }
  mobile.onchange = () => choose(found[mobile.selectedIndex]);
  choose(found.find(s => s.id === selected) ?? found[0]);
  const active = $('#list [aria-current=true]');
  if (active) list.scrollTop = active.offsetTop - list.offsetTop - list.clientHeight/2;
}
filters.forEach(b => { b.onclick = () => { filter = b.dataset.filter; render(); }; });
query.oninput = () => render();
render(true);
