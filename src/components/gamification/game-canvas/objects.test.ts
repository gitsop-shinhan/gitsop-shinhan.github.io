import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';

const require = createRequire(import.meta.url);

const {
  executeGameCanvasSelectAction,
  GAME_CANVAS_OBJECT_SPRITE_CATALOG,
  GAME_CANVAS_SPRITE_CELL_SIZE,
  getGameCanvasObjectSpriteVariantBounds,
  resolveGameCanvasObjectPlacements,
} = require('./objects.ts');

test('game canvas object sprite catalog defines state-specific bounds in 32px cells', () => {
  assert.equal(GAME_CANVAS_SPRITE_CELL_SIZE, 32);

  assert.deepEqual(
    getGameCanvasObjectSpriteVariantBounds('mailbox', 'default'),
    { x: 0, y: 0, width: 64, height: 64 },
  );
  assert.deepEqual(
    getGameCanvasObjectSpriteVariantBounds('mailbox', 'active'),
    { x: 64, y: 0, width: 64, height: 64 },
  );

  assert.deepEqual(
    getGameCanvasObjectSpriteVariantBounds('well', 'default'),
    { x: 0, y: 64, width: 64, height: 64 },
  );
  assert.deepEqual(
    getGameCanvasObjectSpriteVariantBounds('well', 'active'),
    { x: 64, y: 64, width: 64, height: 64 },
  );

  assert.deepEqual(
    getGameCanvasObjectSpriteVariantBounds('house', 'default'),
    { x: 0, y: 128, width: 64, height: 96 },
  );
  assert.deepEqual(
    getGameCanvasObjectSpriteVariantBounds('house', 'active'),
    { x: 64, y: 128, width: 64, height: 96 },
  );

  assert.equal(GAME_CANVAS_OBJECT_SPRITE_CATALOG.mailbox.heightInCells, 2);
  assert.equal(GAME_CANVAS_OBJECT_SPRITE_CATALOG.well.heightInCells, 2);
  assert.equal(GAME_CANVAS_OBJECT_SPRITE_CATALOG.house.heightInCells, 3);
});

test('resolveGameCanvasObjectPlacements marks only orthogonally adjacent objects as active', () => {
  const placements = resolveGameCanvasObjectPlacements({
    characterPosition: { x: 2, y: 0 },
    mapTiles: [
      [
        {
          type: 'notice',
          startPoint: false,
          startType: null,
          x: 0,
          y: 0,
          walkable: false,
          farm: false,
          quarter: null,
          week: null,
          day: null,
        },
        {
          type: 'notice',
          startPoint: false,
          startType: null,
          x: 1,
          y: 0,
          walkable: false,
          farm: false,
          quarter: null,
          week: null,
          day: null,
        },
        {
          type: 'ground',
          startPoint: false,
          startType: null,
          x: 2,
          y: 0,
          walkable: true,
          farm: true,
          quarter: null,
          week: null,
          day: null,
        },
        {
          type: 'ground',
          startPoint: false,
          startType: null,
          x: 3,
          y: 0,
          walkable: true,
          farm: true,
          quarter: null,
          week: null,
          day: null,
        },
        {
          type: 'mergeRequest',
          startPoint: false,
          startType: null,
          x: 4,
          y: 0,
          walkable: false,
          farm: false,
          quarter: null,
          week: null,
          day: null,
        },
        {
          type: 'mergeRequest',
          startPoint: false,
          startType: null,
          x: 5,
          y: 0,
          walkable: false,
          farm: false,
          quarter: null,
          week: null,
          day: null,
        },
      ],
      [
        {
          type: 'notice',
          startPoint: false,
          startType: null,
          x: 0,
          y: 1,
          walkable: false,
          farm: false,
          quarter: null,
          week: null,
          day: null,
        },
        {
          type: 'notice',
          startPoint: false,
          startType: null,
          x: 1,
          y: 1,
          walkable: false,
          farm: false,
          quarter: null,
          week: null,
          day: null,
        },
        {
          type: 'ground',
          startPoint: false,
          startType: null,
          x: 2,
          y: 1,
          walkable: true,
          farm: true,
          quarter: null,
          week: null,
          day: null,
        },
        {
          type: 'ground',
          startPoint: false,
          startType: null,
          x: 3,
          y: 1,
          walkable: true,
          farm: true,
          quarter: null,
          week: null,
          day: null,
        },
        {
          type: 'mergeRequest',
          startPoint: false,
          startType: null,
          x: 4,
          y: 1,
          walkable: false,
          farm: false,
          quarter: null,
          week: null,
          day: null,
        },
        {
          type: 'mergeRequest',
          startPoint: false,
          startType: null,
          x: 5,
          y: 1,
          walkable: false,
          farm: false,
          quarter: null,
          week: null,
          day: null,
        },
      ],
    ],
  });

  assert.deepEqual(placements.map((placement: { type: string; state: string; anchorTile: { x: number; y: number } }) => ({
    type: placement.type,
    state: placement.state,
    anchorTile: { x: placement.anchorTile.x, y: placement.anchorTile.y },
  })), [
    {
      type: 'notice',
      state: 'active',
      anchorTile: { x: 0, y: 0 },
    },
    {
      type: 'mergeRequest',
      state: 'default',
      anchorTile: { x: 4, y: 0 },
    },
  ]);
});

test('executeGameCanvasSelectAction calls the matching injected action for the active object type', async () => {
  const calls: string[] = [];

  await executeGameCanvasSelectAction({
    actions: {
      onSelectGit: () => {
        calls.push('git');
      },
      onSelectMergeRequest: () => {
        calls.push('mergeRequest');
      },
      onSelectNotice: () => {
        calls.push('notice');
      },
    },
    activeObjectPlacement: {
      type: 'mergeRequest',
      objectSpriteId: 'well',
      state: 'active',
      anchorTile: {
        type: 'mergeRequest',
        startPoint: false,
        startType: null,
        x: 3,
        y: 0,
        walkable: false,
        farm: false,
        quarter: null,
        week: null,
        day: null,
      },
      widthInCells: 2,
      heightInCells: 2,
    },
  });

  assert.deepEqual(calls, ['mergeRequest']);
});
