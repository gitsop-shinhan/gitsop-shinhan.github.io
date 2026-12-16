'use client';

import { clientFeedback } from '@/i18n/client-feedback';
import { useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import GitGraphScreen, {
  createGitGraphScreenActions,
  type GitGraphCommitItem,
  type GitGraphEdgeItem,
} from '@/components/git-graph/git-graph-screen';
import { useRepoParams } from '@/hooks/useRepoParams';
import {
  resolveProfilesByUserNames,
  getAvatarUrlByUserNameFromResolvedProfiles,
  type ResolvedProfileEntry,
} from '@/lib/utils/user-profile-avatar';
import { resolvePreferredRepositoryBranch } from '@/lib/utils/repository-branch';
import {
  getApiClient,
  getGitProjectsProjectIdRepositoryBranches,
  getGitProjectsProjectIdRepositoryCommits,
} from '@/services/apis';

const DEFAULT_PAGE = 1;
const DEFAULT_PAGE_SIZE = 50;

interface RepositoryCommit {
  id?: string;
  short_id?: string;
  title?: string;
  message?: string;
  author_name?: string;
  committed_date?: string;
  authored_date?: string;
  created_at?: string;
  parent_ids?: string[];
}

interface RepositoryBranch {
  name?: string;
  def?: boolean;
  commit?: {
    id?: string;
  };
}

type RepositoryHeaderMap = Record<string, unknown>;
type CommitPageData = {
  rawCommits: RepositoryCommit[];
  total: number;
  nextPage?: number;
};

type NormalizedCommit = {
  id: string;
  shortId: string;
  title: string;
  authorName: string;
  committedAt: string;
  parentIds: string[];
};

const normalizeCommitId = (value?: string) => value?.trim().toLowerCase() || '';

const parsePositiveInt = (value?: string) => {
  if (!value) return undefined;
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return undefined;
  }
  return parsed;
};

const getHeaderValue = (headerMap: RepositoryHeaderMap | undefined, targetKey: string) => {
  if (!headerMap) return '';

  const matchedKey = Object.keys(headerMap).find(
    (key) => key.toLowerCase() === targetKey.toLowerCase(),
  );

  if (!matchedKey) return '';

  const value = headerMap[matchedKey];
  return typeof value === 'string' ? value : '';
};

const toErrorMessage = (error: unknown) => {
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return clientFeedback('graph');
};

const normalizeCommits = (commits: RepositoryCommit[]): NormalizedCommit[] => {
  const seen = new Set<string>();

  return commits.reduce<NormalizedCommit[]>((acc, commit, index) => {
    const normalizedId = normalizeCommitId(commit.id || commit.short_id);
    if (!normalizedId || seen.has(normalizedId)) {
      return acc;
    }

    seen.add(normalizedId);

    const uniqueParents = Array.from(
      new Set(
        (commit.parent_ids || [])
          .map((parentId) => normalizeCommitId(parentId))
          .filter((parentId) => Boolean(parentId) && parentId !== normalizedId),
      ),
    );

    acc.push({
      id: normalizedId,
      shortId: (commit.short_id || normalizedId.slice(0, 8)).slice(0, 8),
      title: commit.title || commit.message || `Commit #${index + 1}`,
      authorName: commit.author_name || '-',
      committedAt: commit.committed_date || commit.authored_date || commit.created_at || new Date(0).toISOString(),
      parentIds: uniqueParents,
    });

    return acc;
  }, []);
};

const buildBranchLabelsByCommitId = (branches: RepositoryBranch[]) => {
  const branchLabelsByCommitId: Record<string, string[]> = {};

  branches.forEach((branch) => {
    const commitId = normalizeCommitId(branch.commit?.id);
    const branchName = branch.name?.trim();

    if (!commitId || !branchName) {
      return;
    }

    const current = branchLabelsByCommitId[commitId] || [];
    if (!current.includes(branchName)) {
      current.push(branchName);
    }

    branchLabelsByCommitId[commitId] = current;
  });

  Object.keys(branchLabelsByCommitId).forEach((commitId) => {
    branchLabelsByCommitId[commitId] = branchLabelsByCommitId[commitId].sort((a, b) =>
      a.localeCompare(b),
    );
  });

  return branchLabelsByCommitId;
};

const allocateEmptyLane = (lanes: string[]) => {
  const emptyLane = lanes.indexOf('');
  if (emptyLane >= 0) {
    return emptyLane;
  }

  lanes.push('');
  return lanes.length - 1;
};

const buildLaneByCommitId = (commits: NormalizedCommit[]) => {
  const laneByCommitId = new Map<string, number>();
  const lanes: string[] = [];

  commits.forEach((commit) => {
    let laneIndex = lanes.indexOf(commit.id);
    if (laneIndex < 0) {
      laneIndex = allocateEmptyLane(lanes);
    }

    laneByCommitId.set(commit.id, laneIndex);

    const parents = commit.parentIds;
    lanes[laneIndex] = '';

    if (parents.length > 0) {
      const primaryParentId = parents[0];
      let primaryLane = lanes.indexOf(primaryParentId);

      if (primaryLane < 0) {
        primaryLane = laneIndex;
      }

      if (lanes[primaryLane] && lanes[primaryLane] !== primaryParentId) {
        primaryLane = allocateEmptyLane(lanes);
      }

      lanes[primaryLane] = primaryParentId;

      parents.slice(1).forEach((parentId) => {
        let parentLane = lanes.indexOf(parentId);
        if (parentLane < 0) {
          parentLane = allocateEmptyLane(lanes);
        }
        lanes[parentLane] = parentId;
      });
    }

    while (lanes.length > 0 && lanes[lanes.length - 1] === '') {
      lanes.pop();
    }
  });

  return laneByCommitId;
};

const mapCommitsToGraph = (
  commits: NormalizedCommit[],
  branchLabelsByCommitId: Record<string, string[]>,
  avatarUrlByAuthorName: Map<string, ResolvedProfileEntry>,
): { commitItems: GitGraphCommitItem[]; edgeItems: GitGraphEdgeItem[] } => {
  const laneByCommitId = buildLaneByCommitId(commits);
  const commitIdSet = new Set(commits.map((commit) => commit.id));

  const commitItems: GitGraphCommitItem[] = commits.map((commit, rowIndex) => ({
    id: commit.id,
    shortId: commit.shortId,
    title: commit.title,
    authorName: commit.authorName,
    authorAvatarUrl: getAvatarUrlByUserNameFromResolvedProfiles(avatarUrlByAuthorName, commit.authorName),
    committedAt: commit.committedAt,
    row: rowIndex,
    lane: laneByCommitId.get(commit.id) ?? 0,
    branchLabels: branchLabelsByCommitId[commit.id] || [],
  }));

  const edgeItems: GitGraphEdgeItem[] = commits.flatMap((commit) =>
    commit.parentIds
      .filter((parentId) => commitIdSet.has(parentId))
      .map((parentId, parentIndex) => ({
        id: `${commit.id}->${parentId}-${parentIndex}`,
        source: commit.id,
        target: parentId,
        isMerge: parentIndex > 0,
      })),
  );

  return { commitItems, edgeItems };
};

export default function GitGraphPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { projectId, basePath, isProjectIdResolving } = useRepoParams();
  const searchBranch = searchParams.get('branch');

  const { data: branchesResponse } = useQuery({
    queryKey: ['repository-git-graph-branches', projectId],
    enabled: projectId > 0,
    queryFn: () =>
      getGitProjectsProjectIdRepositoryBranches(getApiClient(), {
        pathParams: { projectId },
      }),
  });

  const selectedBranch = resolvePreferredRepositoryBranch({
    searchBranch,
    branches: (branchesResponse?.result?.branches ?? []) as RepositoryBranch[],
  });

  const {
    data: commitsPages,
    isLoading,
    isFetching,
    isFetchingNextPage,
    isFetchNextPageError,
    hasNextPage,
    error,
    fetchNextPage,
    refetch,
  } = useInfiniteQuery({
    queryKey: ['repository-git-graph-commits', projectId, selectedBranch],
    enabled: projectId > 0,
    initialPageParam: DEFAULT_PAGE,
    queryFn: async ({ pageParam }): Promise<CommitPageData> => {
      const currentPage = typeof pageParam === 'number' ? pageParam : DEFAULT_PAGE;
      const response = await getGitProjectsProjectIdRepositoryCommits(getApiClient(), {
        pathParams: { projectId },
        query: {
          branchName: selectedBranch,
          page: String(currentPage),
          perPage: String(DEFAULT_PAGE_SIZE),
        },
      });

      const rawCommits = (response?.result?.commits ?? []) as RepositoryCommit[];
      const headerMap = response?.result?.headerMap as RepositoryHeaderMap | undefined;

      const resolvedCurrent = parsePositiveInt(getHeaderValue(headerMap, 'x-page')) ?? currentPage;
      const resolvedPageSize = parsePositiveInt(getHeaderValue(headerMap, 'x-per-page')) ?? DEFAULT_PAGE_SIZE;
      const totalFromHeader = parsePositiveInt(getHeaderValue(headerMap, 'x-total'));
      const totalPages = parsePositiveInt(getHeaderValue(headerMap, 'x-total-pages'));
      const nextPage = parsePositiveInt(getHeaderValue(headerMap, 'x-next-page'));

      const totalFromPageCount = totalPages ? totalPages * resolvedPageSize : undefined;
      const inferredTotalFromCurrentPage = nextPage && nextPage > resolvedCurrent
        ? resolvedCurrent * resolvedPageSize + 1
        : (resolvedCurrent - 1) * resolvedPageSize + rawCommits.length;

      return {
        rawCommits,
        total: totalFromHeader ?? totalFromPageCount ?? inferredTotalFromCurrentPage,
        nextPage: nextPage && nextPage > resolvedCurrent ? nextPage : undefined,
      };
    },
    getNextPageParam: (lastPage) => lastPage.nextPage,
  });

  const branches = useMemo(
    () => ((branchesResponse?.result?.branches ?? []) as RepositoryBranch[]),
    [branchesResponse?.result?.branches],
  );

  const branchOptions = useMemo(() => {
    const names = branches
      .map((branch) => branch.name)
      .filter((name): name is string => Boolean(name));

    if (!names.includes(selectedBranch)) {
      names.unshift(selectedBranch);
    }

    return names.length > 0 ? names : [selectedBranch];
  }, [branches, selectedBranch]);

  const rawCommits = useMemo(
    () => commitsPages?.pages.flatMap((page) => page.rawCommits) ?? [],
    [commitsPages?.pages],
  );

  const normalizedCommits = useMemo(
    () => normalizeCommits(rawCommits),
    [rawCommits],
  );

  const commitAuthorNames = useMemo(() => Array.from(
    new Set(normalizedCommits.map((commit) => commit.authorName).filter(Boolean)),
  ), [normalizedCommits]);

  const { data: avatarUrlByAuthorName = new Map<string, ResolvedProfileEntry>() } = useQuery({
    queryKey: ['repository-git-graph-author-avatar', commitAuthorNames],
    enabled: commitAuthorNames.length > 0,
    staleTime: 0,
    queryFn: () => resolveProfilesByUserNames(commitAuthorNames, getApiClient()),
  });

  const graphData = useMemo(() => {
    const labelsByCommitId = buildBranchLabelsByCommitId(branches);
    return mapCommitsToGraph(normalizedCommits, labelsByCommitId, avatarUrlByAuthorName);
  }, [avatarUrlByAuthorName, branches, normalizedCommits]);

  const totalCount = useMemo(
    () => commitsPages?.pages[0]?.total ?? normalizedCommits.length,
    [commitsPages?.pages, normalizedCommits.length],
  );

  const data = useMemo(
    () => ({
      selectedBranch,
      branchOptions,
      commits: graphData.commitItems,
      edges: graphData.edgeItems,
      totalCount,
      infinite: {
        hasNextPage: Boolean(hasNextPage),
        isInitialLoading: (isLoading || isProjectIdResolving) && graphData.commitItems.length === 0,
        isFetchingNextPage,
        isLoadMoreError: isFetchNextPageError,
      },
      isLoading: isLoading || isProjectIdResolving,
      isRefreshing: isFetching && !isFetchingNextPage,
      errorMessage:
        projectId <= 0 && !isProjectIdResolving
          ? clientFeedback('graphProject')
          : error
            ? toErrorMessage(error)
            : undefined,
    }),
    [
      branchOptions,
      error,
      graphData.commitItems,
      graphData.edgeItems,
      hasNextPage,
      isFetching,
      isFetchingNextPage,
      isFetchNextPageError,
      isLoading,
      isProjectIdResolving,
      projectId,
      selectedBranch,
      totalCount,
    ],
  );

  const actions = useMemo(
    () =>
      createGitGraphScreenActions({
        onChangeBranch: (branchName) => {
          const nextParams = new URLSearchParams(searchParams.toString());
          nextParams.delete('projectId');
          nextParams.delete('prjId');
          nextParams.delete('graphPage');
          nextParams.delete('graphPageSize');
          nextParams.set('branch', branchName);

          router.push(`${basePath}/git-graph?${nextParams.toString()}`);
        },
        onRefresh: async () => {
          await refetch();
        },
        onSelectCommit: (commitId) => {
          const nextParams = new URLSearchParams(searchParams.toString());
          nextParams.delete('projectId');
          nextParams.delete('prjId');
          nextParams.delete('graphPage');
          nextParams.delete('graphPageSize');
          if (selectedBranch) {
            nextParams.set('branch', selectedBranch);
          }

          router.push(`${basePath}/commits/${encodeURIComponent(commitId)}?${nextParams.toString()}`);
        },
        onLoadMore: async () => {
          if (!hasNextPage || isFetchingNextPage) {
            return;
          }

          await fetchNextPage();
        },
      }),
    [basePath, fetchNextPage, hasNextPage, isFetchingNextPage, refetch, router, searchParams, selectedBranch],
  );

  return <GitGraphScreen data={data} actions={actions} />;
}
