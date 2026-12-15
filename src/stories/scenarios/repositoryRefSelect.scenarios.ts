import type { RepositoryRefSelectActions } from '@/components/repository/repository-ref-select/actions';
import { mockRepositoryRefSelectData } from '@/components/repository/repository-ref-select/fixture';
import type { RepositoryRefSelectProps } from '@/components/repository/repository-ref-select';
import { createScenarioActions, withNetworkSim } from './_scenarios.template';

const baseActions: RepositoryRefSelectActions = {
  onSelectRef: async () => {},
};

export const repositoryRefSelectScenarios: {
  happyPath: RepositoryRefSelectProps;
  emptyResult: RepositoryRefSelectProps;
  error: RepositoryRefSelectProps;
  slowNetwork: RepositoryRefSelectProps;
  commitSnapshot: RepositoryRefSelectProps;
} = {
  happyPath: {
    data: mockRepositoryRefSelectData,
    actions: baseActions,
  },
  emptyResult: {
    data: {
      ...mockRepositoryRefSelectData,
      branchOptions: [],
      tagOptions: [],
    },
    actions: baseActions,
  },
  error: {
    data: mockRepositoryRefSelectData,
    actions: createScenarioActions<RepositoryRefSelectActions>(baseActions, {
      onSelectRef: withNetworkSim(async () => {}, {
        shouldError: true,
        errorMessage: 'Ref 선택에 실패했습니다.',
      }),
    }),
  },
  slowNetwork: {
    data: mockRepositoryRefSelectData,
    actions: createScenarioActions<RepositoryRefSelectActions>(baseActions, {
      onSelectRef: withNetworkSim(async () => {}, { delayMs: 1200 }),
    }),
  },
  commitSnapshot: {
    data: {
      ...mockRepositoryRefSelectData,
      selectedType: 'commit',
      selectedName: '7bcac511668d124075790482f82e31114794a2c2',
      commitOptions: [
        { type: 'commit', name: '7bcac511668d124075790482f82e31114794a2c2' },
      ],
    },
    actions: baseActions,
  },
};
