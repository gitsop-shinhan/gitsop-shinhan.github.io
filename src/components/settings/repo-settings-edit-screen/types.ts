export type RepoSettingsEditScreenIntegrationApiKey =
  | 'techAi'
  | 'jikirino'
  | 'mattermost'
  | 'bxm';

export type RepoSettingsEditScreenChannelType = 'user' | 'channel';

export type RepoSettingsEditScreenMattermostChannel = {
  key: string;
  channelType?: RepoSettingsEditScreenChannelType;
  channelId: string;
  verified?: boolean;
};

export type RepoSettingsEditScreenFormValues = {
  integrationEnabled: boolean;
  selectedApis: RepoSettingsEditScreenIntegrationApiKey[];
};

export type RepoSettingsEditScreenSubmitValues = RepoSettingsEditScreenFormValues & {
  mattermostChannels: RepoSettingsEditScreenMattermostChannel[];
};

export type RepoSettingsEditScreenData = {
  repositoryName: string;
  repositoryPath: string;
  currentBranch: string;
  initialValues: RepoSettingsEditScreenSubmitValues;
  errorMessage?: string;
};
