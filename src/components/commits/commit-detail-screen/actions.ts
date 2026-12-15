export type CommitDetailScreenActions = {
  onBackToList: () => Promise<void> | void;
  onOpenParentCommit: (commitId: string) => Promise<void> | void;
  onOpenRelatedBranch: (branchName: string) => Promise<void> | void;
  onOpenRelatedTag: (tagName: string, targetSha: string) => Promise<void> | void;
  onOpenRelatedMergeRequest: (requestId: number) => Promise<void> | void;
  onOpenPipeline: (pipelineIid: string) => Promise<void> | void;
};

export const createCommitDetailScreenActions = (
  overrides: Partial<CommitDetailScreenActions> = {}
): CommitDetailScreenActions => ({
  onBackToList: async () => {},
  onOpenParentCommit: async () => {},
  onOpenRelatedBranch: async () => {},
  onOpenRelatedTag: async () => {},
  onOpenRelatedMergeRequest: async () => {},
  onOpenPipeline: async () => {},
  ...overrides,
});
