import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildCopyLookup, resolveEditableCopy } from '../src/lib/useEditableUiCopy.js';

test('unchanged CMS inventory cannot restore a demo identity after React updates it', () => {
  const lookup = buildCopyLookup([{ source: 'Aero Dynamics', value: 'Aero Dynamics' }]);
  assert.equal(lookup.size, 0);
  const demo = resolveEditableCopy('Aero Dynamics', undefined, lookup);
  const cms = resolveEditableCopy('EGA Wellness', demo, lookup);
  assert.equal(cms.source, 'EGA Wellness');
  assert.equal(cms.replacement, null);
});

test('active copy overrides follow new React text and attribute values', () => {
  const lookup = buildCopyLookup([
    { source: 'Original title', value: 'Custom title' },
    { source: 'Next title', value: 'Next custom title' },
  ]);
  const first = resolveEditableCopy('Original title', undefined, lookup);
  assert.equal(first.replacement, 'Custom title');
  const observed = resolveEditableCopy('Custom title', first, lookup);
  assert.equal(observed.replacement, null);
  assert.equal(observed.source, 'Original title');
  const update = resolveEditableCopy('Next title', observed, lookup);
  assert.equal(update.source, 'Next title');
  assert.equal(update.replacement, 'Next custom title');
  const unrelated = resolveEditableCopy('Live CMS identity', update, lookup);
  assert.equal(unrelated.source, 'Live CMS identity');
  assert.equal(unrelated.replacement, null);
});

test('React restoring an intentional source still receives its current override', () => {
  const lookup = buildCopyLookup([{ source: 'Contact', value: 'Talk to us' }]);
  const initial = resolveEditableCopy('Contact', undefined, lookup);
  const observed = resolveEditableCopy('Talk to us', initial, lookup);
  assert.equal(resolveEditableCopy('Contact', observed, lookup).replacement, 'Talk to us');
});
