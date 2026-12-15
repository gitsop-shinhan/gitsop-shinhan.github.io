import type { GameCanvasFramePayload } from './types';
import { getGameCanvasCropBoundsByQuarterAndTotalPoint } from './crops.ts';
import { getGameCanvasObjectSpriteVariantBounds, resolveGameCanvasObjectPlacements } from './objects.ts';
import { drawGameCanvasSpriteRegion, getGameCanvasSpriteFile } from './sprites.ts';
const POPUP_ENTER_SPRITE_BOUNDS = {
  x: 0,
  y: 0,
  width: 106,
  height: 42,
} as const;
const PAUSE_SPRITE_BOUNDS = {
  x: 0,
  y: 0,
  width: 608,
  height: 608,
} as const;
const POPUP_STAT_SPRITE_BOUNDS = {
  x: 0,
  y: 0,
  width: 160,
  height: 160,
} as const;
const GAME_CANVAS_DATE_TEXT_FONT = 'normal 800 12px "JetBrains Mono"';
const GAME_CANVAS_TEXT_FONT = 'normal 800 11px "JetBrains Mono"';
const ACTIVE_CROP_DATE_POPUP_MARGIN_BOTTOM = 8;
const CHARACTER_POPUP_MARGIN_BOTTOM = 12;
const ACTIVE_CROP_STAT_POPUP_TEXT = {
  date: { x: 16, y: 34 },
  comments: { x: 137, y: 64 },
  commit: { x: 137, y: 86 },
  mrMerged: { x: 137, y: 108 },
  ticket: { x: 137, y: 130 },
} as const;
const ACTIVE_CROP_STAT_POPUP_DATE_COLOR = '#0D121A';
const ACTIVE_CROP_STAT_POPUP_VALUE_COLOR = '#5F8DFF';
const CHARACTER_IDLE_ROW_INDEX = 0;
const CHARACTER_STANDING_SOURCE_BOUNDS = {
  x: 0,
  y: 0,
  width: 32,
  height: 32,
} as const;
const CHARACTER_WALK_ROW_INDEX = {
  down: 1,
  up: 2,
  left: 3,
  right: 4,
} as const;
const CHARACTER_WALK_FRAME_COUNT = 8;

type GameCanvasPopupDraw = {
  source: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  destination: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
};

function resolveCharacterSpriteSource({
  characterAnimationFrame,
  cellSize,
  characterSpriteDirection,
  isCharacterMoving,
}: Pick<
  GameCanvasFramePayload,
  'cellSize' | 'characterAnimationFrame' | 'characterSpriteDirection' | 'isCharacterMoving'
>) {
  const spriteRowIndex = isCharacterMoving
    ? CHARACTER_WALK_ROW_INDEX[characterSpriteDirection]
    : CHARACTER_IDLE_ROW_INDEX;
  const spriteColumnIndex = isCharacterMoving
    ? characterAnimationFrame % CHARACTER_WALK_FRAME_COUNT
    : 0;

  return {
    x: spriteColumnIndex * cellSize,
    y: spriteRowIndex * cellSize,
    width: cellSize,
    height: cellSize,
  };
}

function drawRightAlignedText({
  context,
  text,
  x,
  y,
}: {
  context: CanvasRenderingContext2D;
  text: string;
  x: number;
  y: number;
}) {
  const textWidth = context.measureText(text).width;

  context.fillText(
    text,
    x - textWidth,
    y,
  );
}

function drawGameCanvasFarmCrops(payload: GameCanvasFramePayload): GameCanvasFramePayload['dailyStatsByDate'][string] | null {
  const {
    cellSize,
    characterPosition,
    context,
    dailyStatsByDate,
    farmTiles,
    mapRenderOffsetPx,
    spriteCatalog,
  } = payload;
  let activeCropStat: GameCanvasFramePayload['dailyStatsByDate'][string] | null = null;

  farmTiles.forEach((farmTile) => {
    const dailyStat = dailyStatsByDate[farmTile.date];
    if (!dailyStat) {
      return;
    }

    const isActiveCrop = (
      farmTile.x === characterPosition.x
      && farmTile.y === characterPosition.y + 1
    );
    if (isActiveCrop) {
      activeCropStat = dailyStat;
    }

    if (dailyStat.totalPoint <= 0) {
      return;
    }

    const cropState = isActiveCrop ? 'active' : 'default';
    const cropBounds = getGameCanvasCropBoundsByQuarterAndTotalPoint({
      quarter: dailyStat.quarter,
      totalPoint: dailyStat.totalPoint,
      state: cropState,
    });
    if (!cropBounds) {
      return;
    }

    drawGameCanvasSpriteRegion({
      catalog: spriteCatalog,
      context,
      spriteId: 'crops',
      source: cropBounds,
      destination: {
        x: mapRenderOffsetPx.x + (farmTile.x * cellSize),
        y: mapRenderOffsetPx.y + (farmTile.y * cellSize),
        width: cellSize,
        height: cellSize,
      },
    });
  });

  return activeCropStat;
}

function drawGameCanvasActiveCropStatPopup({
  context,
  height,
  stat,
  spriteCatalog,
  width,
}: {
  context: CanvasRenderingContext2D;
  height: number;
  stat: GameCanvasFramePayload['dailyStatsByDate'][string];
  spriteCatalog: GameCanvasFramePayload['spriteCatalog'];
  width: number;
}) {
  const popupX = (width - POPUP_STAT_SPRITE_BOUNDS.width) / 2;
  const popupY = ((height - 32) / 2) - POPUP_STAT_SPRITE_BOUNDS.height - ACTIVE_CROP_DATE_POPUP_MARGIN_BOTTOM;

  drawGameCanvasSpriteRegion({
    catalog: spriteCatalog,
    context,
    spriteId: 'popupStat',
    source: POPUP_STAT_SPRITE_BOUNDS,
    destination: {
      x: popupX,
      y: popupY,
      width: POPUP_STAT_SPRITE_BOUNDS.width,
      height: POPUP_STAT_SPRITE_BOUNDS.height,
    },
  });

  context.textBaseline = 'middle';
  context.font = GAME_CANVAS_DATE_TEXT_FONT;
  context.fillStyle = ACTIVE_CROP_STAT_POPUP_DATE_COLOR;
  context.textAlign = 'left';
  context.fillText(
    stat.date,
    popupX + ACTIVE_CROP_STAT_POPUP_TEXT.date.x,
    popupY + ACTIVE_CROP_STAT_POPUP_TEXT.date.y,
  );

  context.font = GAME_CANVAS_TEXT_FONT;
  context.fillStyle = ACTIVE_CROP_STAT_POPUP_VALUE_COLOR;
  context.textAlign = 'left';
  drawRightAlignedText({
    context,
    text: String(stat.stat.commentCount ?? 0),
    x: popupX + ACTIVE_CROP_STAT_POPUP_TEXT.comments.x,
    y: popupY + ACTIVE_CROP_STAT_POPUP_TEXT.comments.y,
  });
  drawRightAlignedText({
    context,
    text: String(stat.stat.commitCount ?? 0),
    x: popupX + ACTIVE_CROP_STAT_POPUP_TEXT.commit.x,
    y: popupY + ACTIVE_CROP_STAT_POPUP_TEXT.commit.y,
  });
  drawRightAlignedText({
    context,
    text: String(stat.stat.mrMergeCount ?? 0),
    x: popupX + ACTIVE_CROP_STAT_POPUP_TEXT.mrMerged.x,
    y: popupY + ACTIVE_CROP_STAT_POPUP_TEXT.mrMerged.y,
  });
  drawRightAlignedText({
    context,
    text: String(stat.stat.issueCount ?? 0),
    x: popupX + ACTIVE_CROP_STAT_POPUP_TEXT.ticket.x,
    y: popupY + ACTIVE_CROP_STAT_POPUP_TEXT.ticket.y,
  });
}

function drawGameCanvasBuildingObjects(payload: GameCanvasFramePayload): GameCanvasPopupDraw[] {
  const {
    cellSize,
    context,
    height,
    mapRenderOffsetPx,
    spriteCatalog,
    width,
  } = payload;
  const popupDraws: GameCanvasPopupDraw[] = [];
  const objectPlacements = resolveGameCanvasObjectPlacements({
    characterPosition: payload.characterPosition,
    mapTiles: payload.mapTiles,
  });

  objectPlacements.forEach((placement) => {
      const source = getGameCanvasObjectSpriteVariantBounds(placement.objectSpriteId, placement.state);
      const destination = {
        x: mapRenderOffsetPx.x + (placement.anchorTile.x * cellSize),
        y: mapRenderOffsetPx.y + (placement.anchorTile.y * cellSize),
        width: source.width,
        height: source.height,
      };

      drawGameCanvasSpriteRegion({
        catalog: spriteCatalog,
        context,
        spriteId: 'buildings',
        source,
        destination,
      });

      if (placement.state === 'active') {
        popupDraws.push({
          source: POPUP_ENTER_SPRITE_BOUNDS,
          destination: {
            x: ((width - cellSize) / 2) + ((cellSize - POPUP_ENTER_SPRITE_BOUNDS.width) / 2),
            y: ((height - cellSize) / 2) - POPUP_ENTER_SPRITE_BOUNDS.height - CHARACTER_POPUP_MARGIN_BOTTOM,
            width: POPUP_ENTER_SPRITE_BOUNDS.width,
            height: POPUP_ENTER_SPRITE_BOUNDS.height,
          },
        });
      }
  });

  return popupDraws;
}

export function drawGameCanvasFrame(payload: GameCanvasFramePayload) {
  const {
    characterAnimationFrame,
    context,
    cellSize,
    characterSpriteDirection,
    height,
    isCharacterMoving,
    isFocused,
    mapRenderOffsetPx,
    spriteCatalog,
    width,
  } = payload;

  const mapSpriteFile = getGameCanvasSpriteFile(spriteCatalog, 'map');
  if (mapSpriteFile?.image) {
    context.drawImage(
      mapSpriteFile.image,
      mapRenderOffsetPx.x,
      mapRenderOffsetPx.y,
    );
  }

  const activeCropStat = drawGameCanvasFarmCrops(payload);

  const popupDraws = drawGameCanvasBuildingObjects(payload);

  const shouldUseStandingSprite = (
    !isCharacterMoving
    && Boolean(getGameCanvasSpriteFile(spriteCatalog, 'characterStanding')?.image)
  );

  drawGameCanvasSpriteRegion({
    catalog: spriteCatalog,
    context,
    spriteId: shouldUseStandingSprite ? 'characterStanding' : 'character',
    source: shouldUseStandingSprite
      ? CHARACTER_STANDING_SOURCE_BOUNDS
      : resolveCharacterSpriteSource({
        characterAnimationFrame,
        cellSize,
        characterSpriteDirection,
        isCharacterMoving,
      }),
    destination: {
      x: (width - cellSize) / 2,
      y: (height - cellSize) / 2,
      width: cellSize,
      height: cellSize,
    },
  });

  if (activeCropStat) {
    drawGameCanvasActiveCropStatPopup({
      context,
      height,
      spriteCatalog,
      stat: activeCropStat,
      width,
    });
  }

  popupDraws.forEach((popupDraw) => {
    drawGameCanvasSpriteRegion({
      catalog: spriteCatalog,
      context,
      spriteId: 'popupEnter',
      source: popupDraw.source,
      destination: popupDraw.destination,
    });
  });

  if (isFocused) {
    return;
  }

  drawGameCanvasSpriteRegion({
    catalog: spriteCatalog,
    context,
    spriteId: 'pause',
    source: PAUSE_SPRITE_BOUNDS,
    destination: {
      x: 0,
      y: 0,
      width,
      height,
    },
  });
}
