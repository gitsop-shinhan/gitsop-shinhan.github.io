export type IsoDateRange = {
  from: string;
  to: string;
};

const GAME_CANVAS_REQUEST_WEEKS_PER_CHUNK = 9;
const padTwoDigits = (value: number) => value.toString().padStart(2, '0');

const toIsoDate = (value: Date) => (
  `${value.getFullYear()}-${padTwoDigits(value.getMonth() + 1)}-${padTwoDigits(value.getDate())}`
);

const createLocalDate = (year: number, month: number, day: number) => new Date(year, month - 1, day);

const getWeekMonday = (date: Date) => {
  const monday = new Date(date);
  const dayOffset = (date.getDay() + 6) % 7;
  monday.setDate(date.getDate() - dayOffset);
  monday.setHours(0, 0, 0, 0);
  return monday;
};

const getWeekSunday = (date: Date) => {
  const sunday = new Date(date);
  const dayOffset = (7 - date.getDay()) % 7;
  sunday.setDate(date.getDate() + dayOffset);
  sunday.setHours(0, 0, 0, 0);
  return sunday;
};

const createLocalDateFromIso = (isoDate: string) => {
  const [yearText, monthText, dayText] = isoDate.split('-');
  return new Date(Number(yearText), Number(monthText) - 1, Number(dayText));
};

export function resolveGamificationDailyStatsDateRange(targetYear: number): IsoDateRange {
  return {
    from: toIsoDate(getWeekMonday(createLocalDate(targetYear, 1, 1))),
    to: toIsoDate(getWeekSunday(createLocalDate(targetYear, 12, 31))),
  };
}

export function splitGamificationDailyStatsDateRange(range: IsoDateRange): IsoDateRange[] {
  const chunks: IsoDateRange[] = [];
  const totalChunkDays = GAME_CANVAS_REQUEST_WEEKS_PER_CHUNK * 7;
  const finalDate = createLocalDateFromIso(range.to);
  let currentStart = createLocalDateFromIso(range.from);

  while (currentStart <= finalDate) {
    const currentEnd = new Date(currentStart);
    currentEnd.setDate(currentEnd.getDate() + totalChunkDays - 1);

    if (currentEnd > finalDate) {
      currentEnd.setTime(finalDate.getTime());
    }

    chunks.push({
      from: toIsoDate(currentStart),
      to: toIsoDate(currentEnd),
    });

    currentStart = new Date(currentEnd);
    currentStart.setDate(currentStart.getDate() + 1);
  }

  return chunks;
}
