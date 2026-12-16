'use client';

import { type CSSProperties, type KeyboardEvent, useEffect, useMemo, useRef, useState } from 'react';
import { Button, Spin, theme } from 'antd';
import type { GlobalToken } from 'antd';
import { useTranslations } from 'next-intl';
import type { GameCanvasActions } from './actions';
import { startPoints } from './assets';
import { createGameCanvasDailyStatsByDate } from './daily-stats';
import { createGameCanvasFarmTiles } from './farm-tiles';
import type {
  GameCanvasCharacterPosition,
  GameCanvasDailyStat,
  GameCanvasDailyStatsByDate,
  GameCanvasBlockedMoveShakeState,
  GameCanvasDirection,
  GameCanvasFarmTile,
  GameCanvasFramePayload,
  GameCanvasHeldDirection,
  GameCanvasQuarter,
} from './types';
import {
  defaultGameCanvasSpriteFiles,
  mapTiles,
  resolveDefaultGameCanvasInitialCharacterPosition,
} from './assets';
import { finishGameCanvasFrame, startGameCanvasFrame } from './frame-timing';
import {
  createBlockedMoveShakeState,
  resolveCharacterAnimationFrame,
  resolveCharacterPositionAfterMove,
  resolveBlockedMoveShakeOffsetPx,
  resolveCharacterSpriteDirection,
  resolveNextMapRenderOffsetPx,
  resolveMapRenderOffsetPx,
} from './movement';
import { resolveDirectionFromKeyboardInput, resolveSelectFromKeyboardInput } from './input';
import {
  executeGameCanvasSelectAction,
  GAME_CANVAS_SPRITE_CELL_SIZE,
  resolveGameCanvasObjectPlacements,
} from './objects';
import { drawGameCanvasFrame } from './render';
import { createGameCanvasSpriteCatalog } from './sprites';
import { resolveGameCanvasStartPointByQuarter } from './start-point';
import styles from './game-canvas.module.css';

const CANVAS_SIZE = 608;
const CELL_SIZE = GAME_CANVAS_SPRITE_CELL_SIZE;
const FRAME_RATE = 25;
const FRAME_INTERVAL_MS = 1000 / FRAME_RATE;
const CHARACTER_SPEED = 200;
const CHARACTER_WALK_FRAME_COUNT = 8;
const CHARACTER_WALK_FRAME_DURATION_MS = 75;
const BLOCKED_MOVE_SHAKE_AMPLITUDE_PX = 5;
const BLOCKED_MOVE_SHAKE_DURATION_MS = 100;
const BLOCKED_MOVE_SHAKE_SPEED = 1;
const DIRECTION_COOLDOWN_MS = 150;
const SELECT_COOLDOWN_MS = 1000;

const joinClassNames = (...values: Array<string | false | null | undefined>) => values.filter(Boolean).join(' ');

const buildGameCanvasStyleVars = (token: GlobalToken): CSSProperties => ({
  ['--game-canvas-size' as string]: `${CANVAS_SIZE}px`,
  ['--game-canvas-border' as string]: token.colorBorder,
  ['--game-canvas-surface' as string]: token.colorBgContainer,
  ['--game-canvas-focus-ring' as string]: token.colorPrimaryBorder,
  ['--game-canvas-shadow' as string]: token.boxShadowSecondary,
  ['--game-canvas-radius' as string]: '0px',
});

const normalizeKeyboardKey = (value: string) => value.toLowerCase();

const resolveLatestHeldDirection = (
  heldDirections: GameCanvasHeldDirection[],
): GameCanvasHeldDirection | null => heldDirections[heldDirections.length - 1] ?? null;

const removeHeldDirectionByKey = (
  heldDirections: GameCanvasHeldDirection[],
  key: string,
): GameCanvasHeldDirection[] => {
  const normalizedKey = normalizeKeyboardKey(key);
  return heldDirections.filter((entry) => entry.key !== normalizedKey);
};

export interface GameCanvasProps {
  actions?: GameCanvasActions;
  paused?: boolean;
  dailyStats?: GameCanvasDailyStat[];
  initialCharacterPosition?: GameCanvasCharacterPosition;
  targetQuarter?: GameCanvasQuarter;
  targetYear?: number;
}

export default function GameCanvas({
  actions,
  paused = false,
  dailyStats,
  initialCharacterPosition,
  targetQuarter,
  targetYear = new Date().getFullYear(),
}: GameCanvasProps) {
  const tCommon = useTranslations('common');
  const { token } = theme.useToken();
  const styleVars = useMemo(() => buildGameCanvasStyleVars(token), [token]);
  const [isFocused, setIsFocused] = useState(false);
  const [spriteStatus, setSpriteStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const requestFrameRef = useRef<(() => void) | null>(null);
  const characterPositionRef = useRef<GameCanvasCharacterPosition>(
    initialCharacterPosition ?? resolveDefaultGameCanvasInitialCharacterPosition(),
  );
  const characterSpriteDirectionRef = useRef<GameCanvasDirection>('down');
  const mapRenderOffsetRef = useRef(resolveMapRenderOffsetPx({
    canvasSize: CANVAS_SIZE,
    cellSize: CELL_SIZE,
    characterPosition: initialCharacterPosition ?? resolveDefaultGameCanvasInitialCharacterPosition(),
  }));
  const blockedMoveShakeStateRef = useRef<GameCanvasBlockedMoveShakeState | null>(null);
  const spriteCatalogRef = useRef(createGameCanvasSpriteCatalog(defaultGameCanvasSpriteFiles));
  const frameTimeoutRef = useRef<number | null>(null);
  const frameNumberRef = useRef(0);
  const frameStartedAtRef = useRef<number | null>(null);
  const frameEndedAtRef = useRef<number | null>(null);
  const characterMovementStartedAtRef = useRef<number | null>(null);
  const isFocusedRef = useRef(false);
  const heldDirectionsRef = useRef<GameCanvasHeldDirection[]>([]);
  const heldSelectKeysRef = useRef<Set<string>>(new Set());
  const lastDirectionInputAtRef = useRef<number | null>(null);
  const lastSelectInputAtRef = useRef<number | null>(null);
  const actionsRef = useRef(actions);
  const dailyStatsRef = useRef(dailyStats ?? []);
  const dailyStatsByDateRef = useRef<GameCanvasDailyStatsByDate>({});
  const farmTilesRef = useRef<GameCanvasFarmTile[]>([]);

  useEffect(() => {
    actionsRef.current = actions;
  }, [actions]);

  useEffect(() => {
    dailyStatsRef.current = dailyStats ?? [];
    dailyStatsByDateRef.current = createGameCanvasDailyStatsByDate(dailyStats ?? []);
  }, [dailyStats]);

  useEffect(() => {
    farmTilesRef.current = createGameCanvasFarmTiles(mapTiles, targetYear);
  }, [targetYear]);

  useEffect(() => {
    if (!targetQuarter) {
      return;
    }

    const nextCharacterPosition = resolveGameCanvasStartPointByQuarter(startPoints, targetQuarter);
    characterPositionRef.current = nextCharacterPosition;
    characterSpriteDirectionRef.current = 'down';
    mapRenderOffsetRef.current = resolveMapRenderOffsetPx({
      canvasSize: CANVAS_SIZE,
      cellSize: CELL_SIZE,
      characterPosition: nextCharacterPosition,
    });
    blockedMoveShakeStateRef.current = null;
    characterMovementStartedAtRef.current = null;
    heldDirectionsRef.current = [];
    heldSelectKeysRef.current = new Set();
    lastDirectionInputAtRef.current = null;
    lastSelectInputAtRef.current = null;
  }, [targetQuarter]);

  useEffect(() => {
    requestFrameRef.current?.();
  }, [dailyStats, targetQuarter, targetYear]);

  useEffect(() => {
    if (spriteStatus !== 'loading') return;
    let disposed = false;

    const loadSprites = async () => {
      const sprites = await Promise.all(defaultGameCanvasSpriteFiles.map(async (file) => {
        const image = new Image();
        image.src = file.src;
        await image.decode();
        return { ...file, image };
      }));

      if (!disposed) {
        spriteCatalogRef.current = createGameCanvasSpriteCatalog(sprites);
        setSpriteStatus('ready');
      }
    };

    void loadSprites().catch(() => {
      if (!disposed) setSpriteStatus('error');
    });
    return () => { disposed = true; };
  }, [spriteStatus]);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    wrapper.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    if (spriteStatus === 'ready' && !paused) wrapper.focus({ preventScroll: true });
  }, [spriteStatus, targetQuarter, paused]);

  useEffect(() => {
    if (spriteStatus !== 'ready') return;
    const canvasElement = canvasRef.current;
    if (!canvasElement) {
      return;
    }

    const context = canvasElement.getContext('2d');
    if (!context) {
      setSpriteStatus('error');
      return;
    }

    const releaseKeys = () => {
      heldDirectionsRef.current = [];
      heldSelectKeysRef.current.clear();
    };

    const runFrame = () => {
      const frameStart = startGameCanvasFrame(
        performance.now(),
        frameStartedAtRef.current,
      );
      frameStartedAtRef.current = frameStart.frameStartedAtMs;

      const activeDirection = resolveLatestHeldDirection(heldDirectionsRef.current);
      if (
        isFocusedRef.current
        && activeDirection
        && (
          lastDirectionInputAtRef.current === null
          || (frameStart.frameStartedAtMs - lastDirectionInputAtRef.current) >= DIRECTION_COOLDOWN_MS
        )
      ) {
        lastDirectionInputAtRef.current = frameStart.frameStartedAtMs;
        const nextCharacterPosition = resolveCharacterPositionAfterMove({
          currentPosition: characterPositionRef.current,
          direction: activeDirection.direction,
          mapTiles,
        });

        if (
          nextCharacterPosition.x !== characterPositionRef.current.x
          || nextCharacterPosition.y !== characterPositionRef.current.y
        ) {
          characterPositionRef.current = nextCharacterPosition;
          characterSpriteDirectionRef.current = activeDirection.direction;
        } else {
          blockedMoveShakeStateRef.current = createBlockedMoveShakeState({
            amplitudePx: BLOCKED_MOVE_SHAKE_AMPLITUDE_PX,
            direction: activeDirection.direction,
            durationMs: BLOCKED_MOVE_SHAKE_DURATION_MS,
            speedMultiplier: BLOCKED_MOVE_SHAKE_SPEED,
          });
        }
      }

      const characterPosition = characterPositionRef.current;
      const targetMapRenderOffsetPx = resolveMapRenderOffsetPx({
        canvasSize: CANVAS_SIZE,
        cellSize: CELL_SIZE,
        characterPosition,
      });
      mapRenderOffsetRef.current = resolveNextMapRenderOffsetPx({
        currentOffsetPx: mapRenderOffsetRef.current,
        targetOffsetPx: targetMapRenderOffsetPx,
        dtMs: frameStart.dtMs,
        speedPxPerSecond: CHARACTER_SPEED,
      });
      const blockedMoveShake = resolveBlockedMoveShakeOffsetPx({
        shakeState: blockedMoveShakeStateRef.current,
        dtMs: frameStart.dtMs,
      });
      blockedMoveShakeStateRef.current = blockedMoveShake.nextShakeState;
      const isCharacterMoving = Boolean(activeDirection)
        || Math.abs(mapRenderOffsetRef.current.x - targetMapRenderOffsetPx.x) > 0.001
        || Math.abs(mapRenderOffsetRef.current.y - targetMapRenderOffsetPx.y) > 0.001
        || blockedMoveShake.nextShakeState !== null;
      if (isCharacterMoving) {
        characterMovementStartedAtRef.current ??= frameStart.frameStartedAtMs;
      } else {
        characterMovementStartedAtRef.current = null;
      }
      const characterAnimationFrame = resolveCharacterAnimationFrame({
        isCharacterMoving,
        frameStartedAtMs: frameStart.frameStartedAtMs,
        movementStartedAtMs: characterMovementStartedAtRef.current,
        frameDurationMs: CHARACTER_WALK_FRAME_DURATION_MS,
        totalFrames: CHARACTER_WALK_FRAME_COUNT,
      });

      characterSpriteDirectionRef.current = resolveCharacterSpriteDirection({
        activeDirection,
        currentSpriteDirection: characterSpriteDirectionRef.current,
        currentOffsetPx: mapRenderOffsetRef.current,
        targetOffsetPx: targetMapRenderOffsetPx,
      });

      const framePayload: GameCanvasFramePayload = {
        canvas: canvasElement,
        context,
        cellSize: CELL_SIZE,
        characterAnimationFrame,
        characterPosition,
        isCharacterMoving,
        characterSpriteDirection: characterSpriteDirectionRef.current,
        dailyStats: dailyStatsRef.current,
        dailyStatsByDate: dailyStatsByDateRef.current,
        dtMs: frameStart.dtMs,
        farmTiles: farmTilesRef.current,
        frameNumber: frameNumberRef.current,
        frameEndedAtMs: frameEndedAtRef.current,
        frameStartedAtMs: frameStart.frameStartedAtMs,
        height: CANVAS_SIZE,
        mapTiles,
        mapRenderOffsetPx: {
          x: mapRenderOffsetRef.current.x + blockedMoveShake.offsetPx.x,
          y: mapRenderOffsetRef.current.y + blockedMoveShake.offsetPx.y,
        },
        targetMapRenderOffsetPx,
        blockedMoveShakeOffsetPx: blockedMoveShake.offsetPx,
        spriteCatalog: spriteCatalogRef.current,
        width: CANVAS_SIZE,
      };

      drawGameCanvasFrame(framePayload);
      frameNumberRef.current += 1;

      // A stationary scene only needs a new frame on input or a change of data.
      if (!isCharacterMoving) {
        frameTimeoutRef.current = null;
        frameStartedAtRef.current = null;
        return;
      }

      const frameEnd = finishGameCanvasFrame({
        frameStartedAtMs: frameStart.frameStartedAtMs,
        frameEndedAtMs: performance.now(),
        targetFrameIntervalMs: FRAME_INTERVAL_MS,
      });

      frameEndedAtRef.current = frameEnd.frameEndedAtMs;
      frameTimeoutRef.current = window.setTimeout(runFrame, frameEnd.nextFrameDelayMs);
    };

    requestFrameRef.current = () => {
      if (frameTimeoutRef.current === null) runFrame();
    };
    window.addEventListener('blur', releaseKeys);
    runFrame();

    return () => {
      window.removeEventListener('blur', releaseKeys);
      if (frameTimeoutRef.current !== null) {
        window.clearTimeout(frameTimeoutRef.current);
      }
      frameTimeoutRef.current = null;
      requestFrameRef.current = null;
      frameStartedAtRef.current = null;
      frameEndedAtRef.current = null;
      frameNumberRef.current = 0;
      characterMovementStartedAtRef.current = null;
      characterSpriteDirectionRef.current = 'down';
      blockedMoveShakeStateRef.current = null;
      mapRenderOffsetRef.current = resolveMapRenderOffsetPx({
        canvasSize: CANVAS_SIZE,
        cellSize: CELL_SIZE,
        characterPosition: characterPositionRef.current,
      });
      releaseKeys();
    };
  }, [spriteStatus]);

  const moveCharacterByDirection = (direction: GameCanvasDirection) => {
    const nextCharacterPosition = resolveCharacterPositionAfterMove({
      currentPosition: characterPositionRef.current,
      direction,
      mapTiles,
    });

    if (
      nextCharacterPosition.x !== characterPositionRef.current.x
      || nextCharacterPosition.y !== characterPositionRef.current.y
    ) {
      characterPositionRef.current = nextCharacterPosition;
      characterSpriteDirectionRef.current = direction;
    } else {
      blockedMoveShakeStateRef.current = createBlockedMoveShakeState({
        amplitudePx: BLOCKED_MOVE_SHAKE_AMPLITUDE_PX,
        direction,
        durationMs: BLOCKED_MOVE_SHAKE_DURATION_MS,
        speedMultiplier: BLOCKED_MOVE_SHAKE_SPEED,
      });
    }
  };

  const handleSelectAction = () => {
    const activeObjectPlacement = resolveGameCanvasObjectPlacements({
      characterPosition: characterPositionRef.current,
      mapTiles,
    }).find((placement) => placement.state === 'active') ?? null;

    void executeGameCanvasSelectAction({
      actions: actionsRef.current,
      activeObjectPlacement,
    });
  };

  const handlePointerDown = () => {
    wrapperRef.current?.focus();
  };

  const handleFocus = () => {
    isFocusedRef.current = true;
    setIsFocused(true);
  };

  const handleBlur = () => {
    isFocusedRef.current = false;
    setIsFocused(false);
    heldDirectionsRef.current = [];
    heldSelectKeysRef.current = new Set();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const direction = resolveDirectionFromKeyboardInput({
      key: event.key,
      code: event.code,
    });
    if (direction) {
      event.preventDefault();

      const normalizedKey = normalizeKeyboardKey(event.code || event.key);
      const now = performance.now();
      const nextHeldDirections = removeHeldDirectionByKey(heldDirectionsRef.current, normalizedKey);

      heldDirectionsRef.current = [
        ...nextHeldDirections,
        {
          key: normalizedKey,
          direction,
          pressedAt: now,
        },
      ];

      if (!event.repeat && (
        lastDirectionInputAtRef.current === null
        || (now - lastDirectionInputAtRef.current) >= DIRECTION_COOLDOWN_MS
      )) {
        lastDirectionInputAtRef.current = now;
        moveCharacterByDirection(direction);
      }
      requestFrameRef.current?.();

      return;
    }

    if (!resolveSelectFromKeyboardInput({ key: event.key, code: event.code })) {
      return;
    }

    event.preventDefault();

    const normalizedKey = normalizeKeyboardKey(event.code || event.key);
    if (heldSelectKeysRef.current.has(normalizedKey)) {
      return;
    }

    heldSelectKeysRef.current.add(normalizedKey);

    if (event.repeat) {
      return;
    }

    const now = performance.now();
    if (
      lastSelectInputAtRef.current === null
      || (now - lastSelectInputAtRef.current) >= SELECT_COOLDOWN_MS
    ) {
      lastSelectInputAtRef.current = now;
      handleSelectAction();
    }
  };

  const handleKeyUp = (event: KeyboardEvent<HTMLDivElement>) => {
    const direction = resolveDirectionFromKeyboardInput({
      key: event.key,
      code: event.code,
    });
    if (direction) {
      heldDirectionsRef.current = removeHeldDirectionByKey(
        heldDirectionsRef.current,
        event.code || event.key,
      );
      return;
    }

    if (!resolveSelectFromKeyboardInput({ key: event.key, code: event.code })) {
      return;
    }

    heldSelectKeysRef.current.delete(normalizeKeyboardKey(event.code || event.key));
  };

  return (
    <div
      ref={wrapperRef}
      role="application"
      inert={paused}
      tabIndex={spriteStatus === 'ready' ? 0 : -1}
      aria-label={tCommon('gamification.canvasAriaLabel')}
      className={joinClassNames(styles.root, isFocused && styles.rootFocused)}
      style={styleVars}
      onPointerDown={spriteStatus === 'ready' ? handlePointerDown : undefined}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onKeyDown={spriteStatus === 'ready' ? handleKeyDown : undefined}
      onKeyUp={handleKeyUp}
    >
      {spriteStatus === 'loading' && <Spin aria-label={tCommon('loading')} />}
      {spriteStatus === 'error' && (
        <div role="alert" className={styles.loadError}>
          <span>{tCommon('gamification.loadError')}</span>
          <Button onClick={() => setSpriteStatus('loading')}>{tCommon('retry')}</Button>
        </div>
      )}
      <canvas
        ref={canvasRef}
        width={CANVAS_SIZE}
        height={CANVAS_SIZE}
        hidden={spriteStatus !== 'ready'}
        className={styles.canvas}
      />
    </div>
  );
}
