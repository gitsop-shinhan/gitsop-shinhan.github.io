import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';

const require = createRequire(import.meta.url);

const {
  GAME_CANVAS_CROP_SPRITE_CATALOG,
  getGameCanvasCropBoundsByQuarterAndTotalPoint,
  getGameCanvasCropSharedSpriteBounds,
  getGameCanvasCropSpriteBounds,
  resolveGameCanvasCropSpriteIdByQuarter,
} = require('./crops.ts');

test('crop sprite catalog maps the 32px crops sheet into shared sprout and four crop progressions', () => {
  assert.deepEqual(getGameCanvasCropSharedSpriteBounds('default'), {
    x: 0,
    y: 0,
    width: 32,
    height: 32,
  });
  assert.deepEqual(getGameCanvasCropSharedSpriteBounds('active'), {
    x: 0,
    y: 64,
    width: 32,
    height: 32,
  });

  assert.deepEqual(getGameCanvasCropSpriteBounds('crop1', 2, 'default'), {
    x: 32,
    y: 0,
    width: 32,
    height: 32,
  });
  assert.deepEqual(getGameCanvasCropSpriteBounds('crop1', 4, 'default'), {
    x: 96,
    y: 0,
    width: 32,
    height: 32,
  });
  assert.deepEqual(getGameCanvasCropSpriteBounds('crop2', 2, 'default'), {
    x: 128,
    y: 0,
    width: 32,
    height: 32,
  });
  assert.deepEqual(getGameCanvasCropSpriteBounds('crop2', 4, 'active'), {
    x: 192,
    y: 64,
    width: 32,
    height: 32,
  });
  assert.deepEqual(getGameCanvasCropSpriteBounds('crop3', 2, 'default'), {
    x: 32,
    y: 32,
    width: 32,
    height: 32,
  });
  assert.deepEqual(getGameCanvasCropSpriteBounds('crop3', 4, 'active'), {
    x: 96,
    y: 96,
    width: 32,
    height: 32,
  });
  assert.deepEqual(getGameCanvasCropSpriteBounds('crop4', 2, 'default'), {
    x: 128,
    y: 32,
    width: 32,
    height: 32,
  });
  assert.deepEqual(getGameCanvasCropSpriteBounds('crop4', 4, 'active'), {
    x: 192,
    y: 96,
    width: 32,
    height: 32,
  });

  assert.equal(GAME_CANVAS_CROP_SPRITE_CATALOG.crop1.levels[2].default.x, 32);
  assert.equal(GAME_CANVAS_CROP_SPRITE_CATALOG.crop4.levels[4].active.y, 96);
});

test('crop helpers resolve crop choice by quarter and growth level by totalPoint', () => {
  assert.equal(resolveGameCanvasCropSpriteIdByQuarter(1), 'crop2');
  assert.equal(resolveGameCanvasCropSpriteIdByQuarter(2), 'crop1');
  assert.equal(resolveGameCanvasCropSpriteIdByQuarter(3), 'crop4');
  assert.equal(resolveGameCanvasCropSpriteIdByQuarter(4), 'crop3');

  assert.equal(getGameCanvasCropBoundsByQuarterAndTotalPoint({
    quarter: 1,
    totalPoint: 0,
    state: 'default',
  }), null);
  assert.deepEqual(getGameCanvasCropBoundsByQuarterAndTotalPoint({
    quarter: 1,
    totalPoint: 3,
    state: 'default',
  }), {
    x: 0,
    y: 0,
    width: 32,
    height: 32,
  });
  assert.deepEqual(getGameCanvasCropBoundsByQuarterAndTotalPoint({
    quarter: 2,
    totalPoint: 6,
    state: 'default',
  }), {
    x: 32,
    y: 0,
    width: 32,
    height: 32,
  });
  assert.deepEqual(getGameCanvasCropBoundsByQuarterAndTotalPoint({
    quarter: 3,
    totalPoint: 9,
    state: 'default',
  }), {
    x: 160,
    y: 32,
    width: 32,
    height: 32,
  });
  assert.deepEqual(getGameCanvasCropBoundsByQuarterAndTotalPoint({
    quarter: 4,
    totalPoint: 12,
    state: 'default',
  }), {
    x: 96,
    y: 32,
    width: 32,
    height: 32,
  });
});
