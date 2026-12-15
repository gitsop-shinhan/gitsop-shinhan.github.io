import type { CommitListItem } from '@/components/common/commit-list';

export type CommitListInfiniteState = {
  hasNextPage: boolean;
  isInitialLoading: boolean;
  isFetchingNextPage: boolean;
  isLoadMoreError: boolean;
};

export type CommitListScreenData = {
  items: CommitListItem[];
  selectedBranch: string;
  selectedRefLabel?: string;
  branchOptions: string[];
  breadcrumbItems: string[];
  scope?: {
    path?: string;
    sha?: string;
  };
  infinite: CommitListInfiniteState;
};
