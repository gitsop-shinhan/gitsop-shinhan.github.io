import type { RepoSettingsScreenData } from './types';

export const mockRepoSettingsScreenData: RepoSettingsScreenData = {
  repositoryName: 'root45-sub23-sol23',
  repositoryPath: 'GMD/BPT/root45-sub23-sol23',
  currentBranch: 'dev',
  internalIntegration: {
    enabled: true,
    apiItems: [
      { key: 'techAi', label: 'Tech AI', checked: true },
      { key: 'jikirino', label: 'Jikirino', checked: true },
      { key: 'mattermost', label: 'Mattermost', checked: true },
      { key: 'bxm', label: 'BXM', checked: true },
    ],
    mattermostChannels: [
      { key: 'direct', channelType: 'Direct', channelId: 'dlakjsdfjjasoidjf' },
      { key: 'team', channelType: 'Team', channelId: 'dlakjsdfjjasoidjf' },
    ],
  },
};

export const mockRepoSettingsScreenEmptyData: RepoSettingsScreenData = {
  repositoryName: '',
  repositoryPath: '',
  currentBranch: '',
  internalIntegration: {
    enabled: false,
    apiItems: [
      { key: 'techAi', label: 'Tech AI', checked: false },
      { key: 'jikirino', label: 'Jikirino', checked: false },
      { key: 'mattermost', label: 'Mattermost', checked: false },
      { key: 'bxm', label: 'BXM', checked: false },
    ],
    mattermostChannels: [],
  },
};

export const mockRepoSettingsScreenErrorData: RepoSettingsScreenData = {
  ...mockRepoSettingsScreenData,
  errorMessage: 'Failed to load repository settings.',
};
