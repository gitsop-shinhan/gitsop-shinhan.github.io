import type { RepoSettingsScreenActions } from '@/components/settings/repo-settings-screen/actions';
import {
  mockRepoSettingsScreenData,
  mockRepoSettingsScreenEmptyData,
  mockRepoSettingsScreenErrorData,
} from '@/components/settings/repo-settings-screen/fixture';
import { createScenarioActions, withNetworkSim } from './_scenarios.template';

const baseActions: RepoSettingsScreenActions = {
  onRetry: async () => {},
  onEdit: async () => {},
};

export const settingsScenarios = {
  happyPath: {
    data: mockRepoSettingsScreenData,
    actions: baseActions,
  },
  emptyResult: {
    data: mockRepoSettingsScreenEmptyData,
    actions: baseActions,
  },
  error: {
    data: mockRepoSettingsScreenErrorData,
    actions: createScenarioActions(baseActions, {
      onRetry: withNetworkSim(async () => {}, {
        shouldError: true,
        errorMessage: '설정 정보를 다시 불러오지 못했습니다.',
      }),
    }),
  },
  slowNetwork: {
    data: mockRepoSettingsScreenData,
    actions: createScenarioActions(baseActions, {
      onRetry: withNetworkSim(async () => {}, { delayMs: 1200 }),
    }),
  },
};
