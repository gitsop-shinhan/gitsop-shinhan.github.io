import type {
  GameCanvasCropLevel,
  GameCanvasCropSpriteCatalog,
  GameCanvasCropSpriteDefinition,
  GameCanvasCropSpriteId,
  GameCanvasSpriteBounds,
  GameCanvasSpriteState,
} from './types';

const CROP_CELL_SIZE = 32;
const ACTIVE_ROW_OFFSET_IN_CELLS = 2;

const createCellBounds = (
  column: number,
  row: number,
): GameCanvasSpriteBounds => ({
  x: column * CROP_CELL_SIZE,
  y: row * CROP_CELL_SIZE,
  width: CROP_CELL_SIZE,
  height: CROP_CELL_SIZE,
});

const createCropLevelStates = ({
  column,
  row,
}: {
  column: number;
  row: number;
}) => ({
  default: createCellBounds(column, row),
  active: createCellBounds(column, row + ACTIVE_ROW_OFFSET_IN_CELLS),
});

const createCropSpriteDefinition = ({
  id,
  startColumn,
  row,
}: {
  id: GameCanvasCropSpriteId;
  startColumn: number;
  row: number;
}): GameCanvasCropSpriteDefinition => ({
  id,
  levels: {
    2: createCropLevelStates({ column: startColumn, row }),
    3: createCropLevelStates({ column: startColumn + 1, row }),
    4: createCropLevelStates({ column: startColumn + 2, row }),
  },
});

export const GAME_CANVAS_CROP_SHARED_LEVEL1_BOUNDS: Record<GameCanvasSpriteState, GameCanvasSpriteBounds> = {
  default: createCellBounds(0, 0),
  active: createCellBounds(0, 2),
};

export const GAME_CANVAS_CROP_SPRITE_CATALOG: GameCanvasCropSpriteCatalog = {
  crop1: createCropSpriteDefinition({
    id: 'crop1',
    startColumn: 1,
    row: 0,
  }),
  crop2: createCropSpriteDefinition({
    id: 'crop2',
    startColumn: 4,
    row: 0,
  }),
  crop3: createCropSpriteDefinition({
    id: 'crop3',
    startColumn: 1,
    row: 1,
  }),
  crop4: createCropSpriteDefinition({
    id: 'crop4',
    startColumn: 4,
    row: 1,
  }),
};

export function getGameCanvasCropSharedSpriteBounds(
  state: GameCanvasSpriteState,
): GameCanvasSpriteBounds {
  return GAME_CANVAS_CROP_SHARED_LEVEL1_BOUNDS[state];
}

export function getGameCanvasCropSpriteBounds(
  cropSpriteId: GameCanvasCropSpriteId,
  level: GameCanvasCropLevel,
  state: GameCanvasSpriteState,
): GameCanvasSpriteBounds {
  return GAME_CANVAS_CROP_SPRITE_CATALOG[cropSpriteId].levels[level][state];
}

export function resolveGameCanvasCropSpriteIdByQuarter(
  quarter: number,
): GameCanvasCropSpriteId {
  return ({
    1: 'crop2',
    2: 'crop1',
    3: 'crop4',
    4: 'crop3',
  } as const)[quarter as 1 | 2 | 3 | 4];
}

export function getGameCanvasCropBoundsByQuarterAndTotalPoint({
  quarter,
  state,
  totalPoint,
}: {
  quarter: number;
  state: GameCanvasSpriteState;
  totalPoint: number;
}): GameCanvasSpriteBounds | null {
  if (totalPoint <= 0) {
    return null;
  }

  if (totalPoint <= 3) {
    return getGameCanvasCropSharedSpriteBounds(state);
  }

  const cropSpriteId = resolveGameCanvasCropSpriteIdByQuarter(quarter);
  if (totalPoint <= 6) {
    return getGameCanvasCropSpriteBounds(cropSpriteId, 2, state);
  }

  if (totalPoint <= 9) {
    return getGameCanvasCropSpriteBounds(cropSpriteId, 3, state);
  }

  return getGameCanvasCropSpriteBounds(cropSpriteId, 4, state);
}
