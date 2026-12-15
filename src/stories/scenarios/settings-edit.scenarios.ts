import type { RepoSettingsEditScreenActions } from '@/components/settings/repo-settings-edit-screen/actions';
import {
  mockRepoSettingsEditScreenData,
  mockRepoSettingsEditScreenEmptyData,
  mockRepoSettingsEditScreenErrorData,
} from '@/components/settings/repo-settings-edit-screen/fixture';
import { createScenarioActions, withNetworkSim } from './_scenarios.template';

const baseActions: RepoSettingsEditScreenActions = {
  onCancel: async () => {},
  onMattermostLookup: async () => false,
  onSubmit: async () => {},
};

export const settingsEditScenarios = {
  happyPath: {
    data: mockRepoSettingsEditScreenData,
    actions: baseActions,
  },
  emptyResult: {
    data: mockRepoSettingsEditScreenEmptyData,
    actions: baseActions,
  },
  error: {
    data: mockRepoSettingsEditScreenErrorData,
    actions: baseActions,
  },
  slowNetwork: {
    data: mockRepoSettingsEditScreenData,
    actions: createScenarioActions(baseActions, {
      onSubmit: withNetworkSim(async () => {}, { delayMs: 1200 }),
    }),
  },
};
