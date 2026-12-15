export type RepoSettingsScreenActions = {
  onRetry: () => Promise<void> | void;
  onEdit: () => Promise<void> | void;
};

export const createRepoSettingsScreenActions = (
  overrides: Partial<RepoSettingsScreenActions> = {}
): RepoSettingsScreenActions => ({
  onRetry: async () => {},
  onEdit: async () => {},
  ...overrides,
});
