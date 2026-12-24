import test from 'node:test';
import assert from 'node:assert/strict';
import {
  filterProjects,
  formatFlowerCountCopy,
  getAdjacentProjectId,
  validateContactNote,
} from './portfolioLogic';

const sample = [
  { id: 'a', discipline: 'Product' as const },
  { id: 'b', discipline: 'AI Tools' as const },
  { id: 'c', discipline: 'Systems' as const },
];

test('filterProjects returns all or filtered subsets accurately', () => {
  assert.equal(filterProjects(sample, 'All').length, 3);
  assert.deepEqual(filterProjects(sample, 'AI Tools'), [{ id: 'b', discipline: 'AI Tools' }]);
});

test('getAdjacentProjectId wraps smoothly across boundaries', () => {
  assert.equal(getAdjacentProjectId(sample, 'c', 'next'), 'a');
  assert.equal(getAdjacentProjectId(sample, 'a', 'prev'), 'c');
  assert.equal(getAdjacentProjectId(sample, 'b', 'next'), 'c');
});

test('validateContactNote catches invalid inputs and approves complete notes', () => {
  const bad = validateContactNote({ name: 'A', email: 'not-an-email', message: 'Hi' });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.name);
  assert.ok(bad.errors.email);
  assert.ok(bad.errors.message);

  const good = validateContactNote({
    name: 'Elena',
    email: 'elena@example.com',
    message: 'Loved the playful floral interactions on your portfolio.',
  });
  assert.equal(good.valid, true);
  assert.deepEqual(good.errors, {});
});

test('formatFlowerCountCopy handles singular, plural, and empty states', () => {
  assert.equal(formatFlowerCountCopy(0), 'click the meadow to leave a flower');
  assert.equal(formatFlowerCountCopy(1), 'you left 1 flower for aryan');
  assert.equal(formatFlowerCountCopy(7), 'you left 7 flowers for aryan');
});
