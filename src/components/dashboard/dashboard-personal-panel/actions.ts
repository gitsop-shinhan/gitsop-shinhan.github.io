import { createEmptyForestPanelData, type ForestQuarterPeriod, type MyForestPanelData } from '@/lib/dashboard/my-forest';
import type { DashboardNotice } from '@/demo/notices';
import type { GameCanvasDailyStat } from '@/components/gamification/game-canvas/types';
import type { LoadGamificationDailyStatsInput, LoadMyForestPanelDataInput } from '@/services/gaming-api';

export type DashboardPersonalPanelActions = {
  goToMergeRequests?: () => void;
  goToRepositories?: () => void;
  loadGamificationDailyStats?: (input: LoadGamificationDailyStatsInput) => Promise<GameCanvasDailyStat[]>;
  loadForestData?: (input: LoadMyForestPanelDataInput) => Promise<MyForestPanelData>;
  loadNoticeList?: () => Promise<DashboardNotice[]>;
  loadNoticeDetail?: (id: number) => Promise<DashboardNotice | undefined>;
};

const createFallbackPeriod = (): ForestQuarterPeriod => {
  const now = new Date();
  return {
    year: now.getFullYear(),
    quarter: (Math.floor(now.getMonth() / 3) + 1) as ForestQuarterPeriod['quarter'],
  };
};

export const createDashboardPersonalPanelActions = (
  overrides: Partial<DashboardPersonalPanelActions> = {},
): DashboardPersonalPanelActions => ({
  goToMergeRequests: () => {},
  goToRepositories: () => {},
  loadGamificationDailyStats: async () => [],
  loadForestData: async (input) => createEmptyForestPanelData(input.period ?? createFallbackPeriod(), input.today),
  loadNoticeList: async () => [],
  loadNoticeDetail: async () => undefined,
  ...overrides,
});
