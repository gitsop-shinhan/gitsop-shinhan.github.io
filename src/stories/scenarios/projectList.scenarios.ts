import type { ProjectListScreenActions } from '@/components/projects/project-list-screen/actions';
import {
  mockProjectListScreenData,
  mockPmsRequestedProjectRows,
} from '@/components/projects/project-list-screen/fixture';
import type { ProjectListScreenData } from '@/components/projects/project-list-screen/types';
import { createScenarioActions, withNetworkSim } from './_scenarios.template';

type ProjectListScenarioName =
  | 'happyPath'
  | 'requestedTab'
  | 'reasonModal'
  | 'emptyResult'
  | 'cancelRequestError'
  | 'error'
  | 'slowNetwork';
type ProjectListScenario = {
  data: ProjectListScreenData;
  actions: ProjectListScreenActions;
};

const baseActions: ProjectListScreenActions = {
  onChangeTab: async () => {},
  onSearch: async () => {},
  onChangeStatusFilter: async () => {},
  onCreateProjectRequest: async () => {},
  onSelectProject: async () => {},
  onRequestedProjectAction: async () => {},
  onCloseReasonModal: async () => {},
  onLoadMore: async () => {},
};

const emptyData: ProjectListScreenData = {
  ...mockProjectListScreenData,
  rows: [],
  tabs: mockProjectListScreenData.tabs.map((tab) => ({
    ...tab,
    count: tab.key === 'all' ? 0 : tab.count,
  })),
  infinite: {
    hasNextPage: false,
    isInitialLoading: false,
    isFetchingNextPage: false,
    isLoadMoreError: false,
  },
};

const requestedTabData: ProjectListScreenData = {
  ...mockProjectListScreenData,
  activeTab: 'requested',
  statusFilterOptions: [
    { value: 'approved', label: '승인 완료' },
    { value: 'pending', label: '승인 대기' },
    { value: 'rejected', label: '승인 반려' },
  ],
  rows: mockPmsRequestedProjectRows,
  selectedStatusFilter: 'all',
  infinite: {
    hasNextPage: false,
    isInitialLoading: false,
    isFetchingNextPage: false,
    isLoadMoreError: false,
  },
};

export const projectListScenarios = {
  happyPath: {
    data: mockProjectListScreenData,
    actions: baseActions,
  },
  requestedTab: {
    data: requestedTabData,
    actions: baseActions,
  },
  reasonModal: {
    data: {
      ...requestedTabData,
      reasonModal: {
        open: true,
        kind: 'rejected',
        reason: '요청 내용 보완 후 다시 등록해 주세요.',
        isLoading: false,
      },
    },
    actions: baseActions,
  },
  emptyResult: {
    data: emptyData,
    actions: baseActions,
  },
  cancelRequestError: {
    data: requestedTabData,
    actions: createScenarioActions(baseActions, {
      onRequestedProjectAction: withNetworkSim(async () => {}, {
        shouldError: true,
        errorMessage: '프로젝트 생성 요청 취소에 실패했습니다.',
      }),
    }),
  },
  error: {
    data: {
      ...mockProjectListScreenData,
      errorMessage: '프로젝트 목록을 불러오지 못했습니다.',
    },
    actions: createScenarioActions(baseActions, {
      onSearch: withNetworkSim(async () => {}, {
        shouldError: true,
        errorMessage: '프로젝트 검색에 실패했습니다.',
      }),
      onLoadMore: withNetworkSim(async () => {}, {
        shouldError: true,
        errorMessage: '추가 데이터를 불러오지 못했습니다.',
      }),
    }),
  },
  slowNetwork: {
    data: mockProjectListScreenData,
    actions: createScenarioActions(baseActions, {
      onSearch: withNetworkSim(async () => {}, { delayMs: 1200 }),
      onLoadMore: withNetworkSim(async () => {}, { delayMs: 1200 }),
    }),
  },
} satisfies Record<ProjectListScenarioName, ProjectListScenario>;
