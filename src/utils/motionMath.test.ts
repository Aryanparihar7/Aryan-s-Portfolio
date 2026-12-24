import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clamp,
  computeCursorSquashStretch,
  computeMagneticOffset,
  computeRepulsionImpulse,
  computeScrollProgress,
  lerp,
  stepSpring,
} from './motionMath';

test('clamp restricts numbers within bounds safely', () => {
  assert.equal(clamp(5, 0, 10), 5);
  assert.equal(clamp(-3, 0, 10), 0);
  assert.equal(clamp(42, 0, 10), 10);
  assert.equal(clamp(Number.NaN, 2, 8), 2);
});

test('lerp interpolates endpoints correctly', () => {
  assert.equal(lerp(0, 100, 0), 0);
  assert.equal(lerp(0, 100, 0.25), 25);
  assert.equal(lerp(0, 100, 1), 100);
});

test('stepSpring moves value toward target and stays stable', () => {
  const next = stepSpring({ value: 0, velocity: 0 }, 100, 180, 16, 0.016);
  assert.ok(next.value > 0 && next.value < 100);
  assert.ok(next.velocity > 0);
});

test('computeMagneticOffset returns zero outside radius and pulls inside radius', () => {
  assert.deepEqual(computeMagneticOffset(200, 200, 0, 0, 100, 0.3), { x: 0, y: 0 });
  const inside = computeMagneticOffset(50, 0, 0, 0, 100, 0.4);
  assert.ok(inside.x > 0);
  assert.equal(inside.y, 0);
});

test('computeCursorSquashStretch remains neutral at rest and stretches in motion', () => {
  assert.deepEqual(computeCursorSquashStretch(0, 0), { angleDeg: 0, scaleX: 1, scaleY: 1 });
  const moving = computeCursorSquashStretch(20, 0, 0.28, 40);
  assert.ok(moving.scaleX > 1);
  assert.ok(moving.scaleY < 1);
  assert.equal(moving.angleDeg, 0);
});

test('computeRepulsionImpulse pushes away from cursor center', () => {
  const push = computeRepulsionImpulse(10, 0, 0, 0, 0, 0, 50, 10);
  assert.ok(push.x > 0);
  assert.equal(push.y, 0);
  const far = computeRepulsionImpulse(200, 200, 0, 0, 0, 0, 50, 10);
  assert.deepEqual(far, { x: 0, y: 0 });
});

test('computeScrollProgress normalizes scroll cleanly', () => {
  assert.equal(computeScrollProgress(0, 2000, 1000), 0);
  assert.equal(computeScrollProgress(500, 2000, 1000), 0.5);
  assert.equal(computeScrollProgress(1500, 2000, 1000), 1);
  assert.equal(computeScrollProgress(100, 800, 1000), 0);
});
