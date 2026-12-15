export type GitGraphCommitItem = {
  id: string;
  shortId: string;
  title: string;
  authorName: string;
  authorAvatarUrl?: string;
  committedAt: string;
  lane: number;
  row: number;
  branchLabels: string[];
};

export type GitGraphEdgeItem = {
  id: string;
  source: string;
  target: string;
  isMerge: boolean;
};

export type GitGraphScreenData = {
  selectedBranch: string;
  branchOptions: string[];
  commits: GitGraphCommitItem[];
  edges: GitGraphEdgeItem[];
  totalCount: number;
  infinite: {
    hasNextPage: boolean;
    isInitialLoading: boolean;
    isFetchingNextPage: boolean;
    isLoadMoreError: boolean;
  };
  isLoading: boolean;
  isRefreshing: boolean;
  errorMessage?: string;
};
