import type { RepoCreateRequestFormValues } from './types';

export type RepoCreateRequestMattermostLookupInput = {
  channelId: string;
  channelType?: string;
};

export type RepoCreateRequestScreenActions = {
  onCancel: () => Promise<void> | void;
  onSubmit: (values: RepoCreateRequestFormValues) => Promise<void> | void;
  onRootGroupChange: (value?: string) => Promise<void> | void;
  onLanguageChange: (value?: string) => Promise<void> | void;
  onVersionChange: (value?: string) => Promise<void> | void;
  onFrameworkChange: (value?: string) => Promise<void> | void;
  onDeployEnvChange: (value?: string) => Promise<void> | void;
  onRegistryChange: (value?: string) => Promise<void> | void;
  onCicdToolChange: (value?: string) => Promise<void> | void;
  onMattermostLookup: (
    input: RepoCreateRequestMattermostLookupInput,
  ) => Promise<boolean> | boolean;
};

export const createRepoCreateRequestScreenActions = (
  overrides: Partial<RepoCreateRequestScreenActions> = {},
): RepoCreateRequestScreenActions => ({
  onCancel: async () => {},
  onSubmit: async () => {},
  onRootGroupChange: async () => {},
  onLanguageChange: async () => {},
  onVersionChange: async () => {},
  onFrameworkChange: async () => {},
  onDeployEnvChange: async () => {},
  onRegistryChange: async () => {},
  onCicdToolChange: async () => {},
  onMattermostLookup: async () => false,
  ...overrides,
});
