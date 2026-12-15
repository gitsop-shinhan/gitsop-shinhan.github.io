export type ForestQuarter = 1 | 2 | 3 | 4;

export type ForestQuarterPeriod = {
  year: number;
  quarter: ForestQuarter;
};

export type MyForestCharacterVariant =
  | 'points0To100'
  | 'points101To250'
  | 'points251To500'
  | 'points501To750'
  | 'points751Plus';

export type MyForestDailyStat = {
  date: string;
  attendanceCount: number;
  commitCount: number;
  mrMergeCount: number;
  commentCount: number;
};

export type MyForestHeatmapCell = {
  key: string;
  column: number;
  row: number;
  dateIso: string | null;
  points: number;
  level: 0 | 1 | 2 | 3 | 4 | 5;
  isInQuarter: boolean;
  isFuture: boolean;
};

export type MyForestMonthMarker = {
  column: number;
  label: string;
};

export type MyForestPanelData = {
  period: ForestQuarterPeriod;
  attendance: number;
  commitPoints: number;
  mrPoints: number;
  commentCount: number;
  totalScore: number;
  cells: MyForestHeatmapCell[];
  monthMarkers: MyForestMonthMarker[];
  characterVariant: MyForestCharacterVariant;
};

const GRID_COLUMNS = 14;
const DISPLAYED_WEEKDAY_OFFSETS = [1, 2, 3, 4, 5] as const;
const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;
const MAX_FOREST_HISTORY_QUARTERS = 8;

const createLocalDate = (year: number, monthIndex: number, day: number) => new Date(year, monthIndex, day, 12, 0, 0, 0);

const cloneLocalDate = (value: Date) => createLocalDate(value.getFullYear(), value.getMonth(), value.getDate());

const parseIsoDate = (value: string) => {
  const [year, month, day] = value.split('-').map((part) => Number(part));
  return createLocalDate(year, month - 1, day);
};

const addDays = (value: Date, days: number) => {
  const next = cloneLocalDate(value);
  next.setDate(next.getDate() + days);
  return next;
};

const diffDays = (left: Date, right: Date) => {
  const ONE_DAY = 24 * 60 * 60 * 1000;
  return Math.round((left.getTime() - right.getTime()) / ONE_DAY);
};

const isSameOrAfter = (left: Date, right: Date) => diffDays(left, right) >= 0;

const isSameOrBefore = (left: Date, right: Date) => diffDays(left, right) <= 0;

const getQuarterStartMonthIndex = (quarter: ForestQuarter) => (quarter - 1) * 3;

const toForestQuarterIndex = (period: ForestQuarterPeriod) => (period.year * 4) + (period.quarter - 1);

export const getCurrentForestQuarterPeriod = (now: Date = new Date()): ForestQuarterPeriod => ({
  year: now.getFullYear(),
  quarter: (Math.floor(now.getMonth() / 3) + 1) as ForestQuarter,
});

export const shiftForestQuarterPeriod = (
  period: ForestQuarterPeriod,
  delta: number,
): ForestQuarterPeriod => {
  const absoluteQuarterIndex = toForestQuarterIndex(period) + delta;
  const year = Math.floor(absoluteQuarterIndex / 4);
  const quarter = ((absoluteQuarterIndex % 4) + 4) % 4;

  return {
    year,
    quarter: (quarter + 1) as ForestQuarter,
  };
};

export const getMinimumForestQuarterPeriod = (
  referencePeriod: ForestQuarterPeriod = getCurrentForestQuarterPeriod(),
) => shiftForestQuarterPeriod(referencePeriod, -MAX_FOREST_HISTORY_QUARTERS);

export const canShiftForestQuarterPeriod = (
  period: ForestQuarterPeriod,
  delta: number,
  referencePeriod: ForestQuarterPeriod = getCurrentForestQuarterPeriod(),
) => {
  if (delta >= 0) {
    return true;
  }

  const nextPeriod = shiftForestQuarterPeriod(period, delta);
  return toForestQuarterIndex(nextPeriod) >= toForestQuarterIndex(getMinimumForestQuarterPeriod(referencePeriod));
};

export const formatForestQuarterLabel = (period: ForestQuarterPeriod) => (
  `Q${period.quarter} ${period.year}`
);

export const getForestQuarterBounds = (period: ForestQuarterPeriod) => {
  const quarterStartMonthIndex = getQuarterStartMonthIndex(period.quarter);
  const quarterStart = createLocalDate(period.year, quarterStartMonthIndex, 1);
  const quarterEnd = createLocalDate(period.year, quarterStartMonthIndex + 3, 0);

  return {
    quarterStart,
    quarterEnd,
  };
};

const getSundayStartOfWeek = (value: Date) => addDays(value, -value.getDay());

const toIsoDate = (value: Date) => {
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, '0');
  const day = String(value.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const resolveForestHeatmapLevel = (points: number): 0 | 1 | 2 | 3 | 4 | 5 => {
  if (points >= 13) {
    return 5;
  }
  if (points >= 10) {
    return 4;
  }
  if (points >= 7) {
    return 3;
  }
  if (points >= 4) {
    return 2;
  }
  if (points >= 1) {
    return 1;
  }
  return 0;
};

export const resolveForestCharacterVariant = (totalScore: number): MyForestCharacterVariant => {
  if (totalScore >= 751) {
    return 'points751Plus';
  }
  if (totalScore >= 501) {
    return 'points501To750';
  }
  if (totalScore >= 251) {
    return 'points251To500';
  }
  if (totalScore >= 101) {
    return 'points101To250';
  }
  return 'points0To100';
};

export const buildForestMonthMarkers = (period: ForestQuarterPeriod): MyForestMonthMarker[] => {
  const { quarterStart } = getForestQuarterBounds(period);
  const gridStart = getSundayStartOfWeek(quarterStart);
  const quarterStartMonthIndex = getQuarterStartMonthIndex(period.quarter);

  return Array.from({ length: 3 }, (_, monthOffset) => {
    const firstDayOfMonth = createLocalDate(period.year, quarterStartMonthIndex + monthOffset, 1);
    const weekStart = getSundayStartOfWeek(firstDayOfMonth);
    const column = Math.floor(diffDays(weekStart, gridStart) / 7);

    return {
      column,
      label: MONTH_LABELS[firstDayOfMonth.getMonth()],
    };
  }).filter((marker) => marker.column >= 0 && marker.column < GRID_COLUMNS);
};

export const buildForestHeatmapSkeleton = (
  period: ForestQuarterPeriod,
  today: Date = new Date(),
): MyForestHeatmapCell[] => {
  const normalizedToday = cloneLocalDate(today);
  const { quarterStart, quarterEnd } = getForestQuarterBounds(period);
  const gridStart = getSundayStartOfWeek(quarterStart);

  return Array.from({ length: GRID_COLUMNS }, (_, column) => {
    const weekStart = addDays(gridStart, column * 7);

    return DISPLAYED_WEEKDAY_OFFSETS.map((weekdayOffset, row) => {
      const date = addDays(weekStart, weekdayOffset);
      const isInQuarter = isSameOrAfter(date, quarterStart) && isSameOrBefore(date, quarterEnd);
      const isFuture = diffDays(date, normalizedToday) > 0;
      const dateIso = toIsoDate(date);

      return {
        key: `${column}-${row}`,
        column,
        row,
        dateIso,
        points: 0,
        level: 0 as const,
        isInQuarter,
        isFuture,
      };
    });
  }).flat();
};

export const getForestQueryableDates = (
  period: ForestQuarterPeriod,
  today: Date = new Date(),
) => buildForestHeatmapSkeleton(period, today)
  .filter((cell) => !cell.isFuture && cell.dateIso)
  .map((cell) => cell.dateIso as string);

export const createEmptyForestPanelData = (
  period: ForestQuarterPeriod,
  today: Date = new Date(),
): MyForestPanelData => ({
  period,
  attendance: 0,
  commitPoints: 0,
  mrPoints: 0,
  commentCount: 0,
  totalScore: 0,
  cells: buildForestHeatmapSkeleton(period, today),
  monthMarkers: buildForestMonthMarkers(period),
  characterVariant: 'points0To100',
});

export const buildForestPanelData = ({
  period,
  dailyStats,
  today = new Date(),
}: {
  period: ForestQuarterPeriod;
  dailyStats: MyForestDailyStat[];
  today?: Date;
}): MyForestPanelData => {
  const statsByDate = new Map(dailyStats.map((stat) => [stat.date, stat]));
  const { quarterStart, quarterEnd } = getForestQuarterBounds(period);
  const cells = buildForestHeatmapSkeleton(period, today).map((cell) => {
    if (!cell.dateIso || cell.isFuture) {
      return cell;
    }

    const stat = statsByDate.get(cell.dateIso);
    const points = stat
      ? stat.attendanceCount + stat.commitCount + stat.mrMergeCount + stat.commentCount
      : 0;

    return {
      ...cell,
      points,
      level: resolveForestHeatmapLevel(points),
    };
  });

  const quarterStats = dailyStats.filter((stat) => {
    const statDate = parseIsoDate(stat.date);
    return isSameOrAfter(statDate, quarterStart) && isSameOrBefore(statDate, quarterEnd);
  });
  const attendance = quarterStats.reduce((sum, stat) => sum + stat.attendanceCount, 0);
  const commitPoints = quarterStats.reduce((sum, stat) => sum + stat.commitCount, 0);
  const mrPoints = quarterStats.reduce((sum, stat) => sum + stat.mrMergeCount, 0);
  const commentCount = quarterStats.reduce((sum, stat) => sum + stat.commentCount, 0);
  const totalScore = attendance + commitPoints + mrPoints + commentCount;

  return {
    period,
    attendance,
    commitPoints,
    mrPoints,
    commentCount,
    totalScore,
    cells,
    monthMarkers: buildForestMonthMarkers(period),
    characterVariant: resolveForestCharacterVariant(totalScore),
  };
};
