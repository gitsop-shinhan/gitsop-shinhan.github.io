import { mockProjectDetailScreenData } from '@/components/projects/project-detail-screen/fixture';
import {
  createProjectDetailScreenActions,
  type ProjectDetailScreenActions,
} from '@/components/projects/project-detail-screen/actions';
import type { ProjectDetailScreenData } from '@/components/projects/project-detail-screen/types';
import { createScenarioActions } from './_scenarios.template';

const baseActions: ProjectDetailScreenActions = createProjectDetailScreenActions({
  onBack: async () => {},
  onEdit: async () => {},
  onSyncFromItbpi: async () => {},
  onChangeMemberRole: async () => {},
  onChangeMemberSearch: async () => {},
  onLoadMoreMembers: async () => {},
});

const emptyData: ProjectDetailScreenData = {
  ...mockProjectDetailScreenData,
  canEdit: false,
  memberCount: 0,
  hasMoreMembers: false,
  members: [],
};

const longMembersData: ProjectDetailScreenData = {
  ...mockProjectDetailScreenData,
  memberCount: 14,
  hasMoreMembers: true,
  members: Array.from({ length: 10 }, (_, index) => ({
    key: `member-${index + 1}`,
    name: `멤버 ${index + 1}`,
    userId: `SGO1034${String(172 + index).padStart(3, '0')}`,
    role: 'DEV1',
    roleLabel: 'Developer',
  })),
};

export const projectDetailScenarios = {
  happyPath: {
    data: mockProjectDetailScreenData,
    actions: baseActions,
  },
  nonGCodeSync: {
    data: {
      ...mockProjectDetailScreenData,
      projectCode: 'P2026-1234-56',
      headerActionType: 'syncItbpi' as const,
      canEdit: false,
    },
    actions: baseActions,
  },
  emptyResult: {
    data: emptyData,
    actions: baseActions,
  },
  error: {
    data: {
      ...mockProjectDetailScreenData,
      errorMessage: '프로젝트 상세를 불러오지 못했습니다.',
    },
    actions: createScenarioActions(baseActions, {}),
  },
  memberError: {
    data: {
      ...mockProjectDetailScreenData,
      memberErrorMessage: '프로젝트 멤버 목록 조회에 실패했습니다.',
    },
    actions: baseActions,
  },
  longMembers: {
    data: longMembersData,
    actions: baseActions,
  },
};
