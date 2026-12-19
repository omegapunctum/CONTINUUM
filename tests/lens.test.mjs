import test from 'node:test';
import assert from 'node:assert/strict';
import inventory from '../scripts/architecture-inventory.json' with { type:'json' };
import packet from '../src/atlas/campaigns.json' with { type:'json' };
import { santiago, durham, saintDenis, florence, rotonda, campaignStyle } from '../src/atlas/campaigns.ts';
import { bounds, eras, startRange, stylePosition, zoomLevel } from '../src/atlas/lens.ts';
import { localRanges } from '../src/atlas/localRanges.ts';
import { timelineKey } from '../src/atlas/timelineKey.ts';
import { campaignRows } from '../src/atlas/campaignRows.ts';
import { readYear, yearStops } from '../src/atlas/yearReading.ts';
import { parent, parseFocus, emphasis } from '../src/atlas/styleFocus.ts';

const additions = [santiago, durham, saintDenis, florence, rotonda];
test('every projected campaign preserves the reviewed Airtable row, source and precision', () => {
  assert.equal(packet.length,5);
  assert.equal(packet.flatMap(row=>row.entries).length,18);
  for (const building of additions) {
    const recorded = inventory.find(row=>row.id === building.id);
    assert.deepEqual(packet.find(row=>row.id === building.id),recorded);
    assert.equal(building.entries.length, recorded.entries.length);
    for (const entry of building.entries) {
      const row = recorded.entries.find(e=>e.id===entry.id);
      assert.equal(entry.source.url,row.url);
      assert.equal(entry.dating.kind,row.kind);
      assert.equal((entry.dating.start ?? entry.dating.when).year,row.start);
      assert.equal(entry.dating.end?.year ?? null,row.end);
      if (row.end) assert.equal(entry.dating.end.precision,row.to === 'Около'?'circa':'exact');
    }
  }
});

test('view links restore valid ranges and reject ambiguous bounds', () => {
  const view = (value,anchor) => startRange(new URLSearchParams(value),anchor);
  assert.deepEqual(view('era=renaissance'),eras.renaissance);
  assert.deepEqual(view('view=1000-1650&era=gothic'),bounds);
  assert.deepEqual(view('view=1190-1235'),[1190,1235]);
  for (const value of ['1650-1800','1200-1201','1234-1100','1111-NaN'])
    assert.deepEqual(view('view='+value+'&era=constructor'),eras.gothic);
  assert.equal(view('',1601)[1],1650);
  assert.equal(view('',1080)[0],1000);
});

test('all three zoom levels are reachable on phone and desktop', () => {
  for (const width of [232,302,720,1264]) {
    assert.equal(zoomLevel(bounds,width),'points');
    assert.equal(zoomLevel(eras.gothic,width),'symbols');
    assert.equal(zoomLevel([1190,1235],width),'phases');
  }
  const adjacent = florence.entries.slice(-2).map(e=>e.dating);
  const layout = campaignRows(adjacent,bounds,232,23,true);
  assert.notEqual(layout.get(0),layout.get(1));
});

test('heading position follows the viewport centre continuously through both transitions', () => {
  const at = y=>stylePosition([y-30,y+30]);
  assert.deepEqual([1100,1162,1210,1467.5,1600].map(at),[0,.5,1,1.5,2]);
  for(let y=1100;y<1600;y++) assert.ok(at(y+1)>=at(y) && at(y+1)-at(y)<.025);
  assert.equal(stylePosition([1152,1172]),stylePosition([1102,1222]));
});

test('Durham classifications belong to campaigns, never to the entire building', () => {
  assert.deepEqual(durham.entries.map(campaignStyle),['norman','early-english',null]);
  assert.equal(parent(parseFocus('norman')),'romanesque');
  assert.equal(emphasis('norman','gothic'),'muted');
  assert.equal(emphasis('norman','high'),'dot');
  assert.equal(emphasis('early-english','high'),'muted');
  assert.equal(emphasis(null,'norman'),'unclassified');
  assert.equal(campaignStyle(florence.entries[0]),'renaissance');
  assert.equal(campaignStyle(florence.entries[1]),null);
  assert.equal(campaignStyle(saintDenis.entries[0]),'gothic');
  assert.deepEqual(localRanges(durham.entries),[[1093,1130],[1242,1280],[1464,1488]]);
  assert.deepEqual(localRanges(saintDenis.entries),[[1130,1144],[1231,1281]]);
  assert.equal(readYear(durham.entries,1200).active,undefined);
});

test('a bracket can coexist with a campaign and event without implying continuous work', () => {
  const reading = readYear(santiago.entries,1211);
  assert.equal(reading.active.dating.kind,'event');
  assert.equal(reading.context.length,2);
  assert.ok(timelineKey(santiago.entries,false,false).includes('extent'));
  assert.ok(timelineKey(santiago.entries,false,false,true,true).includes('connector'));
  assert.deepEqual(yearStops(florence.entries),[1420,1436,1461,1471,1601,1602]);
});
