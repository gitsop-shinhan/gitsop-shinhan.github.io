import type { GameCanvasFrameEnd, GameCanvasFrameStart } from './types';

export function startGameCanvasFrame(
  frameStartedAtMs: number,
  previousFrameStartedAtMs: number | null,
): GameCanvasFrameStart {
  return {
    dtMs: previousFrameStartedAtMs === null ? 0 : frameStartedAtMs - previousFrameStartedAtMs,
    frameStartedAtMs,
  };
}

export function finishGameCanvasFrame({
  frameStartedAtMs,
  frameEndedAtMs,
  targetFrameIntervalMs,
}: {
  frameStartedAtMs: number;
  frameEndedAtMs: number;
  targetFrameIntervalMs: number;
}): GameCanvasFrameEnd {
  const processingMs = Math.max(0, frameEndedAtMs - frameStartedAtMs);

  return {
    frameEndedAtMs,
    nextFrameDelayMs: Math.max(0, targetFrameIntervalMs - processingMs),
    processingMs,
  };
}
