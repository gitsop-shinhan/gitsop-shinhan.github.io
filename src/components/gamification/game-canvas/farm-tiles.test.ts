import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';

const require = createRequire(import.meta.url);

const {
  createGameCanvasFarmTiles,
  resolveGameCanvasFarmTileDate,
} = require('./farm-tiles.ts');

test('resolveGameCanvasFarmTileDate maps quarter week/day slots to real dates with monday-start weeks', () => {
  assert.equal(resolveGameCanvasFarmTileDate({
    targetYear: 2026,
    quarter: 1,
    week: 1,
    day: 1,
  }), '2025-12-29');
  assert.equal(resolveGameCanvasFarmTileDate({
    targetYear: 2026,
    quarter: 2,
    week: 1,
    day: 1,
  }), '2026-03-30');
  assert.equal(resolveGameCanvasFarmTileDate({
    targetYear: 2026,
    quarter: 3,
    week: 14,
    day: 4,
  }), '2026-10-01');
});

test('createGameCanvasFarmTiles extracts only farm=true tiles and injects their resolved dates', () => {
  const farmTiles = createGameCanvasFarmTiles([
    [
      {
        type: 'ground',
        startPoint: false,
        startType: null,
        x: 0,
        y: 0,
        walkable: true,
        farm: true,
        quarter: 1,
        week: 1,
        day: 1,
      },
      {
        type: 'ground',
        startPoint: false,
        startType: null,
        x: 1,
        y: 0,
        walkable: true,
        farm: false,
        quarter: 1,
        week: 1,
        day: 1,
      },
    ],
    [
      {
        type: 'ground',
        startPoint: false,
        startType: null,
        x: 0,
        y: 1,
        walkable: true,
        farm: true,
        quarter: 3,
        week: 14,
        day: 4,
      },
      {
        type: 'ground',
        startPoint: false,
        startType: null,
        x: 1,
        y: 1,
        walkable: true,
        farm: true,
        quarter: null,
        week: 1,
        day: 2,
      },
    ],
  ], 2026);

  assert.deepEqual(farmTiles, [
    {
      type: 'ground',
      startPoint: false,
      startType: null,
      x: 0,
      y: 0,
      walkable: true,
      farm: true,
      quarter: 1,
      week: 1,
      day: 1,
      date: '2025-12-29',
    },
    {
      type: 'ground',
      startPoint: false,
      startType: null,
      x: 0,
      y: 1,
      walkable: true,
      farm: true,
      quarter: 3,
      week: 14,
      day: 4,
      date: '2026-10-01',
    },
  ]);
});
