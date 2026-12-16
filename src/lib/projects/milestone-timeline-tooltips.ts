import { clientFeedback } from '@/i18n/client-feedback';

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

const normalizeLocale = (locale: string) => {
  if (locale.toLowerCase().startsWith('ko')) {
    return 'ko-KR';
  }

  if (locale.toLowerCase().startsWith('en')) {
    return 'en-US';
  }

  return locale;
};

const toUtcCalendarDate = (value: string | Date) => {
  if (typeof value === 'string') {
    const match = DATE_PATTERN.exec(value);
    if (!match) {
      throw new Error(`${clientFeedback('date')}: ${value}`);
    }

    const [, year, month, day] = match;
    return new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  }

  return new Date(Date.UTC(
    value.getFullYear(),
    value.getMonth(),
    value.getDate(),
  ));
};

const formatCalendarDate = (value: Date) => {
  const year = value.getUTCFullYear();
  const month = String(value.getUTCMonth() + 1).padStart(2, '0');
  const day = String(value.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const formatWeekday = (value: Date, locale: string) => {
  return new Intl.DateTimeFormat(normalizeLocale(locale), {
    weekday: 'short',
    timeZone: 'UTC',
  }).format(value);
};

export const formatMilestoneTimelineDateLabel = (
  value: string | Date,
  locale: string,
) => {
  const calendarDate = toUtcCalendarDate(value);
  return `${formatCalendarDate(calendarDate)}(${formatWeekday(calendarDate, locale)})`;
};

export const formatMilestoneTimelineRangeLabel = (
  startDate: string,
  endDate: string,
) => {
  if (!DATE_PATTERN.test(startDate) || !DATE_PATTERN.test(endDate)) {
    return undefined;
  }

  return `${startDate} ~ ${endDate}`;
};

export const formatMilestoneTimelineTodayLabel = (
  value: Date,
  locale: string,
  todayLabel: string,
) => {
  return `${todayLabel}: ${formatMilestoneTimelineDateLabel(value, locale)}`;
};
