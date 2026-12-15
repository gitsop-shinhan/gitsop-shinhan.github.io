import type {
  GameCanvasBlockedMoveShakeState,
  GameCanvasCharacterPosition,
  GameCanvasDirection,
  GameCanvasHeldDirection,
  GameCanvasMapOffsetPx,
  GameCanvasMapTiles,
} from './types';

export function moveCharacterUp(
  position: GameCanvasCharacterPosition,
): GameCanvasCharacterPosition {
  return {
    x: position.x,
    y: position.y - 1,
  };
}

export function moveCharacterDown(
  position: GameCanvasCharacterPosition,
): GameCanvasCharacterPosition {
  return {
    x: position.x,
    y: position.y + 1,
  };
}

export function moveCharacterLeft(
  position: GameCanvasCharacterPosition,
): GameCanvasCharacterPosition {
  return {
    x: position.x - 1,
    y: position.y,
  };
}

export function moveCharacterRight(
  position: GameCanvasCharacterPosition,
): GameCanvasCharacterPosition {
  return {
    x: position.x + 1,
    y: position.y,
  };
}

export function resolveCharacterPositionAfterMove({
  currentPosition,
  direction,
  mapTiles,
}: {
  currentPosition: GameCanvasCharacterPosition;
  direction: GameCanvasDirection;
  mapTiles: GameCanvasMapTiles;
}): GameCanvasCharacterPosition {
  const directionMoveMap: Record<GameCanvasDirection, (position: GameCanvasCharacterPosition) => GameCanvasCharacterPosition> = {
    up: moveCharacterUp,
    down: moveCharacterDown,
    left: moveCharacterLeft,
    right: moveCharacterRight,
  };

  const nextPosition = directionMoveMap[direction](currentPosition);
  const targetTile = mapTiles[nextPosition.y]?.[nextPosition.x];

  if (!targetTile || targetTile.walkable === false) {
    return currentPosition;
  }

  return nextPosition;
}

export function createBlockedMoveShakeState(
  {
    amplitudePx,
    direction,
    durationMs,
    speedMultiplier,
  }: {
    amplitudePx: number;
    direction: GameCanvasDirection;
    durationMs: number;
    speedMultiplier: number;
  },
): GameCanvasBlockedMoveShakeState {
  return {
    amplitudePx,
    direction,
    speedMultiplier,
    elapsedMs: 0,
    durationMs,
  };
}

export function resolveMapRenderOffsetPx({
  canvasSize,
  cellSize,
  characterPosition,
}: {
  canvasSize: number;
  cellSize: number;
  characterPosition: GameCanvasCharacterPosition;
}): GameCanvasMapOffsetPx {
  const viewportCenterOffset = (canvasSize / 2) - (cellSize / 2);

  return {
    x: viewportCenterOffset - (characterPosition.x * cellSize),
    y: viewportCenterOffset - (characterPosition.y * cellSize),
  };
}

export function resolveNextMapRenderOffsetPx({
  currentOffsetPx,
  targetOffsetPx,
  dtMs,
  speedPxPerSecond,
}: {
  currentOffsetPx: GameCanvasMapOffsetPx;
  targetOffsetPx: GameCanvasMapOffsetPx;
  dtMs: number;
  speedPxPerSecond: number;
}): GameCanvasMapOffsetPx {
  const deltaX = targetOffsetPx.x - currentOffsetPx.x;
  const deltaY = targetOffsetPx.y - currentOffsetPx.y;
  const distance = Math.hypot(deltaX, deltaY);

  if (distance === 0) {
    return targetOffsetPx;
  }

  const maxDistanceThisFrame = speedPxPerSecond * (dtMs / 1000);
  if (maxDistanceThisFrame <= 0 || distance <= maxDistanceThisFrame) {
    return targetOffsetPx;
  }

  const ratio = maxDistanceThisFrame / distance;

  return {
    x: currentOffsetPx.x + (deltaX * ratio),
    y: currentOffsetPx.y + (deltaY * ratio),
  };
}

export function resolveCharacterSpriteDirection({
  activeDirection,
  currentSpriteDirection,
  currentOffsetPx,
  targetOffsetPx,
}: {
  activeDirection: GameCanvasHeldDirection | null;
  currentSpriteDirection: GameCanvasDirection;
  currentOffsetPx: GameCanvasMapOffsetPx;
  targetOffsetPx: GameCanvasMapOffsetPx;
}): GameCanvasDirection {
  if (activeDirection) {
    return activeDirection.direction;
  }

  if (
    Math.abs(currentOffsetPx.x - targetOffsetPx.x) > 0.001
    || Math.abs(currentOffsetPx.y - targetOffsetPx.y) > 0.001
  ) {
    return currentSpriteDirection;
  }

  return 'down';
}

export function resolveCharacterAnimationFrame({
  isCharacterMoving,
  frameStartedAtMs,
  movementStartedAtMs,
  frameDurationMs,
  totalFrames,
}: {
  isCharacterMoving: boolean;
  frameStartedAtMs: number;
  movementStartedAtMs: number | null;
  frameDurationMs: number;
  totalFrames: number;
}) {
  if (
    !isCharacterMoving
    || movementStartedAtMs === null
    || frameDurationMs <= 0
    || totalFrames <= 0
  ) {
    return 0;
  }

  const elapsedMs = Math.max(0, frameStartedAtMs - movementStartedAtMs);

  return Math.floor(elapsedMs / frameDurationMs) % totalFrames;
}

export function resolveBlockedMoveShakeOffsetPx({
  shakeState,
  dtMs,
}: {
  shakeState: GameCanvasBlockedMoveShakeState | null;
  dtMs: number;
}): {
  nextShakeState: GameCanvasBlockedMoveShakeState | null;
  offsetPx: GameCanvasMapOffsetPx;
} {
  if (!shakeState) {
    return {
      nextShakeState: null,
      offsetPx: { x: 0, y: 0 },
    };
  }

  const nextElapsedMs = shakeState.elapsedMs + (dtMs * shakeState.speedMultiplier);
  if (nextElapsedMs >= shakeState.durationMs) {
    return {
      nextShakeState: null,
      offsetPx: { x: 0, y: 0 },
    };
  }

  const remainingRatio = 1 - (nextElapsedMs / shakeState.durationMs);
  const offsetMagnitude = shakeState.amplitudePx * remainingRatio;
  const axisOffset = ({
    up: { x: 0, y: -offsetMagnitude },
    down: { x: 0, y: offsetMagnitude },
    left: { x: -offsetMagnitude, y: 0 },
    right: { x: offsetMagnitude, y: 0 },
  } satisfies Record<GameCanvasDirection, GameCanvasMapOffsetPx>)[shakeState.direction];

  return {
    nextShakeState: {
      ...shakeState,
      elapsedMs: nextElapsedMs,
    },
    offsetPx: axisOffset,
  };
}
