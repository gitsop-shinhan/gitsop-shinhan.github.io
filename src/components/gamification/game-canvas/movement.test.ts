import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';

const require = createRequire(import.meta.url);

const {
  createBlockedMoveShakeState,
  moveCharacterDown,
  moveCharacterLeft,
  moveCharacterRight,
  moveCharacterUp,
  resolveBlockedMoveShakeOffsetPx,
  resolveCharacterAnimationFrame,
  resolveCharacterSpriteDirection,
  resolveCharacterPositionAfterMove,
  resolveNextMapRenderOffsetPx,
  resolveMapRenderOffsetPx,
} = require('./movement.ts');

test('directional movement helpers move the character by exactly one cell', () => {
  const initialPosition = { x: 10, y: 20 };

  assert.deepEqual(moveCharacterUp(initialPosition), { x: 10, y: 19 });
  assert.deepEqual(moveCharacterDown(initialPosition), { x: 10, y: 21 });
  assert.deepEqual(moveCharacterLeft(initialPosition), { x: 9, y: 20 });
  assert.deepEqual(moveCharacterRight(initialPosition), { x: 11, y: 20 });
});

test('resolveCharacterPositionAfterMove blocks movement into non-walkable tiles', () => {
  const mapTiles = [
    [
      { x: 0, y: 0, walkable: true },
      { x: 1, y: 0, walkable: false },
    ],
    [
      { x: 0, y: 1, walkable: true },
      { x: 1, y: 1, walkable: true },
    ],
  ];

  assert.deepEqual(
    resolveCharacterPositionAfterMove({
      currentPosition: { x: 0, y: 0 },
      direction: 'right',
      mapTiles,
    }),
    { x: 0, y: 0 },
  );

  assert.deepEqual(
    resolveCharacterPositionAfterMove({
      currentPosition: { x: 0, y: 0 },
      direction: 'down',
      mapTiles,
    }),
    { x: 0, y: 1 },
  );
});

test('resolveCharacterPositionAfterMove blocks movement outside the map bounds', () => {
  const mapTiles = [
    [
      { x: 0, y: 0, walkable: true },
    ],
  ];

  assert.deepEqual(
    resolveCharacterPositionAfterMove({
      currentPosition: { x: 0, y: 0 },
      direction: 'up',
      mapTiles,
    }),
    { x: 0, y: 0 },
  );

  assert.deepEqual(
    resolveCharacterPositionAfterMove({
      currentPosition: { x: 0, y: 0 },
      direction: 'left',
      mapTiles,
    }),
    { x: 0, y: 0 },
  );
});

test('resolveMapRenderOffsetPx keeps the character centered in the viewport', () => {
  assert.deepEqual(
    resolveMapRenderOffsetPx({
      canvasSize: 608,
      cellSize: 32,
      characterPosition: { x: 0, y: 0 },
    }),
    {
      x: 288,
      y: 288,
    },
  );

  assert.deepEqual(
    resolveMapRenderOffsetPx({
      canvasSize: 608,
      cellSize: 32,
      characterPosition: { x: 3, y: 5 },
    }),
    {
      x: 192,
      y: 128,
    },
  );
});

test('resolveNextMapRenderOffsetPx moves toward the target using the configured px-per-second speed', () => {
  assert.deepEqual(
    resolveNextMapRenderOffsetPx({
      currentOffsetPx: { x: 0, y: 0 },
      targetOffsetPx: { x: -32, y: 0 },
      dtMs: 250,
      speedPxPerSecond: 128,
    }),
    {
      x: -32,
      y: 0,
    },
  );

  assert.deepEqual(
    resolveNextMapRenderOffsetPx({
      currentOffsetPx: { x: 0, y: 0 },
      targetOffsetPx: { x: -128, y: 0 },
      dtMs: 250,
      speedPxPerSecond: 64,
    }),
    {
      x: -16,
      y: 0,
    },
  );
});

test('resolveNextMapRenderOffsetPx clamps to the target when the remaining distance is shorter than one frame step', () => {
  assert.deepEqual(
    resolveNextMapRenderOffsetPx({
      currentOffsetPx: { x: 10, y: 10 },
      targetOffsetPx: { x: 14, y: 13 },
      dtMs: 1000,
      speedPxPerSecond: 64,
    }),
    {
      x: 14,
      y: 13,
    },
  );
});

test('resolveCharacterSpriteDirection keeps the held direction while movement input is still active', () => {
  assert.equal(
    resolveCharacterSpriteDirection({
      activeDirection: { direction: 'left', key: 'keya', pressedAt: 10 },
      currentSpriteDirection: 'down',
      currentOffsetPx: { x: 100, y: 100 },
      targetOffsetPx: { x: 100, y: 100 },
    }),
    'left',
  );
});

test('resolveCharacterSpriteDirection returns to down only when there is no active direction and no remaining transition', () => {
  assert.equal(
    resolveCharacterSpriteDirection({
      activeDirection: null,
      currentSpriteDirection: 'right',
      currentOffsetPx: { x: 80, y: 100 },
      targetOffsetPx: { x: 64, y: 100 },
    }),
    'right',
  );

  assert.equal(
    resolveCharacterSpriteDirection({
      activeDirection: null,
      currentSpriteDirection: 'right',
      currentOffsetPx: { x: 64, y: 100 },
      targetOffsetPx: { x: 64, y: 100 },
    }),
    'down',
  );
});

test('resolveCharacterAnimationFrame starts from the first walk frame and advances by duration while moving', () => {
  assert.equal(
    resolveCharacterAnimationFrame({
      isCharacterMoving: true,
      frameStartedAtMs: 1000,
      movementStartedAtMs: 1000,
      frameDurationMs: 100,
      totalFrames: 8,
    }),
    0,
  );

  assert.equal(
    resolveCharacterAnimationFrame({
      isCharacterMoving: true,
      frameStartedAtMs: 1399,
      movementStartedAtMs: 1000,
      frameDurationMs: 100,
      totalFrames: 8,
    }),
    3,
  );

  assert.equal(
    resolveCharacterAnimationFrame({
      isCharacterMoving: true,
      frameStartedAtMs: 1810,
      movementStartedAtMs: 1000,
      frameDurationMs: 100,
      totalFrames: 8,
    }),
    0,
  );
});

test('resolveCharacterAnimationFrame resets to the first frame when movement is inactive or uninitialized', () => {
  assert.equal(
    resolveCharacterAnimationFrame({
      isCharacterMoving: false,
      frameStartedAtMs: 1400,
      movementStartedAtMs: 1000,
      frameDurationMs: 100,
      totalFrames: 8,
    }),
    0,
  );

  assert.equal(
    resolveCharacterAnimationFrame({
      isCharacterMoving: true,
      frameStartedAtMs: 1400,
      movementStartedAtMs: null,
      frameDurationMs: 100,
      totalFrames: 8,
    }),
    0,
  );
});

test('createBlockedMoveShakeState produces a directional shake impulse for blocked movement', () => {
  assert.deepEqual(createBlockedMoveShakeState({
    amplitudePx: 8,
    direction: 'left',
    durationMs: 120,
    speedMultiplier: 1,
  }), {
    amplitudePx: 8,
    direction: 'left',
    speedMultiplier: 1,
    elapsedMs: 0,
    durationMs: 120,
  });
});

test('resolveBlockedMoveShakeOffsetPx decays the blocked-move shake over time and ends at rest', () => {
  assert.deepEqual(
    resolveBlockedMoveShakeOffsetPx({
      shakeState: {
        amplitudePx: 8,
        direction: 'right',
        speedMultiplier: 1,
        elapsedMs: 0,
        durationMs: 120,
      },
      dtMs: 40,
    }),
    {
      nextShakeState: {
        amplitudePx: 8,
        direction: 'right',
        speedMultiplier: 1,
        elapsedMs: 40,
        durationMs: 120,
      },
      offsetPx: { x: 5.333333333333334, y: 0 },
    },
  );

  assert.deepEqual(
    resolveBlockedMoveShakeOffsetPx({
      shakeState: {
        amplitudePx: 8,
        direction: 'up',
        speedMultiplier: 1,
        elapsedMs: 100,
        durationMs: 120,
      },
      dtMs: 40,
    }),
    {
      nextShakeState: null,
      offsetPx: { x: 0, y: 0 },
    },
  );
});
