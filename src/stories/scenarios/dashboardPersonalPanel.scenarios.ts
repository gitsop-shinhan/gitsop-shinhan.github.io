import {
  buildForestPanelData,
  getMinimumForestQuarterPeriod,
  getCurrentForestQuarterPeriod,
  type MyForestDailyStat,
} from '@/lib/dashboard/my-forest';
import { createMockGameCanvasDailyStats } from '@/components/gamification/game-canvas/daily-stats';
import type { DashboardNotice } from '@/demo/notices';
import {
  createDashboardPersonalPanelActions,
  type DashboardPersonalPanelProps,
} from '@/components/dashboard/dashboard-personal-panel';
import { createScenarioActions, withNetworkSim } from './_scenarios.template';

type Scenario = DashboardPersonalPanelProps;

const period = getCurrentForestQuarterPeriod(new Date(2026, 1, 12));
const minimumPeriod = getMinimumForestQuarterPeriod(period);

const mockStats: MyForestDailyStat[] = [
  { date: '2026-01-05', attendanceCount: 1, commitCount: 1, mrMergeCount: 0, commentCount: 0 },
  { date: '2026-01-06', attendanceCount: 1, commitCount: 3, mrMergeCount: 0, commentCount: 0 },
  { date: '2026-01-07', attendanceCount: 1, commitCount: 6, mrMergeCount: 1, commentCount: 0 },
  { date: '2026-01-08', attendanceCount: 1, commitCount: 8, mrMergeCount: 1, commentCount: 0 },
  { date: '2026-01-09', attendanceCount: 1, commitCount: 10, mrMergeCount: 2, commentCount: 0 },
  { date: '2026-01-12', attendanceCount: 1, commitCount: 2, mrMergeCount: 0, commentCount: 1 },
  { date: '2026-02-03', attendanceCount: 1, commitCount: 1, mrMergeCount: 1, commentCount: 1 },
  { date: '2026-02-10', attendanceCount: 1, commitCount: 2, mrMergeCount: 1, commentCount: 2 },
  { date: '2026-03-02', attendanceCount: 1, commitCount: 1, mrMergeCount: 0, commentCount: 1 },
];

const happyData = buildForestPanelData({
  period,
  dailyStats: mockStats,
  today: new Date(2026, 1, 12),
});

const emptyData = buildForestPanelData({
  period,
  dailyStats: [],
  today: new Date(2026, 1, 12),
});

const minimumQuarterReachedData = buildForestPanelData({
  period: minimumPeriod,
  dailyStats: [],
  today: new Date(2026, 1, 12),
});

const mockNoticeItems: DashboardNotice[] = [
  {
    id: 1,
    title: '[전체 공지] GITSOP 드디어 오픈되다!',
    content: '<p>공지사항 내용입니다.</p>',
    createdDttm: '2026-03-26T10:00:00',
  },
  {
    id: 3,
    title: '공지사항 제목',
    content: '<p>두 번째 공지사항입니다.</p>',
    createdDttm: '2026-03-24T10:00:00',
  },
];

const baseActions = createDashboardPersonalPanelActions({
  loadGamificationDailyStats: async () => createMockGameCanvasDailyStats(),
  loadForestData: async () => happyData,
  loadNoticeList: async () => mockNoticeItems,
  loadNoticeDetail: async (id) => mockNoticeItems.find((item) => item.id === id),
});

export const dashboardPersonalPanelScenarios: {
  happyPath: Scenario;
  emptyResult: Scenario;
  error: Scenario;
  minimumQuarterReached: Scenario;
  gamificationView: Scenario;
  gamificationTutorialView: Scenario;
  slowNetwork: Scenario;
} = {
  happyPath: {
    userId: 'user-001',
    data: happyData,
    actions: baseActions,
  },
  emptyResult: {
    userId: '',
    data: emptyData,
    actions: baseActions,
  },
  error: {
    userId: 'user-001',
    actions: createScenarioActions(baseActions, {
      loadForestData: withNetworkSim(async () => happyData, {
        shouldError: true,
        errorMessage: '나의 숲 데이터를 불러오지 못했습니다.',
      }),
    }),
    errorMessage: '나의 숲 데이터를 불러오지 못했습니다.',
  },
  minimumQuarterReached: {
    userId: 'user-001',
    data: minimumQuarterReachedData,
    actions: baseActions,
    initialPeriod: minimumPeriod,
  },
  gamificationView: {
    userId: 'user-001',
    data: happyData,
    actions: baseActions,
    initialViewKey: 'gamification',
  },
  gamificationTutorialView: {
    userId: 'user-001',
    data: happyData,
    actions: baseActions,
    initialViewKey: 'gamification',
    initialTutorialOpen: true,
  },
  slowNetwork: {
    userId: 'user-001',
    actions: createScenarioActions(baseActions, {
      loadForestData: withNetworkSim(async () => happyData, {
        delayMs: 1200,
      }),
    }),
  },
};
