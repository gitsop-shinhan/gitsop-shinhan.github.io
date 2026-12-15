import type { GameCanvasFarmTile, GameCanvasMapTiles } from './types';

const padTwoDigits = (value: number) => value.toString().padStart(2, '0');
const createLocalDate = (year: number, month: number, day: number) => new Date(year, month - 1, day);
const getWeekMonday = (date: Date) => {
  const monday = new Date(date);
  const dayOffset = ((date.getDay() + 6) % 7);
  monday.setDate(date.getDate() - dayOffset);
  monday.setHours(0, 0, 0, 0);
  return monday;
};

const normalizePositiveInteger = (value: string | number | null): number | null => {
  if (value === null) {
    return null;
  }

  const normalized = Number(value);
  if (!Number.isInteger(normalized) || normalized <= 0) {
    return null;
  }

  return normalized;
};

const resolveQuarterStartDate = (targetYear: number, quarter: number) => (
  createLocalDate(targetYear, ((quarter - 1) * 3) + 1, 1)
);

export function resolveGameCanvasFarmTileDate({
  day,
  quarter,
  targetYear,
  week,
}: {
  day: number;
  quarter: number;
  targetYear: number;
  week: number;
}): string {
  const quarterStartWeekMonday = getWeekMonday(resolveQuarterStartDate(targetYear, quarter));
  const tileDate = new Date(quarterStartWeekMonday);
  tileDate.setDate(quarterStartWeekMonday.getDate() + ((week - 1) * 7) + (day - 1));

  return `${tileDate.getFullYear()}-${padTwoDigits(tileDate.getMonth() + 1)}-${padTwoDigits(tileDate.getDate())}`;
}

export function createGameCanvasFarmTiles(
  mapTiles: GameCanvasMapTiles,
  targetYear: number,
): GameCanvasFarmTile[] {
  return mapTiles.flatMap((row) => row.flatMap((tile) => {
    if (!tile.farm) {
      return [];
    }

    const quarter = normalizePositiveInteger(tile.quarter);
    const week = normalizePositiveInteger(tile.week);
    const day = normalizePositiveInteger(tile.day);
    if (!quarter || !week || !day) {
      return [];
    }

    return [{
      ...tile,
      date: resolveGameCanvasFarmTileDate({
        day,
        quarter,
        targetYear,
        week,
      }),
    }];
  }));
}
