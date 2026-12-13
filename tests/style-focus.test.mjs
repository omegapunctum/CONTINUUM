import assert from 'node:assert/strict';
import test from 'node:test';
import { emphasis, parseFocus } from '../src/atlas/styleFocus.ts';

test('style focus distinguishes siblings, other families and unassigned work', () => {
  assert.equal(emphasis('romanesque', 'gothic'), 'muted');
  assert.equal(emphasis('romanesque', 'high'), 'dot');
  assert.equal(emphasis('perpendicular', 'high'), 'muted');
  assert.equal(emphasis('high', 'perpendicular'), 'muted');
  assert.equal(emphasis('gothic', 'perpendicular'), 'unclassified');
  assert.equal(emphasis(null, 'high'), 'unclassified');
  assert.equal(emphasis('early-english', 'high'), 'muted');
  assert.equal(emphasis('early-english', 'early-english'), 'normal');
  assert.equal(emphasis('high', 'high'), 'normal');
  assert.equal(emphasis('high', 'gothic'), 'normal');
  assert.equal(emphasis('romanesque', null), 'normal');
});

test('only supported style selections can be restored', () => {
  for (const value of ['gothic', 'early-english', 'high', 'perpendicular']) assert.equal(parseFocus(value), value);
  for (const value of ['unknown','constructor',null]) assert.equal(parseFocus(value), null);
});
