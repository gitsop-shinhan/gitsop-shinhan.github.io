import type { BranchesScreenActions } from '@/components/branches/branches-screen/actions';
import { mockBranchesScreenData } from '@/components/branches/branches-screen/fixture';
import type { BranchesScreenData } from '@/components/branches/branches-screen/types';
import { createScenarioActions, withNetworkSim } from './_scenarios.template';

const baseActions: BranchesScreenActions = {
  onSelectBranch: () => {},
  onOpenCreateMr: () => {},
  onCreateBranch: async () => {},
  onDeleteBranch: async () => {},
};

const emptyData: BranchesScreenData = {
  ...mockBranchesScreenData,
  items: [],
};

const longListData: BranchesScreenData = {
  ...mockBranchesScreenData,
  items: Array.from({ length: 40 }, (_value, index) => {
    const baseItem = mockBranchesScreenData.items[index % mockBranchesScreenData.items.length];

    return {
      ...baseItem,
      id: `${baseItem.id}-${index + 1}`,
      name: index === 0 ? baseItem.name : `${baseItem.name}-${index + 1}`,
      commitShortId: `${baseItem.commitShortId.slice(0, 6)}${String(index + 1).padStart(2, '0')}`,
      commitTitle: `${baseItem.commitTitle} ${index + 1}`,
      updatedAt: `2025-01-${String((index % 28) + 1).padStart(2, '0')}`,
    };
  }),
};

export const branchesScenarios = {
  happyPath: {
    data: mockBranchesScreenData,
    actions: baseActions,
  },
  longList: {
    data: longListData,
    actions: baseActions,
  },
  emptyResult: {
    data: emptyData,
    actions: baseActions,
  },
  error: {
    data: mockBranchesScreenData,
    actions: createScenarioActions(baseActions, {
      onCreateBranch: withNetworkSim(async () => {}, {
        shouldError: true,
        errorMessage: 'Branch 생성에 실패했습니다.',
      }),
      onDeleteBranch: withNetworkSim(async () => {}, {
        shouldError: true,
        errorMessage: 'Branch 삭제에 실패했습니다.',
      }),
    }),
  },
  slowNetwork: {
    data: {
      ...mockBranchesScreenData,
      isBranchListLoading: true,
      isMrStatusLoading: true,
    },
    actions: createScenarioActions(baseActions, {
      onCreateBranch: withNetworkSim(async () => {}, { delayMs: 1200 }),
      onDeleteBranch: withNetworkSim(async () => {}, { delayMs: 1200 }),
    }),
  },
};
