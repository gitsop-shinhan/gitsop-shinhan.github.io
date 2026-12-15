export type GameCanvasDirection = 'up' | 'down' | 'left' | 'right';
export type GameCanvasObjectType = 'notice' | 'mergeRequest' | 'git';
export type GameCanvasQuarter = 1 | 2 | 3 | 4;

export type GameCanvasDailyStat = {
  periodStart: string;
  gitsopId: string;
  username: string;
  commitCount?: number | null;
  apiCallCount?: number | null;
  attendanceCount?: number | null;
  mrMergeCount?: number | null;
  issueCount?: number | null;
  commentCount?: number | null;
  updatedAt: string;
};

export type GameCanvasDailyStatComputed = {
  date: string;
  quarter: GameCanvasQuarter;
  totalPoint: number;
  stat: GameCanvasDailyStat;
};

export type GameCanvasDailyStatsByDate = Record<string, GameCanvasDailyStatComputed>;

export type GameCanvasCharacterPosition = {
  x: number;
  y: number;
};

export type GameCanvasStartPoint = GameCanvasCharacterPosition & {
  quarterKey?: string | null;
};

export type GameCanvasStartPointMap = Partial<Record<'Q1' | 'Q2' | 'Q3' | 'Q4', GameCanvasStartPoint>>;

export type GameCanvasMapOffsetPx = {
  x: number;
  y: number;
};

export type GameCanvasBlockedMoveShakeState = {
  amplitudePx: number;
  direction: GameCanvasDirection;
  speedMultiplier: number;
  elapsedMs: number;
  durationMs: number;
};

export type GameCanvasFramePayload = {
  canvas: HTMLCanvasElement;
  context: CanvasRenderingContext2D;
  cellSize: number;
  characterAnimationFrame: number;
  characterPosition: GameCanvasCharacterPosition;
  isCharacterMoving: boolean;
  characterSpriteDirection: GameCanvasDirection;
  dailyStats: GameCanvasDailyStat[];
  dailyStatsByDate: GameCanvasDailyStatsByDate;
  dtMs: number;
  farmTiles: GameCanvasFarmTile[];
  frameNumber: number;
  frameEndedAtMs: number | null;
  frameStartedAtMs: number;
  height: number;
  isFocused: boolean;
  mapTiles: GameCanvasMapTiles;
  mapRenderOffsetPx: GameCanvasMapOffsetPx;
  targetMapRenderOffsetPx: GameCanvasMapOffsetPx;
  blockedMoveShakeOffsetPx: GameCanvasMapOffsetPx;
  spriteCatalog: GameCanvasSpriteCatalog;
  width: number;
};

export type GameCanvasFrameStart = {
  dtMs: number;
  frameStartedAtMs: number;
};

export type GameCanvasFrameEnd = {
  frameEndedAtMs: number;
  nextFrameDelayMs: number;
  processingMs: number;
};

export type GameCanvasHeldDirection = {
  key: string;
  direction: GameCanvasDirection;
  pressedAt: number;
};

export type GameCanvasSpriteBounds = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type GameCanvasSpriteState = 'default' | 'active';
export type GameCanvasCropSpriteId = 'crop1' | 'crop2' | 'crop3' | 'crop4';
export type GameCanvasCropLevel = 2 | 3 | 4;

export type GameCanvasSpriteFile = {
  id: string;
  src: string;
  image: CanvasImageSource | null;
};

export type GameCanvasSpriteCatalog = Map<string, GameCanvasSpriteFile>;

export type GameCanvasCropSpriteLevelStates = Record<GameCanvasSpriteState, GameCanvasSpriteBounds>;

export type GameCanvasCropSpriteDefinition = {
  id: GameCanvasCropSpriteId;
  levels: Record<GameCanvasCropLevel, GameCanvasCropSpriteLevelStates>;
};

export type GameCanvasCropSpriteCatalog = Record<GameCanvasCropSpriteId, GameCanvasCropSpriteDefinition>;

export type GameCanvasObjectSpriteId = 'mailbox' | 'well' | 'house';

export type GameCanvasObjectSpriteDefinition = {
  id: GameCanvasObjectSpriteId;
  label: string;
  spriteId: string;
  widthInCells: number;
  heightInCells: number;
  variants: Record<GameCanvasSpriteState, GameCanvasSpriteBounds>;
};

export type GameCanvasObjectSpriteCatalog = Record<GameCanvasObjectSpriteId, GameCanvasObjectSpriteDefinition>;

export type GameCanvasObjectPlacement = {
  type: GameCanvasObjectType;
  objectSpriteId: GameCanvasObjectSpriteId;
  state: GameCanvasSpriteState;
  anchorTile: GameCanvasMapTile;
  widthInCells: number;
  heightInCells: number;
};

export type GameCanvasMapTile = {
  type: string;
  startPoint: boolean;
  startType: string | null;
  x: number;
  y: number;
  walkable: boolean;
  farm: boolean;
  quarter: string | number | null;
  week: string | number | null;
  day: string | number | null;
};

export type GameCanvasFarmTile = GameCanvasMapTile & {
  date: string;
};

export type GameCanvasMapTiles = GameCanvasMapTile[][];

export type GameCanvasMapData = {
  startPoints: GameCanvasStartPointMap;
  map: GameCanvasMapTiles;
};

export type GameCanvasSpriteDrawInput = {
  catalog: GameCanvasSpriteCatalog;
  context: CanvasRenderingContext2D;
  spriteId: string;
  source: GameCanvasSpriteBounds;
  destination: GameCanvasSpriteBounds;
};

export type { QuarterDayInfo } from '@/lib/gamification/date';
