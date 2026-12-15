import type { CSSProperties } from 'react';
import type { MilestoneTimelineScale } from '@/lib/projects/milestone-model';

type ResolveTimelineGridBackgroundStyleParams = {
  selectedScale: MilestoneTimelineScale;
  baseTimelineDayWidth: number;
  windowStartDate?: string;
  intervalBoundaryOffsetsDays?: number[];
};

const parseDate = (value?: string) => {
  if (!value) {
    return undefined;
  }

  const parsed = new Date(`${value}T00:00:00`);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
};

export const resolveTimelineGridBackgroundStyle = ({
  selectedScale,
  baseTimelineDayWidth,
  windowStartDate,
  intervalBoundaryOffsetsDays,
}: ResolveTimelineGridBackgroundStyleParams): CSSProperties => {
  if (selectedScale === 'quarter' || selectedScale === 'year') {
    const intervalLinePositionsPx = (intervalBoundaryOffsetsDays ?? [])
      .filter((offsetDays) => Number.isFinite(offsetDays) && offsetDays > 0)
      .map((offsetDays) => offsetDays * baseTimelineDayWidth);

    if (intervalLinePositionsPx.length === 0) {
      return {
        backgroundImage: 'none',
      };
    }

    return {
      backgroundImage: intervalLinePositionsPx
        .map((positionPx) => (
          `linear-gradient(to right, ` +
          `transparent ${positionPx}px, ` +
          `var(--milestone-grid-line) ${positionPx}px, ` +
          `var(--milestone-grid-line) ${positionPx + 1}px, ` +
          `transparent ${positionPx + 1}px)`
        ))
        .join(','),
      backgroundSize: '100% 100%',
      backgroundRepeat: 'no-repeat',
    };
  }

  const parsedStartDate = parseDate(windowStartDate);
  if (!parsedStartDate) {
    return {
      backgroundSize: `${baseTimelineDayWidth * 7}px 100%`,
    };
  }

  const daysUntilSunday = (7 - parsedStartDate.getDay()) % 7;

  return {
    backgroundSize: `${baseTimelineDayWidth * 7}px 100%`,
    backgroundPositionX: `${daysUntilSunday * baseTimelineDayWidth}px`,
  };
};
