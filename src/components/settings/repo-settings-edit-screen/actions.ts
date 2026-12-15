import type { RepoSettingsEditScreenSubmitValues } from './types';
import type { RepoSettingsEditScreenChannelType } from './types';

export type RepoSettingsEditScreenMattermostLookupInput = {
  channelId: string;
  channelType?: RepoSettingsEditScreenChannelType;
};

export type RepoSettingsEditScreenActions = {
  onCancel: () => Promise<void> | void;
  onSubmit: (values: RepoSettingsEditScreenSubmitValues) => Promise<void> | void;
  onMattermostLookup: (
    input: RepoSettingsEditScreenMattermostLookupInput,
  ) => Promise<boolean> | boolean;
};

export const createRepoSettingsEditScreenActions = (
  overrides: Partial<RepoSettingsEditScreenActions> = {}
): RepoSettingsEditScreenActions => ({
  onCancel: async () => {},
  onSubmit: async () => {},
  onMattermostLookup: async () => false,
  ...overrides,
});
