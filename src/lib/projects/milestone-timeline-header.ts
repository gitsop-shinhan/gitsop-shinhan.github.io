import {
  getDateDiffInDays,
  getTimelineWindow,
  type MilestoneTimelineScale,
} from './milestone-model';

export interface MilestoneTimelineHeaderGroupData {
  key: string;
  label: string;
  spanDays: number;
}

export interface MilestoneTimelineHeaderCellData {
  key: string;
  label?: string;
  secondaryLabel?: string;
  spanDays: number;
  isToday?: boolean;
  isWeekend?: boolean;
  isSunday?: boolean;
  isSaturday?: boolean;
  isWeekDivider?: boolean;
}

export interface MilestoneTimelineHeaderData {
  startDate: Date;
  endDate: Date;
  periodLabel: string;
  headerGroups: MilestoneTimelineHeaderGroupData[];
  headerCells: MilestoneTimelineHeaderCellData[];
  todayOffsetPercent?: number;
}

const DAY_MS = 24 * 60 * 60 * 1000;
const WEEKDAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'] as const;

const startOfDay = (value: Date | string) => {
  const next = typeof value === 'string' ? new Date(`${value}T00:00:00`) : new Date(value);
  next.setHours(0, 0, 0, 0);
  return next;
};

const addDays = (value: Date, days: number) => {
  const next = new Date(value);
  next.setDate(next.getDate() + days);
  return next;
};

const formatDateKey = (value: Date) => {
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, '0');
  const day = String(value.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const formatMonthLabel = (value: Date) => {
  return `${value.getFullYear()}/${String(value.getMonth() + 1).padStart(2, '0')}`;
};

const formatPeriodLabel = (startDate: Date, endDate: Date) => {
  return `${formatMonthLabel(startDate)} - ${formatMonthLabel(endDate)}`;
};

const getTimelineLabelIntervalDays = (scale: MilestoneTimelineScale) => {
  switch (scale) {
    case 'quarter':
      return 7;
    case 'year':
      return 14;
    case 'month':
    default:
      return 1;
  }
};

export const getTimelineScaleDayWidth = (scale: MilestoneTimelineScale) => {
  switch (scale) {
    case 'quarter':
      return 10;
    case 'year':
      return 4;
    case 'month':
    default:
      return 40;
  }
};

const getDateSpanDays = (startDate: Date, endExclusiveDate: Date) => {
  return Math.max(1, Math.round((endExclusiveDate.getTime() - startDate.getTime()) / DAY_MS));
};

const getFirstLabelDate = (startDate: Date, labelIntervalDays: number) => {
  if (labelIntervalDays <= 1) {
    return startOfDay(startDate);
  }

  let current = startOfDay(startDate);
  while (current.getDay() !== 1) {
    current = addDays(current, 1);
  }
  return current;
};

const getLabelDateOnOrAfter = (
  targetDate: Date,
  firstLabelDate: Date,
  labelIntervalDays: number,
) => {
  const nextTarget = startOfDay(targetDate);
  if (labelIntervalDays <= 1) {
    return nextTarget;
  }

  if (nextTarget <= firstLabelDate) {
    return startOfDay(firstLabelDate);
  }

  const elapsedDays = getDateDiffInDays(firstLabelDate, nextTarget);
  const remainder = elapsedDays % labelIntervalDays;
  if (remainder === 0) {
    return nextTarget;
  }

  return addDays(nextTarget, labelIntervalDays - remainder);
};

const isLabelDate = (
  value: Date,
  firstLabelDate: Date,
  labelIntervalDays: number,
) => {
  if (labelIntervalDays <= 1) {
    return true;
  }

  if (value < firstLabelDate || value.getDay() !== 1) {
    return false;
  }

  return getDateDiffInDays(firstLabelDate, value) % labelIntervalDays === 0;
};

const buildMonthHeaderGroups = (startDate: Date, endDate: Date) => {
  const groups: MilestoneTimelineHeaderGroupData[] = [];

  for (let current = startOfDay(startDate); current <= endDate;) {
    const monthKey = `${current.getFullYear()}-${String(current.getMonth() + 1).padStart(2, '0')}`;
    const nextMonthStart = new Date(current.getFullYear(), current.getMonth() + 1, 1);
    const monthEndExclusive = nextMonthStart <= endDate ? nextMonthStart : addDays(endDate, 1);

    groups.push({
      key: monthKey,
      label: `${monthKey.slice(0, 4)}/${monthKey.slice(5, 7)}`,
      spanDays: getDateSpanDays(current, monthEndExclusive),
    });

    current = monthEndExclusive;
  }

  return groups;
};

const buildQuarterHeaderGroups = (
  startDate: Date,
  endDate: Date,
  firstLabelDate: Date,
  labelIntervalDays: number,
) => {
  const monthAnchors: Array<{ monthStart: Date; anchorDate: Date }> = [];
  const startMonth = new Date(startDate.getFullYear(), startDate.getMonth(), 1);
  const endMonth = new Date(endDate.getFullYear(), endDate.getMonth(), 1);
  const endExclusiveDate = addDays(endDate, 1);

  for (let currentMonth = new Date(startMonth); currentMonth <= endMonth;) {
    const monthStart = new Date(currentMonth);
    const anchorDate = getLabelDateOnOrAfter(monthStart, firstLabelDate, labelIntervalDays);
    if (anchorDate < endExclusiveDate) {
      monthAnchors.push({ monthStart, anchorDate });
    }
    currentMonth.setMonth(currentMonth.getMonth() + 1, 1);
  }

  if (monthAnchors.length === 0) {
    return buildMonthHeaderGroups(startDate, endDate);
  }

  const firstAnchorIndex = monthAnchors.findIndex((anchor) => anchor.anchorDate >= startDate);
  const activeAnchorIndex = firstAnchorIndex === -1 ? monthAnchors.length - 1 : firstAnchorIndex;
  const groups: MilestoneTimelineHeaderGroupData[] = [];

  for (let index = activeAnchorIndex; index < monthAnchors.length; index += 1) {
    const anchor = monthAnchors[index] as { monthStart: Date; anchorDate: Date };
    const groupStartDate = index === activeAnchorIndex ? startDate : anchor.anchorDate;
    const groupEndExclusiveDate = (monthAnchors[index + 1]?.anchorDate ?? endExclusiveDate);

    if (groupEndExclusiveDate <= groupStartDate) {
      continue;
    }

    groups.push({
      key: `quarter-group-${formatDateKey(groupStartDate)}`,
      label: formatMonthLabel(anchor.monthStart),
      spanDays: getDateSpanDays(groupStartDate, groupEndExclusiveDate),
    });
  }

  return groups.length > 0 ? groups : buildMonthHeaderGroups(startDate, endDate);
};

const buildMonthHeaderCells = (startDate: Date, endDate: Date, now: Date) => {
  const cells: MilestoneTimelineHeaderCellData[] = [];
  const endDateKey = formatDateKey(endDate);

  for (let current = startOfDay(startDate); current <= endDate; current = addDays(current, 1)) {
    const dayOfWeek = current.getDay();
    const isSunday = dayOfWeek === 0;
    const isSaturday = dayOfWeek === 6;

    cells.push({
      key: `month-${formatDateKey(current)}`,
      label: String(current.getDate()),
      secondaryLabel: WEEKDAY_LABELS[dayOfWeek],
      spanDays: 1,
      isToday: formatDateKey(current) === formatDateKey(now),
      isWeekend: isSunday || isSaturday,
      isSunday,
      isSaturday,
      isWeekDivider: isSaturday || formatDateKey(current) === endDateKey,
    });
  }

  return cells;
};

const buildQuarterHeaderCells = (
  startDate: Date,
  endDate: Date,
  now: Date,
) => {
  const cells: MilestoneTimelineHeaderCellData[] = [];
  const endExclusiveDate = addDays(endDate, 1);
  const boundaryEntries = new Map<string, Date>();
  const pushBoundary = (value: Date) => {
    boundaryEntries.set(formatDateKey(value), startOfDay(value));
  };

  pushBoundary(startDate);
  pushBoundary(endExclusiveDate);

  for (let current = addDays(startDate, 1); current < endExclusiveDate; current = addDays(current, 1)) {
    if (current.getDay() === 1) {
      pushBoundary(current);
    }
  }

  const orderedBoundaries = Array.from(boundaryEntries.values()).sort((left, right) => {
    return left.getTime() - right.getTime();
  });

  for (let index = 0; index < orderedBoundaries.length - 1; index += 1) {
    const boundaryStart = orderedBoundaries[index] as Date;
    const boundaryEndExclusive = orderedBoundaries[index + 1] as Date;
    const dayOfWeek = boundaryStart.getDay();
    const isSunday = dayOfWeek === 0;
    const isSaturday = dayOfWeek === 6;
    const isMonday = dayOfWeek === 1;

    cells.push({
      key: `quarter-${formatDateKey(boundaryStart)}`,
      label: isMonday ? String(boundaryStart.getDate()) : undefined,
      spanDays: getDateSpanDays(boundaryStart, boundaryEndExclusive),
      isToday: isMonday && formatDateKey(boundaryStart) === formatDateKey(now),
      isWeekend: isSunday || isSaturday,
      isSunday,
      isSaturday,
    });
  }

  return cells;
};

const buildIntervalHeaderCells = (
  scale: 'year',
  startDate: Date,
  endDate: Date,
  now: Date,
) => {
  const labelIntervalDays = getTimelineLabelIntervalDays(scale);
  const firstLabelDate = getFirstLabelDate(startDate, labelIntervalDays);
  const endExclusiveDate = addDays(endDate, 1);
  const boundaryEntries = new Map<string, Date>();
  const pushBoundary = (value: Date) => {
    boundaryEntries.set(formatDateKey(value), startOfDay(value));
  };

  pushBoundary(startDate);
  pushBoundary(endExclusiveDate);

  for (let current = addDays(startDate, 1); current < endExclusiveDate; current = addDays(current, 1)) {
    if (isLabelDate(current, firstLabelDate, labelIntervalDays)) {
      pushBoundary(current);
    }
  }

  const orderedBoundaries = Array.from(boundaryEntries.values()).sort((left, right) => {
    return left.getTime() - right.getTime();
  });

  return orderedBoundaries.slice(0, -1).map<MilestoneTimelineHeaderCellData>((boundaryStart, index) => {
    const boundaryEndExclusive = orderedBoundaries[index + 1] as Date;
    const label = isLabelDate(boundaryStart, firstLabelDate, labelIntervalDays)
      ? String(boundaryStart.getDate())
      : undefined;

    return {
      key: `${scale}-${formatDateKey(boundaryStart)}`,
      label,
      spanDays: getDateSpanDays(boundaryStart, boundaryEndExclusive),
      isToday: Boolean(label) && formatDateKey(boundaryStart) === formatDateKey(now),
      isWeekend: boundaryStart.getDay() === 0 || boundaryStart.getDay() === 6,
    };
  });
};

export const buildMilestoneTimelineHeaderFromRange = (
  scale: MilestoneTimelineScale,
  startDateInput: Date,
  endDateInput: Date,
  now: Date = new Date(),
): MilestoneTimelineHeaderData => {
  const normalizedStartDate = startOfDay(startDateInput);
  const normalizedEndDate = startOfDay(endDateInput);
  const startDate = normalizedStartDate <= normalizedEndDate ? normalizedStartDate : normalizedEndDate;
  const endDate = normalizedStartDate <= normalizedEndDate ? normalizedEndDate : normalizedStartDate;
  const currentDate = startOfDay(now);
  const intervalLabelDays = getTimelineLabelIntervalDays(scale);
  const firstLabelDate = getFirstLabelDate(startDate, intervalLabelDays);
  const headerGroups = scale === 'quarter'
    ? buildQuarterHeaderGroups(startDate, endDate, firstLabelDate, intervalLabelDays)
    : buildMonthHeaderGroups(startDate, endDate);
  const headerCells = scale === 'month'
    ? buildMonthHeaderCells(startDate, endDate, currentDate)
    : scale === 'quarter'
      ? buildQuarterHeaderCells(startDate, endDate, currentDate)
      : buildIntervalHeaderCells('year', startDate, endDate, currentDate);
  const totalDays = getDateDiffInDays(startDate, endDate) + 1;
  const todayOffsetDays = getDateDiffInDays(startDate, currentDate);
  const todayOffsetPercent = todayOffsetDays >= 0 && todayOffsetDays <= totalDays
    ? ((todayOffsetDays + 0.5) / totalDays) * 100
    : undefined;

  return {
    startDate,
    endDate,
    periodLabel: formatPeriodLabel(startDate, endDate),
    headerGroups,
    headerCells,
    todayOffsetPercent,
  };
};

export const buildMilestoneTimelineHeader = (
  scale: MilestoneTimelineScale,
  referenceDate: Date,
  now: Date = new Date(),
): MilestoneTimelineHeaderData => {
  const { startDate, endDate } = getTimelineWindow(scale, referenceDate);
  return buildMilestoneTimelineHeaderFromRange(scale, startDate, endDate, now);
};
