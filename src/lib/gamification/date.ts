export type QuarterDayInfo = {
  year: number;
  quarter: 1 | 2 | 3 | 4;
  dayOfQuarter: number;
};

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

const createLocalDate = (year: number, monthIndex: number, day: number) => (
  new Date(year, monthIndex, day, 12, 0, 0, 0)
);

const normalizeLocalDate = (value: Date) => (
  createLocalDate(value.getFullYear(), value.getMonth(), value.getDate())
);

export function getQuarterDayInfo(value: Date): QuarterDayInfo {
  if (Number.isNaN(value.getTime())) {
    throw new Error('Invalid date');
  }

  const normalizedValue = normalizeLocalDate(value);
  const year = normalizedValue.getFullYear();
  const quarter = (Math.floor(normalizedValue.getMonth() / 3) + 1) as QuarterDayInfo['quarter'];
  const quarterStartMonthIndex = (quarter - 1) * 3;
  const quarterStart = createLocalDate(year, quarterStartMonthIndex, 1);
  const dayOfQuarter = Math.floor((normalizedValue.getTime() - quarterStart.getTime()) / ONE_DAY_MS) + 1;

  return {
    year,
    quarter,
    dayOfQuarter,
  };
}
