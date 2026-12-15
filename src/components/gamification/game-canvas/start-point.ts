import { getQuarterDayInfo } from '../../../lib/gamification/date.ts';
import type { GameCanvasCharacterPosition, GameCanvasStartPointMap } from './types';

const QUARTER_KEY_MAP = {
  1: 'Q1',
  2: 'Q2',
  3: 'Q3',
  4: 'Q4',
} as const;

export function resolveGameCanvasStartPointByQuarter(
  startPoints: GameCanvasStartPointMap,
  quarter: 1 | 2 | 3 | 4,
): GameCanvasCharacterPosition {
  const quarterKey = QUARTER_KEY_MAP[quarter];
  const startPoint = startPoints[quarterKey];

  if (!startPoint) {
    throw new Error(`Missing start point for quarter ${quarterKey}`);
  }

  return {
    x: startPoint.x,
    y: startPoint.y,
  };
}

export function resolveGameCanvasStartPointByDate(
  startPoints: GameCanvasStartPointMap,
  now: Date,
): GameCanvasCharacterPosition {
  const { quarter } = getQuarterDayInfo(now);
  return resolveGameCanvasStartPointByQuarter(startPoints, quarter);
}
