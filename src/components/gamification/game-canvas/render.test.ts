import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';

const require = createRequire(import.meta.url);

const { createGameCanvasSpriteCatalog } = require('./sprites.ts');
const { drawGameCanvasFrame } = require('./render.ts');

test('drawGameCanvasFrame uses the standing sprite when the character is idle', () => {
  const drawCalls: unknown[][] = [];
  const mapImage = { tag: 'map-image' } as unknown as CanvasImageSource;
  const characterImage = { tag: 'character-image' } as unknown as CanvasImageSource;
  const characterStandingImage = { tag: 'character-standing-image' } as unknown as CanvasImageSource;
  const context = {
    drawImage: (...args: unknown[]) => {
      drawCalls.push(args);
    },
  } as unknown as CanvasRenderingContext2D;
  const payload = {
    canvas: {} as HTMLCanvasElement,
    context,
    cellSize: 32,
    characterAnimationFrame: 0,
    characterPosition: { x: 10, y: 12 },
    characterSpriteDirection: 'down',
    dailyStats: [],
    dailyStatsByDate: {},
    farmTiles: [],
    dtMs: 66.6667,
    frameEndedAtMs: null,
    frameNumber: 3,
    frameStartedAtMs: 2000,
    height: 608,
    isFocused: true,
    isCharacterMoving: false,
    mapRenderOffsetPx: { x: -64, y: -96 },
    mapTiles: [[{
      type: 'ground',
      startPoint: false,
      startType: null,
      x: 0,
      y: 0,
      walkable: true,
      farm: true,
      quarter: null,
      week: null,
      day: null,
    }]],
    spriteCatalog: createGameCanvasSpriteCatalog([
      { id: 'map', src: '/map.png', image: mapImage },
      { id: 'character', src: '/character.png', image: characterImage },
      { id: 'characterStanding', src: '/character_standing.png', image: characterStandingImage },
    ]),
    width: 608,
  } as const;

  drawGameCanvasFrame(payload);

  assert.deepEqual(drawCalls, [
    [mapImage, -64, -96],
    [characterStandingImage, 0, 0, 32, 32, 288, 288, 32, 32],
  ]);
});

test('drawGameCanvasFrame switches the sprite row to match the active movement direction', () => {
  const drawCalls: unknown[][] = [];
  const context = {
    clearRect: () => {},
    drawImage: (...args: unknown[]) => {
      drawCalls.push(args);
    },
  } as unknown as CanvasRenderingContext2D;
  const mapImage = { tag: 'map-image' } as unknown as CanvasImageSource;
  const characterImage = { tag: 'character-image' } as unknown as CanvasImageSource;

  drawGameCanvasFrame({
    canvas: {} as HTMLCanvasElement,
    context,
    cellSize: 32,
    characterAnimationFrame: 1,
    characterPosition: { x: 3, y: 4 },
    characterSpriteDirection: 'left',
    dailyStats: [],
    dailyStatsByDate: {},
    farmTiles: [],
    dtMs: 40,
    frameEndedAtMs: null,
    frameNumber: 1,
    frameStartedAtMs: 1000,
    height: 608,
    isFocused: true,
    isCharacterMoving: true,
    mapRenderOffsetPx: { x: 0, y: 0 },
    mapTiles: [[{
      type: 'ground',
      startPoint: false,
      startType: null,
      x: 0,
      y: 0,
      walkable: true,
      farm: true,
      quarter: null,
      week: null,
      day: null,
    }]],
    spriteCatalog: createGameCanvasSpriteCatalog([
      { id: 'map', src: '/map.png', image: mapImage },
      { id: 'character', src: '/character.png', image: characterImage },
    ]),
    targetMapRenderOffsetPx: { x: 0, y: 0 },
    width: 608,
  });

  assert.deepEqual(drawCalls, [
    [mapImage, 0, 0],
    [characterImage, 32, 96, 32, 32, 288, 288, 32, 32],
  ]);
});

test('drawGameCanvasFrame places building sprites for notice, mergeRequest, and git tile clusters', () => {
  const drawCalls: unknown[][] = [];
  const context = {
    clearRect: () => {},
    drawImage: (...args: unknown[]) => {
      drawCalls.push(args);
    },
  } as unknown as CanvasRenderingContext2D;
  const mapImage = { tag: 'map-image' } as unknown as CanvasImageSource;
  const buildingsImage = { tag: 'buildings-image' } as unknown as CanvasImageSource;
  const characterImage = { tag: 'character-image' } as unknown as CanvasImageSource;

  drawGameCanvasFrame({
    canvas: {} as HTMLCanvasElement,
    context,
    cellSize: 32,
    characterAnimationFrame: 0,
    characterPosition: { x: 3, y: 4 },
    characterSpriteDirection: 'down',
    dailyStats: [],
    dailyStatsByDate: {},
    farmTiles: [],
    dtMs: 40,
    frameEndedAtMs: null,
    frameNumber: 1,
    frameStartedAtMs: 1000,
    height: 608,
    isFocused: true,
    isCharacterMoving: false,
    mapRenderOffsetPx: { x: 0, y: 0 },
    mapTiles: [
      [
        {
          type: 'notice',
          startPoint: false,
          startType: null,
          x: 0,
          y: 0,
          walkable: false,
          farm: false,
          quarter: null,
          week: null,
          day: null,
        },
        {
          type: 'notice',
          startPoint: false,
          startType: null,
          x: 1,
          y: 0,
          walkable: false,
          farm: false,
          quarter: null,
          week: null,
          day: null,
        },
        {
          type: 'ground',
          startPoint: false,
          startType: null,
          x: 2,
          y: 0,
          walkable: true,
          farm: true,
          quarter: null,
          week: null,
          day: null,
        },
        {
          type: 'mergeRequest',
          startPoint: false,
          startType: null,
          x: 3,
          y: 0,
          walkable: false,
          farm: false,
          quarter: null,
          week: null,
          day: null,
        },
        {
          type: 'mergeRequest',
          startPoint: false,
          startType: null,
          x: 4,
          y: 0,
          walkable: false,
          farm: false,
          quarter: null,
          week: null,
          day: null,
        },
        {
          type: 'ground',
          startPoint: false,
          startType: null,
          x: 5,
          y: 0,
          walkable: true,
          farm: true,
          quarter: null,
          week: null,
          day: null,
        },
        {
          type: 'git',
          startPoint: false,
          startType: null,
          x: 6,
          y: 0,
          walkable: false,
          farm: false,
          quarter: null,
          week: null,
          day: null,
        },
        {
          type: 'git',
          startPoint: false,
          startType: null,
          x: 7,
          y: 0,
          walkable: false,
          farm: false,
          quarter: null,
          week: null,
          day: null,
        },
      ],
      [
        {
          type: 'notice',
          startPoint: false,
          startType: null,
          x: 0,
          y: 1,
          walkable: false,
          farm: false,
          quarter: null,
          week: null,
          day: null,
        },
        {
          type: 'notice',
          startPoint: false,
          startType: null,
          x: 1,
          y: 1,
          walkable: false,
          farm: false,
          quarter: null,
          week: null,
          day: null,
        },
        {
          type: 'ground',
          startPoint: false,
          startType: null,
          x: 2,
          y: 1,
          walkable: true,
          farm: true,
          quarter: null,
          week: null,
          day: null,
        },
        {
          type: 'mergeRequest',
          startPoint: false,
          startType: null,
          x: 3,
          y: 1,
          walkable: false,
          farm: false,
          quarter: null,
          week: null,
          day: null,
        },
        {
          type: 'mergeRequest',
          startPoint: false,
          startType: null,
          x: 4,
          y: 1,
          walkable: false,
          farm: false,
          quarter: null,
          week: null,
          day: null,
        },
        {
          type: 'ground',
          startPoint: false,
          startType: null,
          x: 5,
          y: 1,
          walkable: true,
          farm: true,
          quarter: null,
          week: null,
          day: null,
        },
        {
          type: 'git',
          startPoint: false,
          startType: null,
          x: 6,
          y: 1,
          walkable: false,
          farm: false,
          quarter: null,
          week: null,
          day: null,
        },
        {
          type: 'git',
          startPoint: false,
          startType: null,
          x: 7,
          y: 1,
          walkable: false,
          farm: false,
          quarter: null,
          week: null,
          day: null,
        },
      ],
      [
        {
          type: 'ground',
          startPoint: false,
          startType: null,
          x: 0,
          y: 2,
          walkable: true,
          farm: true,
          quarter: null,
          week: null,
          day: null,
        },
        {
          type: 'ground',
          startPoint: false,
          startType: null,
          x: 1,
          y: 2,
          walkable: true,
          farm: true,
          quarter: null,
          week: null,
          day: null,
        },
        {
          type: 'ground',
          startPoint: false,
          startType: null,
          x: 2,
          y: 2,
          walkable: true,
          farm: true,
          quarter: null,
          week: null,
          day: null,
        },
        {
          type: 'ground',
          startPoint: false,
          startType: null,
          x: 3,
          y: 2,
          walkable: true,
          farm: true,
          quarter: null,
          week: null,
          day: null,
        },
        {
          type: 'ground',
          startPoint: false,
          startType: null,
          x: 4,
          y: 2,
          walkable: true,
          farm: true,
          quarter: null,
          week: null,
          day: null,
        },
        {
          type: 'ground',
          startPoint: false,
          startType: null,
          x: 5,
          y: 2,
          walkable: true,
          farm: true,
          quarter: null,
          week: null,
          day: null,
        },
        {
          type: 'git',
          startPoint: false,
          startType: null,
          x: 6,
          y: 2,
          walkable: false,
          farm: false,
          quarter: null,
          week: null,
          day: null,
        },
        {
          type: 'git',
          startPoint: false,
          startType: null,
          x: 7,
          y: 2,
          walkable: false,
          farm: false,
          quarter: null,
          week: null,
          day: null,
        },
      ],
    ],
    spriteCatalog: createGameCanvasSpriteCatalog([
      { id: 'map', src: '/map.png', image: mapImage },
      { id: 'buildings', src: '/buildings.png', image: buildingsImage },
      { id: 'character', src: '/character.png', image: characterImage },
    ]),
    targetMapRenderOffsetPx: { x: 0, y: 0 },
    blockedMoveShakeOffsetPx: { x: 0, y: 0 },
    width: 608,
  });

  assert.deepEqual(drawCalls, [
    [mapImage, 0, 0],
    [buildingsImage, 0, 0, 64, 64, 0, 0, 64, 64],
    [buildingsImage, 0, 64, 64, 64, 96, 0, 64, 64],
    [buildingsImage, 0, 128, 64, 96, 192, 0, 64, 96],
    [characterImage, 0, 0, 32, 32, 288, 288, 32, 32],
  ]);
});

test('drawGameCanvasFrame renders crop sprites onto farm tiles for matching period keys', () => {
  const drawCalls: unknown[][] = [];
  const context = {
    clearRect: () => {},
    drawImage: (...args: unknown[]) => {
      drawCalls.push(args);
    },
  } as unknown as CanvasRenderingContext2D;
  const mapImage = { tag: 'map-image' } as unknown as CanvasImageSource;
  const cropsImage = { tag: 'crops-image' } as unknown as CanvasImageSource;
  const characterImage = { tag: 'character-image' } as unknown as CanvasImageSource;

  drawGameCanvasFrame({
    canvas: {} as HTMLCanvasElement,
    context,
    cellSize: 32,
    characterAnimationFrame: 0,
    characterPosition: { x: 3, y: 4 },
    characterSpriteDirection: 'down',
    dailyStats: [],
    dailyStatsByDate: {
      '2026-01-01': {
        date: '2026-01-01',
        quarter: 1,
        totalPoint: 7,
        stat: {
          periodStart: '2026-01-01',
          gitsopId: '19102143',
          username: '홍인택',
          commitCount: 3,
          apiCallCount: 2,
          attendanceCount: 1,
          mrMergeCount: 0,
          issueCount: 0,
          commentCount: 2,
          updatedAt: '2026-01-01T23:33:15.131106+09:00',
        },
      },
    },
    farmTiles: [
      {
        type: 'ground',
        startPoint: false,
        startType: null,
        x: 10,
        y: 11,
        walkable: true,
        farm: true,
        quarter: 1,
        week: 1,
        day: 1,
        date: '2026-01-01',
      },
      {
        type: 'ground',
        startPoint: false,
        startType: null,
        x: 11,
        y: 11,
        walkable: true,
        farm: true,
        quarter: 1,
        week: 1,
        day: 1,
        date: '2026-01-01',
      },
    ],
    dtMs: 40,
    frameEndedAtMs: null,
    frameNumber: 1,
    frameStartedAtMs: 1000,
    height: 608,
    isFocused: true,
    isCharacterMoving: false,
    mapRenderOffsetPx: { x: 0, y: 0 },
    mapTiles: [[{
      type: 'ground',
      startPoint: false,
      startType: null,
      x: 0,
      y: 0,
      walkable: true,
      farm: true,
      quarter: 1,
      week: 1,
      day: 1,
    }]],
    spriteCatalog: createGameCanvasSpriteCatalog([
      { id: 'map', src: '/map.png', image: mapImage },
      { id: 'crops', src: '/crops.png', image: cropsImage },
      { id: 'character', src: '/character.png', image: characterImage },
    ]),
    targetMapRenderOffsetPx: { x: 0, y: 0 },
    blockedMoveShakeOffsetPx: { x: 0, y: 0 },
    width: 608,
  });

  assert.deepEqual(drawCalls, [
    [mapImage, 0, 0],
    [cropsImage, 160, 0, 32, 32, 320, 352, 32, 32],
    [cropsImage, 160, 0, 32, 32, 352, 352, 32, 32],
    [characterImage, 0, 0, 32, 32, 288, 288, 32, 32],
  ]);
});

test('drawGameCanvasFrame uses the active crop sprite only for the farm tile directly below the character', () => {
  const drawCalls: unknown[][] = [];
  const fillTextCalls: unknown[][] = [];
  const context = {
    clearRect: () => {},
    drawImage: (...args: unknown[]) => {
      drawCalls.push(args);
    },
    fillText: (...args: unknown[]) => {
      fillTextCalls.push(args);
    },
    measureText: (value: string) => ({
      width: value.length * 8,
    }),
    font: '',
    textAlign: 'start',
    textBaseline: 'alphabetic',
    fillStyle: '#000000',
  } as unknown as CanvasRenderingContext2D;
  const mapImage = { tag: 'map-image' } as unknown as CanvasImageSource;
  const cropsImage = { tag: 'crops-image' } as unknown as CanvasImageSource;
  const characterImage = { tag: 'character-image' } as unknown as CanvasImageSource;
  const popupStatImage = { tag: 'popup-stat-image' } as unknown as CanvasImageSource;

  drawGameCanvasFrame({
    canvas: {} as HTMLCanvasElement,
    context,
    cellSize: 32,
    characterAnimationFrame: 0,
    characterPosition: { x: 10, y: 10 },
    characterSpriteDirection: 'down',
    dailyStats: [],
    dailyStatsByDate: {
      '2026-01-01': {
        date: '2026-01-01',
        quarter: 1,
        totalPoint: 7,
        stat: {
          periodStart: '2026-01-01',
          gitsopId: '19102143',
          username: '홍인택',
          commitCount: 3,
          apiCallCount: 2,
          attendanceCount: 1,
          mrMergeCount: 0,
          issueCount: 4,
          commentCount: 2,
          updatedAt: '2026-01-01T23:33:15.131106+09:00',
        },
      },
    },
    farmTiles: [
      {
        type: 'ground',
        startPoint: false,
        startType: null,
        x: 10,
        y: 11,
        walkable: true,
        farm: true,
        quarter: 1,
        week: 1,
        day: 1,
        date: '2026-01-01',
      },
      {
        type: 'ground',
        startPoint: false,
        startType: null,
        x: 11,
        y: 11,
        walkable: true,
        farm: true,
        quarter: 1,
        week: 1,
        day: 1,
        date: '2026-01-01',
      },
    ],
    dtMs: 40,
    frameEndedAtMs: null,
    frameNumber: 1,
    frameStartedAtMs: 1000,
    height: 608,
    isFocused: true,
    isCharacterMoving: false,
    mapRenderOffsetPx: { x: 0, y: 0 },
    mapTiles: [[{
      type: 'ground',
      startPoint: false,
      startType: null,
      x: 0,
      y: 0,
      walkable: true,
      farm: true,
      quarter: 1,
      week: 1,
      day: 1,
    }]],
    spriteCatalog: createGameCanvasSpriteCatalog([
      { id: 'map', src: '/map.png', image: mapImage },
      { id: 'crops', src: '/crops.png', image: cropsImage },
      { id: 'character', src: '/character.png', image: characterImage },
      { id: 'popupStat', src: '/popup_stat.png', image: popupStatImage },
    ]),
    targetMapRenderOffsetPx: { x: 0, y: 0 },
    blockedMoveShakeOffsetPx: { x: 0, y: 0 },
    width: 608,
  });

  assert.deepEqual(drawCalls, [
    [mapImage, 0, 0],
    [cropsImage, 160, 64, 32, 32, 320, 352, 32, 32],
    [cropsImage, 160, 0, 32, 32, 352, 352, 32, 32],
    [characterImage, 0, 0, 32, 32, 288, 288, 32, 32],
    [popupStatImage, 0, 0, 160, 160, 224, 120, 160, 160],
  ]);
  assert.deepEqual(fillTextCalls, [
    ['2026-01-01', 240, 154],
    ['2', 353, 184],
    ['3', 353, 206],
    ['0', 353, 228],
    ['4', 353, 250],
  ]);
  assert.equal(context.font, 'normal 800 11px "JetBrains Mono"');
});

test('drawGameCanvasFrame still shows the active crop date popup when totalPoint is 0', () => {
  const drawCalls: unknown[][] = [];
  const fillTextCalls: unknown[][] = [];
  const context = {
    clearRect: () => {},
    drawImage: (...args: unknown[]) => {
      drawCalls.push(args);
    },
    fillText: (...args: unknown[]) => {
      fillTextCalls.push(args);
    },
    measureText: (value: string) => ({
      width: value.length * 8,
    }),
    font: '',
    textAlign: 'start',
    textBaseline: 'alphabetic',
    fillStyle: '#000000',
  } as unknown as CanvasRenderingContext2D;
  const mapImage = { tag: 'map-image' } as unknown as CanvasImageSource;
  const cropsImage = { tag: 'crops-image' } as unknown as CanvasImageSource;
  const characterImage = { tag: 'character-image' } as unknown as CanvasImageSource;
  const popupStatImage = { tag: 'popup-stat-image' } as unknown as CanvasImageSource;

  drawGameCanvasFrame({
    canvas: {} as HTMLCanvasElement,
    context,
    cellSize: 32,
    characterAnimationFrame: 0,
    characterPosition: { x: 10, y: 10 },
    characterSpriteDirection: 'down',
    dailyStats: [],
    dailyStatsByDate: {
      '2026-01-01': {
        date: '2026-01-01',
        quarter: 1,
        totalPoint: 0,
        stat: {
          periodStart: '2026-01-01',
          gitsopId: '19102143',
          username: '홍인택',
          commitCount: 0,
          apiCallCount: 0,
          attendanceCount: 0,
          mrMergeCount: 0,
          issueCount: 0,
          commentCount: 0,
          updatedAt: '2026-01-01T23:33:15.131106+09:00',
        },
      },
    },
    farmTiles: [
      {
        type: 'ground',
        startPoint: false,
        startType: null,
        x: 10,
        y: 11,
        walkable: true,
        farm: true,
        quarter: 1,
        week: 1,
        day: 1,
        date: '2026-01-01',
      },
    ],
    dtMs: 40,
    frameEndedAtMs: null,
    frameNumber: 1,
    frameStartedAtMs: 1000,
    height: 608,
    isFocused: true,
    isCharacterMoving: false,
    mapRenderOffsetPx: { x: 0, y: 0 },
    mapTiles: [[{
      type: 'ground',
      startPoint: false,
      startType: null,
      x: 0,
      y: 0,
      walkable: true,
      farm: true,
      quarter: 1,
      week: 1,
      day: 1,
    }]],
    spriteCatalog: createGameCanvasSpriteCatalog([
      { id: 'map', src: '/map.png', image: mapImage },
      { id: 'crops', src: '/crops.png', image: cropsImage },
      { id: 'character', src: '/character.png', image: characterImage },
      { id: 'popupStat', src: '/popup_stat.png', image: popupStatImage },
    ]),
    targetMapRenderOffsetPx: { x: 0, y: 0 },
    blockedMoveShakeOffsetPx: { x: 0, y: 0 },
    width: 608,
  });

  assert.deepEqual(drawCalls, [
    [mapImage, 0, 0],
    [characterImage, 0, 0, 32, 32, 288, 288, 32, 32],
    [popupStatImage, 0, 0, 160, 160, 224, 120, 160, 160],
  ]);
  assert.deepEqual(fillTextCalls, [
    ['2026-01-01', 240, 154],
    ['0', 353, 184],
    ['0', 353, 206],
    ['0', 353, 228],
    ['0', 353, 250],
  ]);
  assert.equal(context.font, 'normal 800 11px "JetBrains Mono"');
});

test('drawGameCanvasFrame renders crop type from stat quarter onto the slot quarter tile', () => {
  const drawCalls: unknown[][] = [];
  const context = {
    clearRect: () => {},
    drawImage: (...args: unknown[]) => {
      drawCalls.push(args);
    },
    fillRect: () => {},
    fillText: () => {},
    measureText: () => ({ width: 8 }),
    font: '',
    textAlign: 'start',
    textBaseline: 'alphabetic',
    fillStyle: '#000000',
  } as unknown as CanvasRenderingContext2D;
  const mapImage = { tag: 'map-image' } as unknown as CanvasImageSource;
  const cropsImage = { tag: 'crops-image' } as unknown as CanvasImageSource;
  const characterImage = { tag: 'character-image' } as unknown as CanvasImageSource;
  const popupStatImage = { tag: 'popup-stat-image' } as unknown as CanvasImageSource;

  drawGameCanvasFrame({
    canvas: {} as HTMLCanvasElement,
    context,
    cellSize: 32,
    characterAnimationFrame: 0,
    characterPosition: { x: 3, y: 4 },
    characterSpriteDirection: 'down',
    dailyStats: [],
    dailyStatsByDate: {
      '2026-10-01': {
        date: '2026-10-01',
        quarter: 4,
        totalPoint: 5,
        stat: {
          periodStart: '2026-10-01',
          gitsopId: '19102143',
          username: '홍인택',
          commitCount: 2,
          apiCallCount: 2,
          attendanceCount: 1,
          mrMergeCount: 0,
          issueCount: 0,
          commentCount: 0,
          updatedAt: '2026-10-01T23:33:15.131106+09:00',
        },
      },
    },
    farmTiles: [
      {
        type: 'ground',
        startPoint: false,
        startType: null,
        x: 10,
        y: 11,
        walkable: true,
        farm: true,
        quarter: 3,
        week: 14,
        day: 4,
        date: '2026-10-01',
      },
    ],
    dtMs: 40,
    frameEndedAtMs: null,
    frameNumber: 1,
    frameStartedAtMs: 1000,
    height: 608,
    isFocused: true,
    isCharacterMoving: false,
    mapRenderOffsetPx: { x: 0, y: 0 },
    mapTiles: [[{
      type: 'ground',
      startPoint: false,
      startType: null,
      x: 0,
      y: 0,
      walkable: true,
      farm: true,
      quarter: 1,
      week: 1,
      day: 1,
    }]],
    spriteCatalog: createGameCanvasSpriteCatalog([
      { id: 'map', src: '/map.png', image: mapImage },
      { id: 'crops', src: '/crops.png', image: cropsImage },
      { id: 'character', src: '/character.png', image: characterImage },
      { id: 'popupStat', src: '/popup_stat.png', image: popupStatImage },
    ]),
    targetMapRenderOffsetPx: { x: 0, y: 0 },
    blockedMoveShakeOffsetPx: { x: 0, y: 0 },
    width: 608,
  });

  assert.deepEqual(drawCalls, [
    [mapImage, 0, 0],
    [cropsImage, 32, 32, 32, 32, 320, 352, 32, 32],
    [characterImage, 0, 0, 32, 32, 288, 288, 32, 32],
  ]);
});

test('drawGameCanvasFrame uses the active building sprite when the character is orthogonally adjacent', () => {
  const drawCalls: unknown[][] = [];
  const context = {
    clearRect: () => {},
    drawImage: (...args: unknown[]) => {
      drawCalls.push(args);
    },
  } as unknown as CanvasRenderingContext2D;
  const mapImage = { tag: 'map-image' } as unknown as CanvasImageSource;
  const buildingsImage = { tag: 'buildings-image' } as unknown as CanvasImageSource;
  const popupEnterImage = { tag: 'popup-enter-image' } as unknown as CanvasImageSource;
  const characterImage = { tag: 'character-image' } as unknown as CanvasImageSource;

  drawGameCanvasFrame({
    canvas: {} as HTMLCanvasElement,
    context,
    cellSize: 32,
    characterAnimationFrame: 0,
    characterPosition: { x: 2, y: 0 },
    characterSpriteDirection: 'down',
    dailyStats: [],
    dailyStatsByDate: {},
    farmTiles: [],
    dtMs: 40,
    frameEndedAtMs: null,
    frameNumber: 1,
    frameStartedAtMs: 1000,
    height: 608,
    isFocused: true,
    isCharacterMoving: false,
    mapRenderOffsetPx: { x: 0, y: 0 },
    mapTiles: [
      [
        {
          type: 'notice',
          startPoint: false,
          startType: null,
          x: 0,
          y: 0,
          walkable: false,
          farm: false,
          quarter: null,
          week: null,
          day: null,
        },
        {
          type: 'notice',
          startPoint: false,
          startType: null,
          x: 1,
          y: 0,
          walkable: false,
          farm: false,
          quarter: null,
          week: null,
          day: null,
        },
      ],
      [
        {
          type: 'notice',
          startPoint: false,
          startType: null,
          x: 0,
          y: 1,
          walkable: false,
          farm: false,
          quarter: null,
          week: null,
          day: null,
        },
        {
          type: 'notice',
          startPoint: false,
          startType: null,
          x: 1,
          y: 1,
          walkable: false,
          farm: false,
          quarter: null,
          week: null,
          day: null,
        },
      ],
    ],
    spriteCatalog: createGameCanvasSpriteCatalog([
      { id: 'map', src: '/map.png', image: mapImage },
      { id: 'buildings', src: '/buildings.png', image: buildingsImage },
      { id: 'popupEnter', src: '/popup_enter.png', image: popupEnterImage },
      { id: 'character', src: '/character.png', image: characterImage },
    ]),
    targetMapRenderOffsetPx: { x: 0, y: 0 },
    blockedMoveShakeOffsetPx: { x: 0, y: 0 },
    width: 608,
  });

  assert.deepEqual(drawCalls, [
    [mapImage, 0, 0],
    [buildingsImage, 64, 0, 64, 64, 0, 0, 64, 64],
    [characterImage, 0, 0, 32, 32, 288, 288, 32, 32],
    [popupEnterImage, 0, 0, 106, 42, 251, 234, 106, 42],
  ]);
});

test('drawGameCanvasFrame keeps the default building sprite when the character is only diagonally adjacent', () => {
  const drawCalls: unknown[][] = [];
  const context = {
    clearRect: () => {},
    drawImage: (...args: unknown[]) => {
      drawCalls.push(args);
    },
  } as unknown as CanvasRenderingContext2D;
  const mapImage = { tag: 'map-image' } as unknown as CanvasImageSource;
  const buildingsImage = { tag: 'buildings-image' } as unknown as CanvasImageSource;
  const popupEnterImage = { tag: 'popup-enter-image' } as unknown as CanvasImageSource;
  const characterImage = { tag: 'character-image' } as unknown as CanvasImageSource;

  drawGameCanvasFrame({
    canvas: {} as HTMLCanvasElement,
    context,
    cellSize: 32,
    characterAnimationFrame: 0,
    characterPosition: { x: 2, y: 2 },
    characterSpriteDirection: 'down',
    dailyStats: [],
    dailyStatsByDate: {},
    farmTiles: [],
    dtMs: 40,
    frameEndedAtMs: null,
    frameNumber: 1,
    frameStartedAtMs: 1000,
    height: 608,
    isFocused: true,
    isCharacterMoving: false,
    mapRenderOffsetPx: { x: 0, y: 0 },
    mapTiles: [
      [
        {
          type: 'notice',
          startPoint: false,
          startType: null,
          x: 0,
          y: 0,
          walkable: false,
          farm: false,
          quarter: null,
          week: null,
          day: null,
        },
        {
          type: 'notice',
          startPoint: false,
          startType: null,
          x: 1,
          y: 0,
          walkable: false,
          farm: false,
          quarter: null,
          week: null,
          day: null,
        },
      ],
      [
        {
          type: 'notice',
          startPoint: false,
          startType: null,
          x: 0,
          y: 1,
          walkable: false,
          farm: false,
          quarter: null,
          week: null,
          day: null,
        },
        {
          type: 'notice',
          startPoint: false,
          startType: null,
          x: 1,
          y: 1,
          walkable: false,
          farm: false,
          quarter: null,
          week: null,
          day: null,
        },
      ],
      [
        {
          type: 'ground',
          startPoint: false,
          startType: null,
          x: 0,
          y: 2,
          walkable: true,
          farm: true,
          quarter: null,
          week: null,
          day: null,
        },
        {
          type: 'ground',
          startPoint: false,
          startType: null,
          x: 1,
          y: 2,
          walkable: true,
          farm: true,
          quarter: null,
          week: null,
          day: null,
        },
        {
          type: 'ground',
          startPoint: false,
          startType: null,
          x: 2,
          y: 2,
          walkable: true,
          farm: true,
          quarter: null,
          week: null,
          day: null,
        },
      ],
    ],
    spriteCatalog: createGameCanvasSpriteCatalog([
      { id: 'map', src: '/map.png', image: mapImage },
      { id: 'buildings', src: '/buildings.png', image: buildingsImage },
      { id: 'popupEnter', src: '/popup_enter.png', image: popupEnterImage },
      { id: 'character', src: '/character.png', image: characterImage },
    ]),
    targetMapRenderOffsetPx: { x: 0, y: 0 },
    blockedMoveShakeOffsetPx: { x: 0, y: 0 },
    width: 608,
  });

  assert.deepEqual(drawCalls, [
    [mapImage, 0, 0],
    [buildingsImage, 0, 0, 64, 64, 0, 0, 64, 64],
    [characterImage, 0, 0, 32, 32, 288, 288, 32, 32],
  ]);
});

test('drawGameCanvasFrame renders the pause overlay above the game scene when focus is lost', () => {
  const drawCalls: unknown[][] = [];
  const context = {
    clearRect: () => {},
    drawImage: (...args: unknown[]) => {
      drawCalls.push(args);
    },
  } as unknown as CanvasRenderingContext2D;
  const mapImage = { tag: 'map-image' } as unknown as CanvasImageSource;
  const characterImage = { tag: 'character-image' } as unknown as CanvasImageSource;
  const pauseImage = { tag: 'pause-image' } as unknown as CanvasImageSource;

  drawGameCanvasFrame({
    canvas: {} as HTMLCanvasElement,
    context,
    cellSize: 32,
    characterAnimationFrame: 0,
    characterPosition: { x: 3, y: 4 },
    characterSpriteDirection: 'down',
    dailyStats: [],
    dailyStatsByDate: {},
    farmTiles: [],
    dtMs: 40,
    frameEndedAtMs: null,
    frameNumber: 1,
    frameStartedAtMs: 1000,
    height: 608,
    isFocused: false,
    isCharacterMoving: false,
    mapRenderOffsetPx: { x: 0, y: 0 },
    mapTiles: [[{
      type: 'ground',
      startPoint: false,
      startType: null,
      x: 0,
      y: 0,
      walkable: true,
      farm: true,
      quarter: null,
      week: null,
      day: null,
    }]],
    spriteCatalog: createGameCanvasSpriteCatalog([
      { id: 'map', src: '/map.png', image: mapImage },
      { id: 'character', src: '/character.png', image: characterImage },
      { id: 'pause', src: '/pause.png', image: pauseImage },
    ]),
    targetMapRenderOffsetPx: { x: 0, y: 0 },
    blockedMoveShakeOffsetPx: { x: 0, y: 0 },
    width: 608,
  });

  assert.deepEqual(drawCalls, [
    [mapImage, 0, 0],
    [characterImage, 0, 0, 32, 32, 288, 288, 32, 32],
    [pauseImage, 0, 0, 608, 608, 0, 0, 608, 608],
  ]);
});
