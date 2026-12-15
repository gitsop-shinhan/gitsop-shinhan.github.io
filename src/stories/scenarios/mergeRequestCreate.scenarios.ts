import {
  createMRCreateScreenActions,
  type MRCreateScreenActions,
} from '@/components/merge-requests/mr-create-screen/actions';
import {
  mockMRCreateScreenData,
} from '@/components/merge-requests/mr-create-screen/fixture';
import type {
  MRCreateScreenData,
} from '@/components/merge-requests/mr-create-screen/types';
import type { MRCreateScreenProps } from '@/components/merge-requests/mr-create-screen';
import { createScenarioActions, withNetworkSim } from './_scenarios.template';

const overLimitDescription = '가'.repeat(1001);

const baseActions: MRCreateScreenActions = createMRCreateScreenActions({
  onChangeSourceBranch: async () => {},
  onChangeTargetBranch: async () => {},
  onCancel: async () => {},
  onCreate: async () => {},
});

const emptyData: MRCreateScreenData = {
  ...mockMRCreateScreenData,
  sourceBranches: [],
  targetBranches: [],
  reviewerOptions: [],
  taskOptions: [],
  pluginOptions: [],
  branchPairRules: [],
  initialValues: {
    sourceBranch: '',
    targetBranch: '',
    title: '',
    description: '',
    approverIds: [],
    taskValue: undefined,
    deleteSourceBranch: true,
    isDraft: false,
    enabledPluginIds: [],
  },
};

const errorData: MRCreateScreenData = {
  ...mockMRCreateScreenData,
  initialValues: {
    ...mockMRCreateScreenData.initialValues,
    sourceBranch: 'feature/no-change',
    targetBranch: 'master',
    title: 'fix',
  },
};

const duplicateBranchPairData: MRCreateScreenData = {
  ...mockMRCreateScreenData,
  branchPairRules: [
    {
      sourceBranch: 'feature/ui-mr-create',
      targetBranch: 'develop',
      code: 'already_exists',
      message: '현재 소스 브랜치와 타겟 브랜치 조합으로 생성된 MR이 이미 있습니다. 기존 MR에서 계속 진행해 주세요.',
    },
  ],
  initialValues: {
    ...mockMRCreateScreenData.initialValues,
    sourceBranch: 'feature/ui-mr-create',
    targetBranch: 'develop',
    title: '중복 브랜치 조합 확인',
  },
};

const createMilestoneStatusScenario = (milestone: NonNullable<MRCreateScreenData['taskOptions'][number]['milestone']>): MRCreateScreenProps => ({
  data: {
    ...mockMRCreateScreenData,
    taskOptions: mockMRCreateScreenData.taskOptions.map((task) => (
      task.value === '101:1234'
        ? {
            ...task,
            milestone,
          }
        : task
    )),
    initialValues: {
      ...mockMRCreateScreenData.initialValues,
      taskValue: '101:1234',
    },
  },
  actions: baseActions,
});

export const mergeRequestCreateScenarios: {
  happyPath: MRCreateScreenProps;
  emptyResult: MRCreateScreenProps;
  error: MRCreateScreenProps;
  duplicateBranchPair: MRCreateScreenProps;
  slowNetwork: MRCreateScreenProps;
  descriptionLimit: MRCreateScreenProps;
  dirtyLeaveConfirm: MRCreateScreenProps;
  milestoneStatusExpired: MRCreateScreenProps;
  milestoneStatusCompleted: MRCreateScreenProps;
  milestoneStatusInProgress: MRCreateScreenProps;
  milestoneStatusNotStarted: MRCreateScreenProps;
} = {
  happyPath: {
    data: mockMRCreateScreenData,
    actions: baseActions,
  },
  emptyResult: {
    data: emptyData,
    actions: baseActions,
  },
  error: {
    data: errorData,
    actions: createScenarioActions(baseActions, {
      onChangeSourceBranch: withNetworkSim(async () => {}, {
        shouldError: true,
        errorMessage: '브랜치 동기화에 실패했습니다.',
      }),
      onCreate: withNetworkSim(async () => {}, {
        shouldError: true,
        errorMessage: 'MR 생성에 실패했습니다. 잠시 후 다시 시도해 주세요.',
      }),
    }),
  },
  duplicateBranchPair: {
    data: duplicateBranchPairData,
    actions: baseActions,
  },
  slowNetwork: {
    data: mockMRCreateScreenData,
    actions: createScenarioActions(baseActions, {
      onChangeSourceBranch: withNetworkSim(async () => {}, { delayMs: 1200 }),
      onChangeTargetBranch: withNetworkSim(async () => {}, { delayMs: 1200 }),
      onCreate: withNetworkSim(async () => {}, { delayMs: 1200 }),
      onCancel: withNetworkSim(async () => {}, { delayMs: 900 }),
    }),
  },
  descriptionLimit: {
    data: {
      ...mockMRCreateScreenData,
      initialValues: {
        ...mockMRCreateScreenData.initialValues,
        description: overLimitDescription,
      },
    },
    actions: baseActions,
  },
  dirtyLeaveConfirm: {
    data: mockMRCreateScreenData,
    actions: baseActions,
  },
  milestoneStatusExpired: createMilestoneStatusScenario({
    milestoneId: 11,
    name: '만료된 마일스톤',
    statusLabel: '만료됨',
    progressPercent: 40,
    startDate: '2026-02-01',
    endDate: '2026-02-20',
    overdueText: '만료됨',
  }),
  milestoneStatusCompleted: createMilestoneStatusScenario({
    milestoneId: 11,
    name: '완료된 마일스톤',
    statusLabel: '진행완료',
    progressPercent: 100,
    startDate: '2026-04-01',
    endDate: '2026-04-30',
  }),
  milestoneStatusInProgress: createMilestoneStatusScenario({
    milestoneId: 11,
    name: '진행 중 마일스톤',
    statusLabel: '진행중',
    progressPercent: 68,
    startDate: '2026-04-01',
    endDate: '2026-04-30',
  }),
  milestoneStatusNotStarted: createMilestoneStatusScenario({
    milestoneId: 11,
    name: '시작 전 마일스톤',
    statusLabel: '시작전',
    progressPercent: 0,
    startDate: '2026-04-01',
    endDate: '2026-04-30',
  }),
};
