import { clientFeedback } from '@/i18n/client-feedback';
import { getApiClient } from '@/demo/client';
import {
  buildForestHeatmapSkeleton,
  buildForestPanelData,
  createEmptyForestPanelData,
  type ForestQuarterPeriod,
  type MyForestDailyStat,
  type MyForestPanelData,
} from '@/lib/dashboard/my-forest';
import type { GameCanvasDailyStat } from '@/components/gamification/game-canvas/types';
import {
  resolveGamificationDailyStatsDateRange,
  splitGamificationDailyStatsDateRange,
} from './gaming-api-range';
import { listDailyStats } from '../../lib/gaming-sdk/src/endpoints/game';

type LoadMyForestPanelDataInput = {
  period: ForestQuarterPeriod;
  userId: string;
  today?: Date;
};

type LoadGamificationDailyStatsInput = {
  targetYear: number;
  userId: string;
};

type DailyStatsItem = {
  periodStart?: string;
  gitsopId?: string;
  username?: string;
  attendanceCount?: number;
  commitCount?: number;
  apiCallCount?: number;
  mrMergeCount?: number;
  issueCount?: number;
  commentCount?: number;
  updatedAt?: string;
};

const listDailyStatsCompat = listDailyStats as unknown as (
  client: ReturnType<typeof getApiClient>,
  params: Parameters<typeof listDailyStats>[1],
) => ReturnType<typeof listDailyStats>;

const toRequestError = (error: unknown, fallbackMessage: string) => {
  if (error instanceof Error && error.message) {
    return new Error(error.message);
  }

  if (typeof error === 'object' && error !== null) {
    const message = Reflect.get(error, 'message');
    if (typeof message === 'string' && message.trim()) {
      return new Error(message);
    }

    const data = Reflect.get(error, 'data');
    if (typeof data === 'object' && data !== null) {
      const nestedMessage = Reflect.get(data, 'message');
      if (typeof nestedMessage === 'string' && nestedMessage.trim()) {
        return new Error(nestedMessage);
      }

      const nestedError = Reflect.get(data, 'error');
      if (typeof nestedError === 'object' && nestedError !== null) {
        const detailMessage = Reflect.get(nestedError, 'message');
        if (typeof detailMessage === 'string' && detailMessage.trim()) {
          return new Error(detailMessage);
        }
      }
    }
  }

  return new Error(fallbackMessage);
};

const toDailyStat = (item: DailyStatsItem): MyForestDailyStat | null => {
  if (typeof item.periodStart !== 'string' || !item.periodStart) {
    return null;
  }

  return {
    date: item.periodStart,
    attendanceCount: Number(item.attendanceCount ?? 0),
    commitCount: Number(item.commitCount ?? 0),
    mrMergeCount: Number(item.mrMergeCount ?? 0),
    commentCount: Number(item.commentCount ?? 0),
  };
};

const toGameCanvasDailyStat = (item: DailyStatsItem): GameCanvasDailyStat | null => {
  if (typeof item.periodStart !== 'string' || !item.periodStart) {
    return null;
  }

  return {
    periodStart: item.periodStart,
    gitsopId: String(item.gitsopId ?? ''),
    username: String(item.username ?? ''),
    commitCount: Number(item.commitCount ?? 0),
    apiCallCount: Number(item.apiCallCount ?? 0),
    attendanceCount: Number(item.attendanceCount ?? 0),
    mrMergeCount: Number(item.mrMergeCount ?? 0),
    issueCount: Number(item.issueCount ?? 0),
    commentCount: Number(item.commentCount ?? 0),
    updatedAt: typeof item.updatedAt === 'string' && item.updatedAt
      ? item.updatedAt
      : `${item.periodStart}T00:00:00+09:00`,
  };
};

const fetchQuarterDailyStats = async ({
  from,
  to,
  userId,
}: {
  from: string;
  to: string;
  userId: string;
}) => {
  const client = getApiClient();

  try {
    const response = await listDailyStatsCompat(client, {
      pathParams: {},
      query: {
        from,
        to,
        gitsopId: userId,
      },
    });

    if (!('data' in response) || !response.data?.items) {
      return [];
    }

    return response.data.items.flatMap((item) => {
      const stat = toDailyStat(item);
      return stat ? [stat] : [];
    });
  } catch (error) {
    throw toRequestError(error, `${clientFeedback('forest')} (${from} ~ ${to})`);
  }
};

async function fetchGameCanvasDailyStatsChunk({
  from,
  to,
  userId,
}: {
  from: string;
  to: string;
  userId: string;
}): Promise<GameCanvasDailyStat[]> {
  const client = getApiClient();

  try {
    const response = await listDailyStatsCompat(client, {
      pathParams: {},
      query: {
        from,
        to,
        gitsopId: userId,
      },
    });

    if (!('data' in response) || !response.data?.items) {
      return [];
    }

    return response.data.items.flatMap((item) => {
      const stat = toGameCanvasDailyStat(item);
      return stat ? [stat] : [];
    });
  } catch (error) {
    throw toRequestError(error, `${clientFeedback('game')} (${from} ~ ${to})`);
  }
}

export async function fetchMyForestPanelData({
  period,
  userId,
  today = new Date(),
}: LoadMyForestPanelDataInput): Promise<MyForestPanelData> {
  const normalizedUserId = userId.trim();
  if (!normalizedUserId) {
    return createEmptyForestPanelData(period, today);
  }

  const displayDates = buildForestHeatmapSkeleton(period, today)
    .map((cell) => cell.dateIso)
    .filter((dateIso): dateIso is string => typeof dateIso === 'string' && dateIso.length > 0);

  if (displayDates.length === 0) {
    return createEmptyForestPanelData(period, today);
  }

  const dailyStats = await fetchQuarterDailyStats({
    from: displayDates[0],
    to: displayDates[displayDates.length - 1],
    userId: normalizedUserId,
  });

  return buildForestPanelData({
    period,
    dailyStats,
    today,
  });
}

export async function fetchGamificationDailyStats({
  targetYear,
  userId,
}: LoadGamificationDailyStatsInput): Promise<GameCanvasDailyStat[]> {
  const normalizedUserId = userId.trim();
  if (!normalizedUserId) {
    return [];
  }

  const range = resolveGamificationDailyStatsDateRange(targetYear);
  const requestRanges = splitGamificationDailyStatsDateRange(range);
  const chunkResults = await Promise.all(
    requestRanges.map((requestRange) => fetchGameCanvasDailyStatsChunk({
      ...requestRange,
      userId: normalizedUserId,
    })),
  );

  return chunkResults
    .flat()
    .sort((left, right) => left.periodStart.localeCompare(right.periodStart));
}

export type { LoadGamificationDailyStatsInput, LoadMyForestPanelDataInput };
