import type { ProjectMilestoneTicketDetailScreenActions } from '@/components/projects/project-milestone-ticket-detail-screen/actions';
import { mockProjectMilestoneTicketDetailScreenData } from '@/components/projects/project-milestone-ticket-detail-screen/fixture';
import type { ProjectMilestoneTicketDetailScreenData } from '@/components/projects/project-milestone-ticket-detail-screen/types';
import { createScenarioActions, withNetworkSim } from './_scenarios.template';

const baseActions: ProjectMilestoneTicketDetailScreenActions = {
  onBack: async () => {},
  onEdit: async () => {},
  onDelete: async () => {},
  onAddComment: async () => {},
  onOpenTaskList: async () => {},
  onOpenMilestone: async () => {},
};

export const projectMilestoneTicketDetailScenarios = {
  happyPath: {
    data: mockProjectMilestoneTicketDetailScreenData,
    actions: baseActions,
  },
  emptyResult: {
    data: {
      ...mockProjectMilestoneTicketDetailScreenData,
      panel: mockProjectMilestoneTicketDetailScreenData.panel
        ? {
          ...mockProjectMilestoneTicketDetailScreenData.panel,
          assignees: [],
          linkedMergeRequestId: undefined,
          linkedMilestone: undefined,
          activityItems: [],
        }
        : undefined,
    } satisfies ProjectMilestoneTicketDetailScreenData,
    actions: baseActions,
  },
  error: {
    data: {
      ...mockProjectMilestoneTicketDetailScreenData,
      panel: undefined,
      errorMessage: '티켓 상세를 불러오지 못했습니다.',
    } satisfies ProjectMilestoneTicketDetailScreenData,
    actions: createScenarioActions(baseActions, {
      onEdit: withNetworkSim(async () => {}, {
        shouldError: true,
        errorMessage: '티켓 상세 작업을 처리하지 못했습니다.',
      }),
    }),
  },
  slowNetwork: {
    data: mockProjectMilestoneTicketDetailScreenData,
    actions: createScenarioActions(baseActions, {
      onBack: withNetworkSim(async () => {}, { delayMs: 1200 }),
      onDelete: withNetworkSim(async () => {}, { delayMs: 1200 }),
      onOpenMilestone: withNetworkSim(async () => {}, { delayMs: 1200 }),
    }),
  },
};
