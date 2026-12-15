import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';

const require = createRequire(import.meta.url);

const {
  createGameCanvasSpriteCatalog,
  drawGameCanvasSpriteRegion,
  getGameCanvasSpriteFile,
  setGameCanvasSpriteFileImage,
} = require('./sprites.ts');

test('createGameCanvasSpriteCatalog indexes sprite files by id', () => {
  const catalog = createGameCanvasSpriteCatalog([
    { id: 'hero', src: '/sprites/hero.png', image: null },
    { id: 'bg', src: '/sprites/background.png', image: null },
  ]);

  assert.equal(catalog.size, 2);
  assert.deepEqual(getGameCanvasSpriteFile(catalog, 'hero'), {
    id: 'hero',
    image: null,
    src: '/sprites/hero.png',
  });
});

test('drawGameCanvasSpriteRegion draws the requested source and destination bounds', () => {
  const image = { tag: 'hero-image' } as unknown as HTMLImageElement;
  const drawCalls: unknown[][] = [];
  const context = {
    drawImage: (...args: unknown[]) => {
      drawCalls.push(args);
    },
  } as unknown as CanvasRenderingContext2D;
  const catalog = createGameCanvasSpriteCatalog([
    { id: 'hero', src: '/sprites/hero.png', image },
  ]);

  const didDraw = drawGameCanvasSpriteRegion({
    catalog,
    context,
    spriteId: 'hero',
    source: { x: 2, y: 4, width: 16, height: 24 },
    destination: { x: 100, y: 120, width: 32, height: 48 },
  });

  assert.equal(didDraw, true);
  assert.deepEqual(drawCalls, [
    [image, 2, 4, 16, 24, 100, 120, 32, 48],
  ]);
});

test('drawGameCanvasSpriteRegion returns false when the sprite is missing or unloaded', () => {
  const context = {
    drawImage: () => {
      throw new Error('drawImage should not run');
    },
  } as unknown as CanvasRenderingContext2D;
  const catalog = createGameCanvasSpriteCatalog([
    { id: 'hero', src: '/sprites/hero.png', image: null },
  ]);

  assert.equal(
    drawGameCanvasSpriteRegion({
      catalog,
      context,
      spriteId: 'hero',
      source: { x: 0, y: 0, width: 16, height: 16 },
      destination: { x: 0, y: 0, width: 16, height: 16 },
    }),
    false,
  );

  assert.equal(
    drawGameCanvasSpriteRegion({
      catalog,
      context,
      spriteId: 'enemy',
      source: { x: 0, y: 0, width: 16, height: 16 },
      destination: { x: 0, y: 0, width: 16, height: 16 },
    }),
    false,
  );
});

test('setGameCanvasSpriteFileImage replaces the loaded image for one sprite id', () => {
  const initialCatalog = createGameCanvasSpriteCatalog([
    { id: 'msp', src: '/sprites/map.png', image: null },
    { id: 'character', src: '/sprites/character.png', image: null },
  ]);
  const loadedImage = { tag: 'loaded-image' } as unknown as CanvasImageSource;

  const nextCatalog = setGameCanvasSpriteFileImage(initialCatalog, 'character', loadedImage);

  assert.equal(getGameCanvasSpriteFile(nextCatalog, 'msp')?.image, null);
  assert.equal(getGameCanvasSpriteFile(nextCatalog, 'character')?.image, loadedImage);
  assert.notEqual(nextCatalog, initialCatalog);
});
