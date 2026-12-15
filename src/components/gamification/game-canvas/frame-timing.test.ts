import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';

const require = createRequire(import.meta.url);

const {
  finishGameCanvasFrame,
  startGameCanvasFrame,
} = require('./frame-timing.ts');

test('startGameCanvasFrame uses 0 dt on the first frame', () => {
  assert.deepEqual(
    startGameCanvasFrame(1000, null),
    {
      dtMs: 0,
      frameStartedAtMs: 1000,
    },
  );
});

test('startGameCanvasFrame derives dt from the previous frame start', () => {
  assert.deepEqual(
    startGameCanvasFrame(1133, 1066),
    {
      dtMs: 67,
      frameStartedAtMs: 1133,
    },
  );
});

test('finishGameCanvasFrame subtracts processing time from the target interval', () => {
  assert.deepEqual(
    finishGameCanvasFrame({
      frameStartedAtMs: 1000,
      frameEndedAtMs: 1030,
      targetFrameIntervalMs: 1000 / 15,
    }),
    {
      frameEndedAtMs: 1030,
      nextFrameDelayMs: (1000 / 15) - 30,
      processingMs: 30,
    },
  );
});

test('finishGameCanvasFrame never returns a negative next-frame delay', () => {
  assert.deepEqual(
    finishGameCanvasFrame({
      frameStartedAtMs: 1000,
      frameEndedAtMs: 1100,
      targetFrameIntervalMs: 1000 / 15,
    }),
    {
      frameEndedAtMs: 1100,
      nextFrameDelayMs: 0,
      processingMs: 100,
    },
  );
});
