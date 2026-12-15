export type GitGraphScreenActions = {
  onChangeBranch: (branchName: string) => Promise<void> | void;
  onRefresh: () => Promise<void> | void;
  onSelectCommit: (commitId: string) => Promise<void> | void;
  onLoadMore: () => Promise<void> | void;
};

export const createGitGraphScreenActions = (
  overrides: Partial<GitGraphScreenActions> = {},
): GitGraphScreenActions => ({
  onChangeBranch: async () => {},
  onRefresh: async () => {},
  onSelectCommit: async () => {},
  onLoadMore: async () => {},
  ...overrides,
});
