import {
  createProjectTaskCreateScreenActions,
  type ProjectTaskCreateScreenActions,
} from '@/components/projects/project-task-create-screen/actions';
import {
  mockProjectTaskCreateScreenData,
} from '@/components/projects/project-task-create-screen/fixture';
import type { ProjectTaskCreateScreenData } from '@/components/projects/project-task-create-screen/types';
import { createScenarioActions, withNetworkSim } from './_scenarios.template';

const baseActions: ProjectTaskCreateScreenActions = createProjectTaskCreateScreenActions({
  onCancel: async () => {},
  onSuccess: async () => {},
  onSubmit: async () => {},
});

const emptyData: ProjectTaskCreateScreenData = {
  ...mockProjectTaskCreateScreenData,
  projectOptions: [],
  taskTypeOptions: [],
  progressStatusOptions: [],
  priorityOptions: [],
  assigneeOptions: [],
};

const drawerData: ProjectTaskCreateScreenData = {
  ...mockProjectTaskCreateScreenData,
  initialValues: {
    projectId: mockProjectTaskCreateScreenData.projectOptions[1]?.value,
  },
};

export const projectTaskCreateScenarios = {
  happyPath: {
    data: mockProjectTaskCreateScreenData,
    actions: baseActions,
  },
  emptyResult: {
    data: emptyData,
    actions: baseActions,
  },
  error: {
    data: mockProjectTaskCreateScreenData,
    actions: createScenarioActions(baseActions, {
      onSubmit: withNetworkSim(async () => {}, {
        shouldError: true,
        errorMessage: 'Task 생성에 실패했습니다.',
      }),
    }),
  },
  slowNetwork: {
    data: mockProjectTaskCreateScreenData,
    actions: createScenarioActions(baseActions, {
      onSubmit: withNetworkSim(async () => {}, { delayMs: 1200 }),
      onCancel: withNetworkSim(async () => {}, { delayMs: 1200 }),
    }),
  },
  drawer: {
    data: drawerData,
    actions: baseActions,
  },
};
