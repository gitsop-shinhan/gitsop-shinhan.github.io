import type { StaticImageData } from 'next/image';
import buildingsPng from '@/assets/gamification/buildings.png';
import characterPng from '@/assets/gamification/character.png';
import characterStandingPng from '@/assets/gamification/character_standing.png';
import cropsPng from '@/assets/gamification/crops.png';
import mapPng from '@/assets/gamification/map.png';
import gameMapJson from '@/assets/gamification/map.json';
import pausePng from '@/assets/gamification/pause.png';
import popupEnterPng from '@/assets/gamification/popup_enter.png';
import popupStatPng from '@/assets/gamification/popup_stat.png';
import { resolveGameCanvasStartPointByDate } from './start-point';
import type {
  GameCanvasCharacterPosition,
  GameCanvasMapData,
  GameCanvasMapTiles,
  GameCanvasSpriteFile,
  GameCanvasStartPointMap,
} from './types';

const resolveAssetSrc = (asset: string | StaticImageData) => (
  typeof asset === 'string' ? asset : asset.src
);

const gameMapData = gameMapJson as GameCanvasMapData;

export const startPoints: GameCanvasStartPointMap = gameMapData.startPoints;
export const mapTiles: GameCanvasMapTiles = gameMapData.map;

export function resolveDefaultGameCanvasInitialCharacterPosition(
  now: Date = new Date(),
): GameCanvasCharacterPosition {
  return resolveGameCanvasStartPointByDate(startPoints, now);
}

export const defaultGameCanvasSpriteFiles: GameCanvasSpriteFile[] = [
  {
    id: 'map',
    src: resolveAssetSrc(mapPng),
    image: null,
  },
  {
    id: 'buildings',
    src: resolveAssetSrc(buildingsPng),
    image: null,
  },
  {
    id: 'crops',
    src: resolveAssetSrc(cropsPng),
    image: null,
  },
  {
    id: 'character',
    src: resolveAssetSrc(characterPng),
    image: null,
  },
  {
    id: 'characterStanding',
    src: resolveAssetSrc(characterStandingPng),
    image: null,
  },
  {
    id: 'popupEnter',
    src: resolveAssetSrc(popupEnterPng),
    image: null,
  },
  {
    id: 'pause',
    src: resolveAssetSrc(pausePng),
    image: null,
  },
  {
    id: 'popupStat',
    src: resolveAssetSrc(popupStatPng),
    image: null,
  },
];
