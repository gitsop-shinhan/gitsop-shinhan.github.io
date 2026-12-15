import type {
  GameCanvasSpriteCatalog,
  GameCanvasSpriteDrawInput,
  GameCanvasSpriteFile,
} from './types';

export function createGameCanvasSpriteCatalog(
  spriteFiles: GameCanvasSpriteFile[],
): GameCanvasSpriteCatalog {
  return new Map(spriteFiles.map((spriteFile) => [spriteFile.id, spriteFile] as const));
}

export function getGameCanvasSpriteFile(
  catalog: GameCanvasSpriteCatalog,
  spriteId: string,
): GameCanvasSpriteFile | undefined {
  return catalog.get(spriteId);
}

export function setGameCanvasSpriteFileImage(
  catalog: GameCanvasSpriteCatalog,
  spriteId: string,
  image: CanvasImageSource,
): GameCanvasSpriteCatalog {
  const spriteFile = getGameCanvasSpriteFile(catalog, spriteId);
  if (!spriteFile) {
    return catalog;
  }

  const nextCatalog = new Map(catalog);
  nextCatalog.set(spriteId, {
    ...spriteFile,
    image,
  });

  return nextCatalog;
}

export function drawGameCanvasSpriteRegion({
  catalog,
  context,
  spriteId,
  source,
  destination,
}: GameCanvasSpriteDrawInput): boolean {
  const spriteFile = getGameCanvasSpriteFile(catalog, spriteId);
  if (!spriteFile?.image) {
    return false;
  }

  context.drawImage(
    spriteFile.image,
    source.x,
    source.y,
    source.width,
    source.height,
    destination.x,
    destination.y,
    destination.width,
    destination.height,
  );

  return true;
}
