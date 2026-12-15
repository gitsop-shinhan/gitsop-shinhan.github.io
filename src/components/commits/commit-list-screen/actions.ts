import type { CommitListItem } from '@/components/common/commit-list';

export type CommitListScreenActions = {
  onSelectCommit: (item: CommitListItem) => Promise<void> | void;
  onOpenCommitFiles: (item: CommitListItem) => Promise<void> | void;
  onChangeBranch?: (branchName: string) => Promise<void> | void;
  onClearScopeFilters?: () => Promise<void> | void;
  onLoadMore?: () => Promise<void> | void;
};

export const createCommitListScreenActions = (
  overrides: Partial<CommitListScreenActions> = {}
): CommitListScreenActions => ({
  onSelectCommit: async () => {},
  onOpenCommitFiles: async () => {},
  onChangeBranch: async () => {},
  onClearScopeFilters: async () => {},
  onLoadMore: async () => {},
  ...overrides,
});
