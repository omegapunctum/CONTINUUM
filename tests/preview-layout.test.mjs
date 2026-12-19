import { test } from 'node:test';
import assert from 'node:assert/strict';
import { placePreview } from '../src/atlas/previewLayout.ts';
import { rulerYears } from '../src/domain/viewport.ts';

test('preview flips at the top, shifts at both sides and docks if the anchor leaves', () => {
  for (const width of [320,390,768,1024,1440]) {
    const panel = {width:Math.min(width - 24,300),height:180,left:0,top:0};
    for (const left of [0,width-44]) {
      const anchor = {left,top:30,width:44,height:64};
      const near = placePreview(anchor,panel,width,600);
      assert.equal(near.top,104);
      assert.ok(near.left>=12 && near.left+panel.width<=width-12);
      assert.equal(placePreview({...anchor,top:450},panel,width,600).top,260);
    }
    assert.equal(placePreview(undefined,panel,width,600).top,408);
  }
});

test('the 320px medieval view has multiple legible year anchors', () => {
  const ticks = rulerYears([1125,1540],232,56);
  assert.ok(ticks.length >= 2);
  assert.ok((ticks[1]-ticks[0]) * 232 / 415 >= 56);
});
