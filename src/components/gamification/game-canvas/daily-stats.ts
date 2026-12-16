import { currentUser } from '@/demo/team';
import type {
  GameCanvasDailyStat,
  GameCanvasDailyStatsByDate,
} from './types';

const MOCK_STATS_BASE_UPDATED_AT_TIME = 'T23:33:15.131106+09:00';
const MOCK_TOTAL_POINT_TEMPLATES = [
  { attendanceCount: 0, commentCount: 0, commitCount: 0, mrMergeCount: 0 },
  { attendanceCount: 1, commentCount: 0, commitCount: 0, mrMergeCount: 0 },
  { attendanceCount: 0, commentCount: 2, commitCount: 0, mrMergeCount: 0 },
  { attendanceCount: 1, commentCount: 2, commitCount: 0, mrMergeCount: 0 },
  { attendanceCount: 0, commentCount: 0, commitCount: 2, mrMergeCount: 0 },
  { attendanceCount: 1, commentCount: 1, commitCount: 2, mrMergeCount: 0 },
  { attendanceCount: 0, commentCount: 3, commitCount: 2, mrMergeCount: 0 },
  { attendanceCount: 1, commentCount: 2, commitCount: 2, mrMergeCount: 1 },
  { attendanceCount: 0, commentCount: 3, commitCount: 3, mrMergeCount: 1 },
  { attendanceCount: 1, commentCount: 3, commitCount: 3, mrMergeCount: 1 },
  { attendanceCount: 1, commentCount: 3, commitCount: 3, mrMergeCount: 2 },
  { attendanceCount: 1, commentCount: 3, commitCount: 4, mrMergeCount: 2 },
] as const;
const DAYS_IN_MONTH_2026 = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31] as const;
type GameCanvasQuarter = 1 | 2 | 3 | 4;

const padTwoDigits = (value: number) => value.toString().padStart(2, '0');
const fallbackZero = (value: number | null | undefined) => value ?? 0;
const getQuarterFromMonth = (month: number): GameCanvasQuarter => (
  Math.floor((month - 1) / 3) + 1
) as GameCanvasQuarter;
export function createGameCanvasDailyStatsByDate(
  dailyStats: GameCanvasDailyStat[],
): GameCanvasDailyStatsByDate {
  return dailyStats.reduce<GameCanvasDailyStatsByDate>((mapping, stat) => {
    const month = Number(stat.periodStart.split('-')[1] ?? 0);

    mapping[stat.periodStart] = {
      date: stat.periodStart,
      quarter: getQuarterFromMonth(month),
      totalPoint: resolveGameCanvasDailyStatTotalPoint(stat),
      stat,
    };

    return mapping;
  }, {});
}

export function resolveGameCanvasDailyStatTotalPoint(stat: GameCanvasDailyStat): number {
  return Math.min(fallbackZero(stat.attendanceCount), 1)
    + Math.min(fallbackZero(stat.commentCount), 3)
    + Math.min(fallbackZero(stat.commitCount) * 2, 6)
    + Math.min(fallbackZero(stat.mrMergeCount) * 2, 4)
    + Math.min(fallbackZero(stat.issueCount) * 2, 4);
}

export function createMockGameCanvasDailyStats(): GameCanvasDailyStat[] {
  return DAYS_IN_MONTH_2026.flatMap((daysInMonth, monthIndex) => (
    Array.from({ length: daysInMonth }, (_, dayIndex) => {
      const month = monthIndex + 1;
      const day = dayIndex + 1;
      const periodStart = `2026-${padTwoDigits(month)}-${padTwoDigits(day)}`;
      const baseValue = DAYS_IN_MONTH_2026
        .slice(0, monthIndex)
        .reduce((sum, monthDays) => sum + monthDays, 0) + day;
      const totalPointTemplate = MOCK_TOTAL_POINT_TEMPLATES[(baseValue - 1) % MOCK_TOTAL_POINT_TEMPLATES.length];

      return {
        periodStart,
        gitsopId: currentUser.userId,
        username: currentUser.name,
        commitCount: totalPointTemplate.commitCount,
        apiCallCount: (baseValue * 2) % 41,
        attendanceCount: totalPointTemplate.attendanceCount,
        mrMergeCount: totalPointTemplate.mrMergeCount,
        issueCount: baseValue % 7,
        commentCount: totalPointTemplate.commentCount,
        updatedAt: `${periodStart}${MOCK_STATS_BASE_UPDATED_AT_TIME}`,
      };
    })
  ));
}
