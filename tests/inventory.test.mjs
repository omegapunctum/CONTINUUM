import assert from 'node:assert/strict';
import test from 'node:test';
import { inventory, compareInventory, table, summaryDigests, changedSummaries, summaryFields } from '../scripts/architecture-inventory.mjs';
import { scan } from '../scripts/check-inventory.mjs';
import snapshot from '../scripts/architecture-inventory.json' with {type:'json'};

import summaries from '../scripts/architecture-inventory.summaries.json' with {type:'json'};

const key = 'rec00000000000001';
const host = {id:key,fields:{id:'00000000-0000-0000-0000-000000000001',name_ru:'Fixture',date_start:'-0001',date_end:'0001',
  [table]:['rec00000000000002','rec00000000000003']}};
const rows = host.fields[table].map((id,i)=>({id,fields:{
  'Объект ARTEMIS':[key], 'Объект работ':'Fixture', 'Смысл датировки':'Test',
  'Тип элемента':'Событие','Начало для шкалы':i ? 1 : -1,
  'Источник датировки':'https://example.org','Точность начала':'Точно',
}}));

test('inventory checks the entire linked set and preserves historical BCE notation',()=>{
  const result = compareInventory(snapshot,snapshot);
  assert.deepEqual([result.subjects,result.records,result.missing,result.qualified],[40,128,0,3]);
  assert.deepEqual(snapshot.find(s=>s.name==='Парфенон').entries.map(e=>e.start),[-447,-432]);
  assert.deepEqual(inventory(rows,[host]), inventory([...rows].reverse(),[host]));
  const edited = structuredClone(rows);
  edited[0].fields['Начало для шкалы'] = -2;
  assert.equal(compareInventory(inventory(rows,[host]),inventory(edited,[host])).changed,1);
});

test('bad links, zero, duplicates and unsafe sources cannot enter a review',()=>{
  for (const patch of [{'Объект ARTEMIS':[]},{'Начало для шкалы':0},{'Конец для шкалы':2},
    {'Источник датировки':'javascript:invalid'}]) {
    const copy=structuredClone(rows);
    Object.assign(copy[0].fields,patch);
    assert.throws(()=>inventory(copy,[host]));
  }
  assert.throws(()=>inventory(rows.slice(1),[host]));
  assert.throws(()=>inventory([...rows,...rows],[host]));
});

test('paged read follows offsets and reads only linked Features',async()=>{
  const pages=[{records:[rows[0]],offset:'next'},{records:[rows[1]]},{records:[host]}];
  const result=await scan({AIRTABLE_BASE:'app00000000000000',AIRTABLE_TOKEN:'fixture'},async(url,params)=>{
    assert.equal(params.method,'GET');
    assert.equal(params.redirect,'error');
    if(pages.length===2) assert.equal(url.searchParams.get('offset'),'next');
    if(pages.length===1) {
      assert.match(url.searchParams.get('filterByFormula'),/rec00000000000001/);
      for (const field of summaryFields) assert.ok(url.searchParams.getAll('fields[]').includes(field));
    }
    return Response.json(pages.shift());
  },async()=>{});
  assert.equal(result.records,2);
  assert.equal(result.added,2);
  assert.equal(result.removed,snapshot.flatMap(s=>s.entries).length);
});

test('Gothic records keep an approximate portal end, two distinct towers and a dated restart',()=>{
  const entry = id => snapshot.flatMap(s=>s.entries).find(c=>c.id === id);
  const portal = entry('recnIb7G1X7qN84bI');
  assert.deepEqual([portal.start,portal.end,portal.to],[1145,1155,'Около']);
  const towers = ['reczWrwCjhWpHGBZ9','recHdyVjlCUArotsj'].map(entry);
  assert.deepEqual(towers.map(t=>[t.start,t.end]),[[1424,1434],[1832,1841]]);
  assert.notEqual(towers[0].part,towers[1].part);
  const restart = entry('recPznOtukYlVU7ID');
  assert.deepEqual([restart.kind,restart.start,restart.end],['event',1508,null]);
  const glass = entry('rec5pijmKZGunsCUd');
  assert.deepEqual([glass.kind,glass.start,glass.end],['period',1515,1531]);
  assert.equal(entry('recM233T9Bk8Y15xz').to,'К указанному году');
});

test('the summary guard covers the same subjects, independently of chronology',()=>{
  assert.deepEqual(Object.keys(summaries).sort(),snapshot.map(s=>s.id).sort());
  const second = {fields:{...host.fields,id:'00000000-0000-0000-0000-000000000002',date_start:'0072',date_end:'0082'}};
  const reference = summaryDigests([host,second]);
  assert.deepEqual(changedSummaries(reference,[second,host]),[]);
  for (const patch of [{date_start:'0070'},{date_end:'0080'},{date_end:null},{date_start:'0072-05-01'},{title_short:'changed'},{description:'changed'}]) {
    const changed = {fields:{...second.fields,...patch}};
    assert.deepEqual(changedSummaries(reference,[host,changed]),[second.fields.id]);
  }
  assert.deepEqual(changedSummaries(reference,[host]),[second.fields.id]);
  assert.deepEqual(changedSummaries(reference,[host,{fields:{...second.fields,other:'ignored'}}]),[]);
});

test('reject invalid or duplicated summary data without logging field values',()=>{
  for (const patch of [{date_start:'0000'},{date_start:'-0000'},{date_end:'-0002'},
    {date_end:'unknown'},{description:{value:'private'}}]) {
    assert.throws(()=>summaryDigests([{fields:{...host.fields,...patch}}]),/^Error: Invalid summary (dates|text)$/);
  }
  assert.throws(()=>summaryDigests([host,host]),/identity/);
});

test('campaigns, nested work and later point events keep distinct extents',()=>{
  const entries = name => snapshot.find(s => s.name === name).entries;
  const reims = entries('Реймсский собор');
  assert.deepEqual(reims.filter(e=>e.kind === 'period').map(e=>[e.start,e.end]).sort(),
    [[1211,1231],[1211,1241]]);
  assert.equal(reims.find(e=>e.start === 1250).from,'Около');
  assert.deepEqual(entries('Базилика Сен-Дени').filter(e=>e.kind === 'event').map(e=>e.start),[1144,1281]);
  assert.equal(entries('Даремский собор').find(e=>e.start === 1242).to,'Около');
  assert.deepEqual(entries('Собор Святой Софии').filter(e=>e.kind === 'event').map(e=>e.start),[537,558,562]);
  assert.equal(entries('Собор Святой Софии').some(e=>e.start === 558 && e.end === 562),false);
});
