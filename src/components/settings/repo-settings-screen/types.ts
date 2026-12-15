import type { RepositoryIntegrationTooltipKey } from '@/lib/repository-integration-presentation';

export type RepoSettingsScreenIntegrationApi = {
  key: string;
  label: string;
  checked: boolean;
  tooltipKey?: RepositoryIntegrationTooltipKey;
};

export type RepoSettingsScreenMattermostChannel = {
  key: string;
  channelType: string;
  channelId: string;
};

export type RepoSettingsScreenData = {
  repositoryName: string;
  repositoryPath: string;
  currentBranch: string;
  internalIntegration: {
    enabled: boolean;
    apiItems: RepoSettingsScreenIntegrationApi[];
    mattermostChannels: RepoSettingsScreenMattermostChannel[];
  };
  errorMessage?: string;
};
