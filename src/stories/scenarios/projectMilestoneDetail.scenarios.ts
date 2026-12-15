import type { ProjectMilestoneDetailScreenActions } from '@/components/projects/project-milestone-detail-screen/actions';
import { mockProjectMilestoneDetailScreenData } from '@/components/projects/project-milestone-detail-screen/fixture';
import type { ProjectMilestoneDetailScreenData } from '@/components/projects/project-milestone-detail-screen/types';
import { createScenarioActions, withNetworkSim } from './_scenarios.template';

const baseActions: ProjectMilestoneDetailScreenActions = {
  onBack: async () => {},
  onEdit: async () => {},
  onOpenTicket: async () => {},
};

export const projectMilestoneDetailScenarios = {
  happyPath: {
    data: mockProjectMilestoneDetailScreenData,
    actions: baseActions,
  },
  emptyResult: {
    data: {
      ...mockProjectMilestoneDetailScreenData,
      ticketRows: [],
    } satisfies ProjectMilestoneDetailScreenData,
    actions: baseActions,
  },
  error: {
    data: {
      ...mockProjectMilestoneDetailScreenData,
      errorMessage: '마일스톤 상세를 불러오지 못했습니다.',
    } satisfies ProjectMilestoneDetailScreenData,
    actions: createScenarioActions(baseActions, {
      onEdit: withNetworkSim(async () => {}, {
        shouldError: true,
        errorMessage: '마일스톤 수정 화면으로 이동하지 못했습니다.',
      }),
      onOpenTicket: withNetworkSim(async () => {}, {
        shouldError: true,
        errorMessage: '티켓 상세 화면으로 이동하지 못했습니다.',
      }),
    }),
  },
  slowNetwork: {
    data: mockProjectMilestoneDetailScreenData,
    actions: createScenarioActions(baseActions, {
      onBack: withNetworkSim(async () => {}, { delayMs: 1200 }),
      onEdit: withNetworkSim(async () => {}, { delayMs: 1200 }),
      onOpenTicket: withNetworkSim(async () => {}, { delayMs: 1200 }),
    }),
  },
};
