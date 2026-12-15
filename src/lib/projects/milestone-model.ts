import type { ProjectTaskTypeCode } from './task-type';

export type MilestoneViewMode = 'timeline' | 'list';
export type MilestoneTimelineScale = 'month' | 'quarter' | 'year';
export type MilestoneStatus = 'not_started' | 'in_progress' | 'completed';
export type MilestonePriority = 'low' | 'medium' | 'high';
export type MilestoneTicketProgressStatus = 'not_started' | 'in_progress' | 'completed';

export interface MilestoneProject {
  id: string;
  code: string;
  name: string;
}

export interface MilestoneTicket {
  id: string;
  projectId: string;
  code: string;
  title: string;
  description?: string;
  type: ProjectTaskTypeCode;
  priority: MilestonePriority;
  progressStatus: MilestoneTicketProgressStatus;
  statusColumnId?: number;
  statusColumnName?: string;
  assigneeNames: string[];
  assigneeAvatarSrc?: string;
  startDate: string;
  endDate: string;
}

export interface MilestoneRecord {
  id: string;
  code: string;
  projectId: string;
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  ticketIds: string[];
  authorName: string;
  authorRole: string;
  createdAt: string;
  updatedAt: string;
}

export interface MilestoneSummary {
  milestone: MilestoneRecord;
  project: MilestoneProject;
  tickets: MilestoneTicket[];
  progressPercent: number;
  ticketCount: number;
  completedTicketCount: number;
  status: MilestoneStatus;
  assigneeLabel: string;
  assigneeCount: number;
}

const DAY_MS = 24 * 60 * 60 * 1000;
const DATE_ONLY_PATTERN = /^(\d{4})[-.](\d{2})[-.](\d{2})$/;

const addDays = (baseDate: string, dayOffset: number) => {
  const base = new Date(`${baseDate}T00:00:00`);
  base.setDate(base.getDate() + dayOffset);
  return base.toISOString().slice(0, 10);
};

const parseDate = (value: string) => {
  return new Date(`${value}T00:00:00`);
};

const toSortTimestamp = (
  value: string | undefined,
  boundary: 'start' | 'end',
): number | undefined => {
  if (!value || value === '-') {
    return undefined;
  }

  const trimmed = value.trim();
  if (!trimmed || trimmed === '-') {
    return undefined;
  }

  const dateOnlyMatch = trimmed.match(DATE_ONLY_PATTERN);
  if (dateOnlyMatch) {
    const [, yearText, monthText, dayText] = dateOnlyMatch;
    const year = Number(yearText);
    const month = Number(monthText);
    const day = Number(dayText);
    const date = boundary === 'start'
      ? new Date(year, month - 1, day, 0, 0, 0, 0)
      : new Date(year, month - 1, day, 23, 59, 59, 999);
    const timestamp = date.getTime();

    if (!Number.isNaN(timestamp)) {
      return timestamp;
    }
  }

  const parsed = new Date(trimmed);
  const timestamp = parsed.getTime();
  if (Number.isNaN(timestamp)) {
    return undefined;
  }

  return timestamp;
};

const compareDateValues = (
  left: string | undefined,
  right: string | undefined,
  boundary: 'start' | 'end',
): number | undefined => {
  const leftTimestamp = toSortTimestamp(left, boundary);
  const rightTimestamp = toSortTimestamp(right, boundary);

  if (typeof leftTimestamp !== 'number' || typeof rightTimestamp !== 'number') {
    return undefined;
  }

  return leftTimestamp - rightTimestamp;
};

const compareMilestoneIds = (left: string, right: string) => {
  const leftNumeric = Number(left);
  const rightNumeric = Number(right);

  if (Number.isFinite(leftNumeric) && Number.isFinite(rightNumeric)) {
    return leftNumeric - rightNumeric;
  }

  return left.localeCompare(right, 'ko', {
    numeric: true,
    sensitivity: 'base',
  });
};

const startOfDay = (value?: string | Date) => {
  const next = value instanceof Date ? new Date(value) : new Date(value ?? Date.now());
  next.setHours(0, 0, 0, 0);
  return next;
};

export const formatMilestoneDate = (value: string) => value;

export const formatMilestoneProgress = (progressPercent: number) => `${progressPercent}%`;

export const isMilestoneTicketCompleted = (ticket: MilestoneTicket) => ticket.progressStatus === 'completed';

export const getMilestoneProgressPercent = (tickets: MilestoneTicket[]) => {
  if (tickets.length === 0) {
    return 0;
  }

  const completedCount = tickets.filter(isMilestoneTicketCompleted).length;
  return Math.floor((completedCount / tickets.length) * 100);
};

export const getMilestoneStatus = (
  milestone: MilestoneRecord,
  _tickets: MilestoneTicket[],
  now: Date = new Date(),
): MilestoneStatus => {
  const currentDate = startOfDay(now);
  const startDate = startOfDay(parseDate(milestone.startDate));
  const endDate = startOfDay(parseDate(milestone.endDate));

  if (currentDate < startDate) {
    return 'not_started';
  }

  if (currentDate > endDate) {
    return 'completed';
  }

  return 'in_progress';
};

export const getMilestoneAssigneeNames = (tickets: MilestoneTicket[]) => {
  return Array.from(
    new Set(
      tickets.flatMap((ticket) => ticket.assigneeNames).map((name) => name.trim()).filter(Boolean),
    ),
  );
};

export const getMilestoneAssigneeLabel = (tickets: MilestoneTicket[]) => {
  const names = getMilestoneAssigneeNames(tickets);

  if (names.length === 0) {
    return '-';
  }

  if (names.length === 1) {
    return names[0] as string;
  }

  return `${names[0]} 외 ${String(names.length - 1)}명`;
};

export const getMilestoneSearchTokens = (summary: MilestoneSummary) => {
  return [
    summary.milestone.name,
    summary.milestone.code,
    summary.project.name,
    summary.assigneeLabel,
    ...summary.tickets.map((ticket) => `${ticket.code} ${ticket.title}`),
  ].join(' ').toLowerCase();
};

export const matchesMilestoneKeyword = (summary: MilestoneSummary, keyword: string) => {
  const normalizedKeyword = keyword.trim().toLowerCase();
  if (!normalizedKeyword) {
    return true;
  }

  return getMilestoneSearchTokens(summary).includes(normalizedKeyword);
};

export const compareMilestones = (
  left: MilestoneSummary,
  right: MilestoneSummary,
) => {
  const statusWeight: Record<MilestoneStatus, number> = {
    in_progress: 0,
    not_started: 1,
    completed: 2,
  };

  const statusDiff = statusWeight[left.status] - statusWeight[right.status];
  if (statusDiff !== 0) {
    return statusDiff;
  }

  const endDateDiff = compareDateValues(left.milestone.endDate, right.milestone.endDate, 'end');
  if (typeof endDateDiff !== 'number') {
    return compareMilestoneIds(left.milestone.id, right.milestone.id);
  }
  if (endDateDiff !== 0) {
    return endDateDiff;
  }

  const startDateDiff = compareDateValues(left.milestone.startDate, right.milestone.startDate, 'start');
  if (typeof startDateDiff !== 'number') {
    return compareMilestoneIds(left.milestone.id, right.milestone.id);
  }
  if (startDateDiff !== 0) {
    return startDateDiff;
  }

  const createdAtDiff = compareDateValues(left.milestone.createdAt, right.milestone.createdAt, 'start');
  if (typeof createdAtDiff !== 'number') {
    return compareMilestoneIds(left.milestone.id, right.milestone.id);
  }
  if (createdAtDiff !== 0) {
    return createdAtDiff;
  }

  return compareMilestoneIds(left.milestone.id, right.milestone.id);
};

export const isDateWithinRange = (value: Date, startDate: Date, endDate: Date) => {
  return value >= startDate && value <= endDate;
};

export const getDateDiffInDays = (left: string | Date, right: string | Date) => {
  const leftTime = startOfDay(left).getTime();
  const rightTime = startOfDay(right).getTime();
  return Math.round((rightTime - leftTime) / DAY_MS);
};

export const getTimelineWindow = (scale: MilestoneTimelineScale, referenceDate: Date) => {
  const baseDate = startOfDay(referenceDate);

  if (scale === 'month') {
    const startDate = new Date(baseDate.getFullYear(), baseDate.getMonth(), 1);
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 39);
    return { startDate, endDate };
  }

  if (scale === 'quarter') {
    const startDate = new Date(baseDate);
    startDate.setDate(startDate.getDate() - 35);
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 83);
    return { startDate, endDate };
  }

  const startDate = new Date(baseDate);
  startDate.setMonth(startDate.getMonth() - 4, 1);
  const endDate = new Date(startDate);
  endDate.setMonth(endDate.getMonth() + 11, 0);
  return { startDate, endDate };
};

export const shiftTimelineWindow = (
  referenceDate: Date,
  scale: MilestoneTimelineScale,
  direction: 'prev' | 'next',
) => {
  const nextDate = new Date(referenceDate);
  const multiplier = direction === 'next' ? 1 : -1;

  if (scale === 'month') {
    nextDate.setMonth(nextDate.getMonth() + multiplier, 1);
    return nextDate;
  }

  if (scale === 'quarter') {
    nextDate.setMonth(nextDate.getMonth() + (3 * multiplier), 1);
    return nextDate;
  }

  nextDate.setMonth(nextDate.getMonth() + (12 * multiplier), 1);
  return nextDate;
};

export const toTimelineBarMetrics = (
  startDate: string,
  endDate: string,
  visibleStartDate: Date,
  visibleEndDate: Date,
  stepDays = 1,
) => {
  const itemStart = startOfDay(startDate);
  const itemEnd = startOfDay(endDate);

  if (itemEnd < visibleStartDate || itemStart > visibleEndDate) {
    return undefined;
  }

  const clampedStart = itemStart < visibleStartDate ? visibleStartDate : itemStart;
  const clampedEnd = itemEnd > visibleEndDate ? visibleEndDate : itemEnd;
  const totalDays = getDateDiffInDays(visibleStartDate, visibleEndDate) + 1;
  const leftDays = getDateDiffInDays(visibleStartDate, clampedStart);
  const spanDays = getDateDiffInDays(clampedStart, clampedEnd) + 1;

  if (stepDays > 1) {
    const totalUnits = Math.ceil(totalDays / stepDays);
    const startUnit = Math.floor(leftDays / stepDays);
    const endUnit = Math.floor((leftDays + spanDays - 1) / stepDays);
    const spanUnits = Math.max(endUnit - startUnit + 1, 1);

    return {
      leftPercent: (startUnit / totalUnits) * 100,
      widthPercent: Math.max((spanUnits / totalUnits) * 100, 2),
    };
  }

  return {
    leftPercent: (leftDays / totalDays) * 100,
    widthPercent: Math.max((spanDays / totalDays) * 100, 2),
  };
};

export const buildMilestoneCsv = (summaries: MilestoneSummary[]) => {
  const header = ['마일스톤명', '마일스톤ID', '시작일', '종료일', '상태', '티켓 수', '진행도'];
  const rows = summaries.map((summary) => [
    summary.milestone.name,
    summary.milestone.code,
    summary.milestone.startDate,
    summary.milestone.endDate,
    summary.status,
    String(summary.ticketCount),
    String(summary.progressPercent),
  ]);

  return [header, ...rows]
    .map((cells) => cells.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(','))
    .join('\n');
};

export const buildDefaultMilestoneDates = () => {
  const startDate = addDays(new Date().toISOString().slice(0, 10), 0);
  const endDate = addDays(startDate, 14);

  return { startDate, endDate };
};
