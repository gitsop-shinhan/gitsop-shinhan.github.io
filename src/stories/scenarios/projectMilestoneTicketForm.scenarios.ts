import type { ProjectMilestoneTicketFormScreenActions } from '@/components/projects/project-milestone-ticket-form-screen/actions';
import { mockProjectMilestoneTicketFormScreenData } from '@/components/projects/project-milestone-ticket-form-screen/fixture';
import type { ProjectMilestoneTicketFormScreenData } from '@/components/projects/project-milestone-ticket-form-screen/types';
import { createScenarioActions, withNetworkSim } from './_scenarios.template';

const baseActions: ProjectMilestoneTicketFormScreenActions = {
  onCancel: async () => {},
  onProjectChange: async () => {},
  onSubmit: async () => ({ ticketId: 'ticket-a1' }),
  onSuccess: async () => {},
};

export const projectMilestoneTicketFormScenarios = {
  happyPath: {
    data: mockProjectMilestoneTicketFormScreenData,
    actions: baseActions,
  },
  emptyResult: {
    data: {
      ...mockProjectMilestoneTicketFormScreenData,
      assigneeOptions: [],
      initialValues: {
        ...mockProjectMilestoneTicketFormScreenData.initialValues,
        assigneeIds: [],
      },
    } satisfies ProjectMilestoneTicketFormScreenData,
    actions: baseActions,
  },
  error: {
    data: {
      ...mockProjectMilestoneTicketFormScreenData,
      errorMessage: '티켓 입력 화면을 불러오지 못했습니다.',
    } satisfies ProjectMilestoneTicketFormScreenData,
    actions: createScenarioActions(baseActions, {
      onSubmit: withNetworkSim(async () => ({ ticketId: 'ticket-a1' }), {
        shouldError: true,
        errorMessage: '티켓 수정에 실패했습니다.',
      }),
    }),
  },
  slowNetwork: {
    data: mockProjectMilestoneTicketFormScreenData,
    actions: createScenarioActions(baseActions, {
      onSubmit: withNetworkSim(async () => ({ ticketId: 'ticket-a1' }), { delayMs: 1200 }),
      onCancel: withNetworkSim(async () => {}, { delayMs: 1200 }),
    }),
  },
};
