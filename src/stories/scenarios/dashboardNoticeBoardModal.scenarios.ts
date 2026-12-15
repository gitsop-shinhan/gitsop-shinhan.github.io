import type { DashboardNotice } from '@/demo/notices';
import { createDashboardPersonalPanelActions } from '@/components/dashboard/dashboard-personal-panel';
import { createScenarioActions, withNetworkSim } from './_scenarios.template';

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
  loadNoticeList: async () => mockNoticeItems,
  loadNoticeDetail: async (id) => mockNoticeItems.find((item) => item.id === id),
});

export const dashboardNoticeBoardModalScenarios = {
  happyPath: {
    open: true,
    actions: baseActions,
  },
  emptyResult: {
    open: true,
    actions: createDashboardPersonalPanelActions({
      loadNoticeList: async () => [],
      loadNoticeDetail: async () => undefined,
    }),
  },
  error: {
    open: true,
    actions: createScenarioActions(baseActions, {
      loadNoticeList: withNetworkSim(async () => mockNoticeItems, {
        shouldError: true,
        errorMessage: '공지사항 목록을 불러오지 못했습니다.',
      }),
    }),
  },
  slowNetwork: {
    open: true,
    actions: createScenarioActions(baseActions, {
      loadNoticeList: withNetworkSim(async () => mockNoticeItems, {
        delayMs: 1200,
      }),
      loadNoticeDetail: withNetworkSim(async (id) => mockNoticeItems.find((item) => item.id === id), {
        delayMs: 1200,
      }),
    }),
  },
};
