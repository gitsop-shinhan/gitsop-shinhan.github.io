import type { ComponentProps } from 'react';
import ProjectCreateRequestScreen from '@/components/projects/project-create-request-screen';
import {
  createProjectCreateRequestScreenActions,
  type ProjectCreateRequestScreenActions,
} from '@/components/projects/project-create-request-screen/actions';
import { mockProjectCreateRequestScreenData } from '@/components/projects/project-create-request-screen/fixture';
import { createScenarioActions, withNetworkSim } from './_scenarios.template';

type ProjectCreateRequestScreenProps = ComponentProps<typeof ProjectCreateRequestScreen>;

const baseActions: ProjectCreateRequestScreenActions = createProjectCreateRequestScreenActions({
  onCancel: async () => {},
  onGenerateProjectId: async () => 'G2026-1234-56',
  onCheckProjectId: async (projectId: string) => ({
    available: true,
    normalizedProjectId: projectId,
  }),
  onSelectItbpiProject: async () => ({
    projectMemberValues: [],
  }),
  onSearchProjectMembers: async () => {},
  onSubmit: async () => {},
});

const emptyData: ProjectCreateRequestScreenProps['data'] = {
  ...mockProjectCreateRequestScreenData,
  itbpiProjectOptions: [],
  projectMemberOptions: [],
  kanbanTemplateOptions: [],
};

export const projectCreateRequestScenarios: {
  happyPath: ProjectCreateRequestScreenProps;
  emptyResult: ProjectCreateRequestScreenProps;
  error: ProjectCreateRequestScreenProps;
  slowNetwork: ProjectCreateRequestScreenProps;
  generatedNeedsCheck: ProjectCreateRequestScreenProps;
} = {
  happyPath: {
    data: mockProjectCreateRequestScreenData,
    actions: baseActions,
  },
  emptyResult: {
    data: emptyData,
    actions: baseActions,
  },
  error: {
    data: mockProjectCreateRequestScreenData,
    actions: createScenarioActions(baseActions, {
      onGenerateProjectId: withNetworkSim(async () => 'G2026-1234-56', {
        shouldError: true,
        errorMessage: '프로젝트 ID 자동 생성에 실패했습니다.',
      }),
      onCheckProjectId: withNetworkSim(async () => ({
        available: false,
        normalizedProjectId: 'G2026-1234-56',
      }), {
        shouldError: true,
        errorMessage: '프로젝트 ID 중복 확인에 실패했습니다.',
      }),
      onSubmit: withNetworkSim(async () => {}, {
        shouldError: true,
        errorMessage: '프로젝트 생성 요청에 실패했습니다.',
      }),
    }),
  },
  slowNetwork: {
    data: mockProjectCreateRequestScreenData,
    actions: createScenarioActions(baseActions, {
      onGenerateProjectId: withNetworkSim(async () => 'G2026-1234-56', { delayMs: 1200 }),
      onCheckProjectId: withNetworkSim(async (projectId: string) => ({
        available: true,
        normalizedProjectId: projectId,
      }), { delayMs: 1200 }),
      onSelectItbpiProject: withNetworkSim(async () => ({
        projectMemberValues: [],
      }), { delayMs: 1200 }),
      onSubmit: withNetworkSim(async () => {}, { delayMs: 1200 }),
    }),
  },
  generatedNeedsCheck: {
    data: {
      ...mockProjectCreateRequestScreenData,
      initialValues: {
        useMattermost: true,
        requestTitle: 'PMS 프로젝트 생성 요청합니다',
        projectName: '고객 채널 통합',
        projectId: 'G2026-1234-56',
      },
    },
    actions: baseActions,
  },
};
