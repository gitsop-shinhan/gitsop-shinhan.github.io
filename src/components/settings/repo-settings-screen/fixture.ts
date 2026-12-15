import type { RepoSettingsScreenData } from './types';

export const mockRepoSettingsScreenData: RepoSettingsScreenData = {
  repositoryName: 'root45-sub23-sol23',
  repositoryPath: 'GMD/BPT/root45-sub23-sol23',
  currentBranch: 'dev',
  internalIntegration: {
    enabled: true,
    apiItems: [
      { key: 'techAi', label: 'Tech AI', checked: true },
      { key: 'jikirino', label: '지키리노', checked: true },
      { key: 'mattermost', label: 'Mattermost', checked: true },
      { key: 'bxm', label: 'BXM', checked: true },
    ],
    mattermostChannels: [
      { key: 'direct', channelType: '개인', channelId: 'dlakjsdfjjasoidjf' },
      { key: 'team', channelType: '팀', channelId: 'dlakjsdfjjasoidjf' },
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
      { key: 'jikirino', label: '지키리노', checked: false },
      { key: 'mattermost', label: 'Mattermost', checked: false },
      { key: 'bxm', label: 'BXM', checked: false },
    ],
    mattermostChannels: [],
  },
};

export const mockRepoSettingsScreenErrorData: RepoSettingsScreenData = {
  ...mockRepoSettingsScreenData,
  errorMessage: '저장소 설정 정보를 불러오지 못했습니다.',
};
