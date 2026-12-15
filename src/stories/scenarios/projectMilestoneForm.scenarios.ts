import type { ProjectMilestoneFormScreenActions } from '@/components/projects/project-milestone-form-screen/actions';
import { mockProjectMilestoneFormScreenData } from '@/components/projects/project-milestone-form-screen/fixture';
import type { ProjectMilestoneFormScreenData } from '@/components/projects/project-milestone-form-screen/types';
import { createScenarioActions, withNetworkSim } from './_scenarios.template';

const baseActions: ProjectMilestoneFormScreenActions = {
  onCancel: async () => {},
  onProjectChange: async () => {},
  onSubmit: async () => ({ milestoneId: 'milestone-new' }),
  onSuccess: async () => {},
};

export const projectMilestoneFormScenarios = {
  happyPath: {
    data: mockProjectMilestoneFormScreenData,
    actions: baseActions,
  },
  emptyResult: {
    data: {
      ...mockProjectMilestoneFormScreenData,
      ticketOptions: [],
    } satisfies ProjectMilestoneFormScreenData,
    actions: baseActions,
  },
  error: {
    data: {
      ...mockProjectMilestoneFormScreenData,
      errorMessage: '마일스톤 입력 화면을 불러오지 못했습니다.',
    } satisfies ProjectMilestoneFormScreenData,
    actions: createScenarioActions(baseActions, {
      onSubmit: withNetworkSim(async () => ({ milestoneId: 'milestone-new' }), {
        shouldError: true,
        errorMessage: '마일스톤 저장에 실패했습니다.',
      }),
    }),
  },
  slowNetwork: {
    data: mockProjectMilestoneFormScreenData,
    actions: createScenarioActions(baseActions, {
      onSubmit: withNetworkSim(async () => ({ milestoneId: 'milestone-new' }), {
        delayMs: 1200,
      }),
    }),
  },
};
