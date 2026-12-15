import type { GameCanvasActions } from './actions';
import type {
  GameCanvasObjectSpriteCatalog,
  GameCanvasObjectSpriteDefinition,
  GameCanvasObjectSpriteId,
  GameCanvasMapTiles,
  GameCanvasObjectPlacement,
  GameCanvasObjectType,
  GameCanvasCharacterPosition,
  GameCanvasSpriteBounds,
  GameCanvasSpriteState,
} from './types';

export const GAME_CANVAS_SPRITE_CELL_SIZE = 32;
const OBJECT_SPRITE_WIDTH_IN_CELLS = 2;
const ACTIVE_STATE_COLUMN_OFFSET_IN_CELLS = OBJECT_SPRITE_WIDTH_IN_CELLS;

const createObjectSpriteVariantBounds = (
  rowOffsetInCells: number,
  heightInCells: number,
  state: GameCanvasSpriteState,
): GameCanvasSpriteBounds => ({
  x: (
    state === 'active'
      ? ACTIVE_STATE_COLUMN_OFFSET_IN_CELLS
      : 0
  ) * GAME_CANVAS_SPRITE_CELL_SIZE,
  y: rowOffsetInCells * GAME_CANVAS_SPRITE_CELL_SIZE,
  width: OBJECT_SPRITE_WIDTH_IN_CELLS * GAME_CANVAS_SPRITE_CELL_SIZE,
  height: heightInCells * GAME_CANVAS_SPRITE_CELL_SIZE,
});

const createObjectSpriteDefinition = ({
  id,
  label,
  rowOffsetInCells,
  heightInCells,
}: {
  id: GameCanvasObjectSpriteId;
  label: string;
  rowOffsetInCells: number;
  heightInCells: number;
}): GameCanvasObjectSpriteDefinition => ({
  id,
  label,
  spriteId: 'buildings',
  widthInCells: OBJECT_SPRITE_WIDTH_IN_CELLS,
  heightInCells,
  variants: {
    default: createObjectSpriteVariantBounds(rowOffsetInCells, heightInCells, 'default'),
    active: createObjectSpriteVariantBounds(rowOffsetInCells, heightInCells, 'active'),
  },
});

export const GAME_CANVAS_OBJECT_SPRITE_CATALOG: GameCanvasObjectSpriteCatalog = {
  mailbox: createObjectSpriteDefinition({
    id: 'mailbox',
    label: 'Mailbox',
    rowOffsetInCells: 0,
    heightInCells: 2,
  }),
  well: createObjectSpriteDefinition({
    id: 'well',
    label: 'Well',
    rowOffsetInCells: 2,
    heightInCells: 2,
  }),
  house: createObjectSpriteDefinition({
    id: 'house',
    label: 'House',
    rowOffsetInCells: 4,
    heightInCells: 3,
  }),
};

export const GAME_CANVAS_BUILDING_TILE_TYPE_TO_OBJECT_SPRITE_ID: Record<
  GameCanvasObjectType,
  GameCanvasObjectSpriteId
> = {
  notice: 'mailbox',
  mergeRequest: 'well',
  git: 'house',
};

export function getGameCanvasObjectSprite(
  objectSpriteId: GameCanvasObjectSpriteId,
): GameCanvasObjectSpriteDefinition {
  return GAME_CANVAS_OBJECT_SPRITE_CATALOG[objectSpriteId];
}

export function getGameCanvasObjectSpriteVariantBounds(
  objectSpriteId: GameCanvasObjectSpriteId,
  state: GameCanvasSpriteState,
): GameCanvasSpriteBounds {
  return getGameCanvasObjectSprite(objectSpriteId).variants[state];
}

function isCharacterOrthogonallyAdjacentToObject({
  characterPosition,
  objectAnchorX,
  objectAnchorY,
  objectHeightInCells,
  objectWidthInCells,
}: {
  characterPosition: GameCanvasCharacterPosition;
  objectAnchorX: number;
  objectAnchorY: number;
  objectHeightInCells: number;
  objectWidthInCells: number;
}): boolean {
  const objectMaxX = objectAnchorX + objectWidthInCells - 1;
  const objectMaxY = objectAnchorY + objectHeightInCells - 1;
  const isHorizontallyAdjacent = (
    characterPosition.y >= objectAnchorY
    && characterPosition.y <= objectMaxY
    && (
      characterPosition.x === objectAnchorX - 1
      || characterPosition.x === objectMaxX + 1
    )
  );
  const isVerticallyAdjacent = (
    characterPosition.x >= objectAnchorX
    && characterPosition.x <= objectMaxX
    && (
      characterPosition.y === objectAnchorY - 1
      || characterPosition.y === objectMaxY + 1
    )
  );

  return isHorizontallyAdjacent || isVerticallyAdjacent;
}

export function resolveGameCanvasObjectPlacements({
  characterPosition,
  mapTiles,
}: {
  characterPosition: GameCanvasCharacterPosition;
  mapTiles: GameCanvasMapTiles;
}): GameCanvasObjectPlacement[] {
  const placements: GameCanvasObjectPlacement[] = [];

  for (const row of mapTiles) {
    for (const tile of row) {
      const objectSpriteId = GAME_CANVAS_BUILDING_TILE_TYPE_TO_OBJECT_SPRITE_ID[
        tile.type as GameCanvasObjectType
      ];
      if (!objectSpriteId) {
        continue;
      }

      const hasSameTypeTileAbove = mapTiles[tile.y - 1]?.[tile.x]?.type === tile.type;
      const hasSameTypeTileLeft = mapTiles[tile.y]?.[tile.x - 1]?.type === tile.type;
      if (hasSameTypeTileAbove || hasSameTypeTileLeft) {
        continue;
      }

      const objectSprite = getGameCanvasObjectSprite(objectSpriteId);
      placements.push({
        type: tile.type as GameCanvasObjectType,
        objectSpriteId,
        state: isCharacterOrthogonallyAdjacentToObject({
          characterPosition,
          objectAnchorX: tile.x,
          objectAnchorY: tile.y,
          objectHeightInCells: objectSprite.heightInCells,
          objectWidthInCells: objectSprite.widthInCells,
        }) ? 'active' : 'default',
        anchorTile: tile,
        widthInCells: objectSprite.widthInCells,
        heightInCells: objectSprite.heightInCells,
      });
    }
  }

  return placements;
}

export async function executeGameCanvasSelectAction({
  actions,
  activeObjectPlacement,
}: {
  actions?: GameCanvasActions;
  activeObjectPlacement: GameCanvasObjectPlacement | null;
}): Promise<void> {
  if (!actions || !activeObjectPlacement) {
    return;
  }

  const action = ({
    notice: actions.onSelectNotice,
    mergeRequest: actions.onSelectMergeRequest,
    git: actions.onSelectGit,
  } satisfies Record<GameCanvasObjectType, (() => void | Promise<void>) | undefined>)[activeObjectPlacement.type];

  if (!action) {
    return;
  }

  await Promise.resolve(action()).catch(() => {});
}
