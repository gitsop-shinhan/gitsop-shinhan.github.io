import { clientFeedback } from '@/i18n/client-feedback';

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

const parseDate = (value: string) => {
  const match = DATE_PATTERN.exec(value);
  if (!match) {
    throw new Error(`${clientFeedback('date')}: ${value}`);
  }

  const [, year, month, day] = match;
  return new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
};

const formatDate = (value: Date) => {
  const year = value.getUTCFullYear();
  const month = String(value.getUTCMonth() + 1).padStart(2, '0');
  const day = String(value.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const addDays = (value: string, dayOffset: number) => {
  const next = parseDate(value);
  next.setUTCDate(next.getUTCDate() + dayOffset);
  return formatDate(next);
};

export const getMilestoneTimelineDayOffset = (deltaX: number, dayWidth: number) => {
  if (!Number.isFinite(deltaX) || !Number.isFinite(dayWidth) || dayWidth <= 0) {
    return 0;
  }

  const roundedDays = Math.round(Math.abs(deltaX) / dayWidth);
  if (roundedDays === 0) {
    return 0;
  }

  return deltaX < 0 ? -roundedDays : roundedDays;
};

export const shiftMilestoneTimelineDateRange = (
  startDate: string,
  endDate: string,
  dayOffset: number,
) => {
  if (dayOffset === 0) {
    return { startDate, endDate };
  }

  return {
    startDate: addDays(startDate, dayOffset),
    endDate: addDays(endDate, dayOffset),
  };
};

export const resizeMilestoneTimelineEndDate = (
  startDate: string,
  endDate: string,
  dayOffset: number,
) => {
  if (dayOffset === 0) {
    return { startDate, endDate };
  }

  const nextEndDate = addDays(endDate, dayOffset);
  const startTime = parseDate(startDate).getTime();
  const nextEndTime = parseDate(nextEndDate).getTime();

  return {
    startDate,
    endDate: nextEndTime < startTime ? startDate : nextEndDate,
  };
};

export const resizeMilestoneTimelineStartDate = (
  startDate: string,
  endDate: string,
  dayOffset: number,
) => {
  if (dayOffset === 0) {
    return { startDate, endDate };
  }

  const nextStartDate = addDays(startDate, dayOffset);
  const endTime = parseDate(endDate).getTime();
  const nextStartTime = parseDate(nextStartDate).getTime();

  return {
    startDate: nextStartTime > endTime ? endDate : nextStartDate,
    endDate,
  };
};
