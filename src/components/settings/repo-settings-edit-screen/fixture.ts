import type { RepoSettingsEditScreenData } from './types';

export const mockRepoSettingsEditScreenData: RepoSettingsEditScreenData = {
  repositoryName: 'root45-sub23-sol23',
  repositoryPath: 'GMD/BPT/root45-sub23-sol23',
  currentBranch: 'dev',
  initialValues: {
    integrationEnabled: true,
    selectedApis: ['techAi', 'jikirino', 'mattermost', 'bxm'],
    mattermostChannels: [
      {
        key: 'private-channel',
        channelType: 'user',
        channelId: 'Channel1234',
        verified: true,
      },
      {
        key: 'team-channel',
        channelType: 'channel',
        channelId: '',
        verified: false,
      },
    ],
  },
};

export const mockRepoSettingsEditScreenEmptyData: RepoSettingsEditScreenData = {
  repositoryName: '',
  repositoryPath: '',
  currentBranch: '',
  initialValues: {
    integrationEnabled: false,
    selectedApis: [],
    mattermostChannels: [],
  },
};

export const mockRepoSettingsEditScreenErrorData: RepoSettingsEditScreenData = {
  ...mockRepoSettingsEditScreenData,
  errorMessage: '저장소 수정 화면을 불러오지 못했습니다.',
};
