export type ProjectLifecycleStatus = 'scheduled' | 'in_progress' | 'completed';

const DATE_ONLY_PATTERN = /^(\d{4})[-.](\d{2})[-.](\d{2})$/;

const toDateBoundaryTimestamp = (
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

export const resolveProjectLifecycleStatusFromDates = (input: {
  startDate?: string;
  endDate?: string;
  nowTimestamp: number;
}): ProjectLifecycleStatus => {
  const startTimestamp = toDateBoundaryTimestamp(input.startDate, 'start');
  if (typeof startTimestamp === 'number' && input.nowTimestamp < startTimestamp) {
    return 'scheduled';
  }

  const endTimestamp = toDateBoundaryTimestamp(input.endDate, 'end');
  if (typeof endTimestamp === 'number' && input.nowTimestamp > endTimestamp) {
    return 'completed';
  }

  return 'in_progress';
};
