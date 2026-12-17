import assert from 'node:assert/strict';
import test from 'node:test';
import { inventory, compareInventory, table } from '../scripts/architecture-inventory.mjs';
import { scan } from '../scripts/check-inventory.mjs';
import snapshot from '../scripts/architecture-inventory.json' with {type:'json'};

const key = 'rec00000000000001';
const host = {id:key,fields:{id:'00000000-0000-0000-0000-000000000001',name_ru:'Fixture',
  [table]:['rec00000000000002','rec00000000000003']}};
const rows = host.fields[table].map((id,i)=>({id,fields:{
  'Объект ARTEMIS':[key], 'Объект работ':'Fixture', 'Смысл датировки':'Test',
  'Тип элемента':'Событие','Начало для шкалы':i ? 1 : -1,
  'Источник датировки':'https://example.org','Точность начала':'Точно',
}}));

test('inventory checks the entire linked set and preserves historical BCE notation',()=>{
  const result = compareInventory(snapshot,snapshot);
  assert.deepEqual([result.subjects,result.records,result.missing,result.qualified],[33,64,0,2]);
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
    if(pages.length===1) assert.match(url.searchParams.get('filterByFormula'),/rec00000000000001/);
    return Response.json(pages.shift());
  },async()=>{});
  assert.equal(result.records,2);
  assert.equal(result.added,2);
  assert.equal(result.removed,64);
});
