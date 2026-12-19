import { appendFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { setTimeout as wait } from 'node:timers/promises';
import { table, fields, inventory, compareInventory, summaryFields, changedSummaries } from './architecture-inventory.mjs';
import reference from './architecture-inventory.json' with { type: 'json' };

import summaries from './architecture-inventory.summaries.json' with { type: 'json' };

export async function scan({AIRTABLE_TOKEN:token,AIRTABLE_BASE:base}, request = fetch, pause = wait) {
  if (!token?.trim() || !/^app[a-zA-Z0-9]{14}$/.test(base)) throw new Error('Missing configuration');
  async function pages(name, columns, ids) {
    const url = new URL('https://api.airtable.com/v0/' + base + '/' + encodeURIComponent(name));
    for (const field of columns) url.searchParams.append('fields[]', field);
    if (ids) url.searchParams.set('filterByFormula','OR(' + ids.map(id => "RECORD_ID()='" + id + "'").join(',') + ')');
    const seen = new Set(), rows = [];
    while (true) {
      await pause(250);
      const response = await request(url, {method:'GET', redirect:'error', signal:AbortSignal.timeout(15000),
        headers:{Authorization:'Bearer ' + token}});
      if (!response.ok) throw new Error('Airtable request failed');
      const {records,offset} = await response.json();
      if (!Array.isArray(records) || seen.has(offset) || seen.size > 200) throw new Error('Invalid page');
      rows.push(...records);
      if (!offset) return rows;
      seen.add(offset);
      url.searchParams.set('offset',offset);
    }
  }
  const claims = await pages(table,fields);
  const links = claims.map(row => row.fields['Объект ARTEMIS']);
  if (!links.every(ids => Array.isArray(ids) && ids.length === 1 && /^rec[a-zA-Z0-9]{14}$/.test(ids[0])))
    throw new Error('Invalid subject links');
  const ids = [...new Set(links.flat())], features = [];
  for (let i=0; i<ids.length; i+=25)
    features.push(...await pages('Features',['id','name_ru',table,...summaryFields],ids.slice(i,i+25)));
  const comparison = compareInventory(reference,inventory(claims,features));
  return { ...comparison, summaries: changedSummaries(summaries,features) };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const result = await scan(process.env);
    const message = 'Architecture inventory · ' + result.subjects + ' subjects · ' + result.records +
      ' records · ' + result.missing + ' missing precision · ' + result.qualified + ' qualified dates. ' +
      'Since the review snapshot, ' + result.added + ' added, ' + result.removed + ' removed, ' +
      result.changed + ' changed. ' + result.summaries.length + ' changed or missing card summaries.' +
      (result.summaries.length ? ' Review IDs: ' + result.summaries.join(', ') : '');
    console.log(message);
    if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, message + '\n\n');
    if (result.added || result.removed || result.changed || result.summaries.length) process.exitCode = 1;
    else console.log('Inventory digest ' + result.digest);
  } catch {
    console.error('Inventory unavailable. Check access, links, card years, date shapes and evidence URLs.');
    process.exitCode = 1;
  }
}
