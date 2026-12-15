import { mockProjectEditScreenData } from '@/components/projects/project-edit-screen/fixture';
import {
  createProjectEditScreenActions,
  type ProjectEditScreenActions,
} from '@/components/projects/project-edit-screen/actions';
import type { ProjectEditScreenData } from '@/components/projects/project-edit-screen/types';
import { createScenarioActions, withNetworkSim } from './_scenarios.template';

const baseActions: ProjectEditScreenActions = createProjectEditScreenActions({
  onCancel: async () => {},
  onSearchProjectMembers: async () => {},
  onSubmit: async () => {},
});

const emptyData: ProjectEditScreenData = {
  ...mockProjectEditScreenData,
  memberSearchOptions: [],
  selectedMembers: [],
  initialValues: {
    ...mockProjectEditScreenData.initialValues,
    projectMembers: [],
  },
};

export const projectEditScenarios = {
  happyPath: {
    data: mockProjectEditScreenData,
    actions: baseActions,
  },
  emptyResult: {
    data: emptyData,
    actions: baseActions,
  },
  error: {
    data: {
      ...mockProjectEditScreenData,
      errorMessage: '프로젝트 수정 화면을 불러오지 못했습니다.',
    },
    actions: createScenarioActions(baseActions, {
      onSubmit: withNetworkSim(async () => {}, {
        shouldError: true,
        errorMessage: '프로젝트 수정에 실패했습니다.',
      }),
    }),
  },
};
