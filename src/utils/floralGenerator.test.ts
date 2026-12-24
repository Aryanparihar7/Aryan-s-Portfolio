import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computePlantedFadeMultiplier,
  createRandomMeadowPreset,
  createSeededRng,
  createSingleBlossomPixels,
  FLOWER_PALETTE_NAMES,
  generateMeadowPixels,
} from './floralGenerator';

test('createSeededRng produces deterministic sequences for identical seeds', () => {
  const a = createSeededRng(12345);
  const b = createSeededRng(12345);
  assert.equal(a(), b());
  assert.equal(a(), b());
  assert.equal(a(), b());
});

test('generateMeadowPixels creates crisp bounded pixel clusters reproducibly', () => {
  const first = generateMeadowPixels({
    width: 600,
    height: 300,
    cellSize: 10,
    seed: 99,
    variant: 'hero',
  });
  const second = generateMeadowPixels({
    width: 600,
    height: 300,
    cellSize: 10,
    seed: 99,
    variant: 'hero',
  });
  assert.ok(first.length > 100, 'Expected substantial meadow pixel count');
  assert.equal(first.length, second.length);
  assert.equal(first[0].color, second[0].color);
  assert.ok(first.every((p) => p.homeX >= 0 && p.homeX <= 600));
  assert.ok(first.every((p) => p.homeY >= 0 && p.homeY <= 300));
});

test('createSingleBlossomPixels creates planted blossom pixels with center heart', () => {
  const blossom = createSingleBlossomPixels(120, 80, 7, 42, 'peach');
  assert.ok(blossom.length >= 15);
  assert.ok(blossom.every((p) => p.planted === true));
  assert.ok(blossom.some((p) => p.layer === 'center'));
});

test('computePlantedFadeMultiplier holds full opacity then fades smoothly to zero', () => {
  assert.equal(computePlantedFadeMultiplier(0, 3600, 2400), 1);
  assert.equal(computePlantedFadeMultiplier(3600, 3600, 2400), 1);
  const mid = computePlantedFadeMultiplier(4800, 3600, 2400);
  assert.ok(mid > 0.45 && mid < 0.55, `Expected ~0.5 mid-fade, got ${mid}`);
  assert.equal(computePlantedFadeMultiplier(6000, 3600, 2400), 0);
  assert.equal(computePlantedFadeMultiplier(9000, 3600, 2400), 0);
});

test('createRandomMeadowPreset picks valid curated palettes and varied seeds', () => {
  let step = 0;
  const values = [0.1, 0.25, 0.72, 0.85];
  const fakeRng = () => values[step++ % values.length];
  const a = createRandomMeadowPreset(fakeRng);
  const b = createRandomMeadowPreset(fakeRng);
  assert.notEqual(a.seed, b.seed);
  assert.ok(FLOWER_PALETTE_NAMES.includes(a.paletteName));
  assert.ok(FLOWER_PALETTE_NAMES.includes(b.paletteName));
});
