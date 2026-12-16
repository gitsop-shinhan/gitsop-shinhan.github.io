'use client';

import { useCallback, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useInfiniteQuery, useQueries, useQuery } from '@tanstack/react-query';
import CommitListScreen from '@/components/commits/commit-list-screen';
import { createCommitListScreenActions } from '@/components/commits/commit-list-screen/actions';
import type { CommitListItem } from '@/components/common/commit-list';
import { useRepoParams } from '@/hooks/useRepoParams';
import {
  getMatchedTagNames,
  selectRepresentativePipelineStatus,
  type BuildPipelineInfo,
  type BuildPipelineItem,
  type RepositoryTag,
} from '@/lib/commits/commit-list-enrichment';
import { buildRepositoryFilesHref } from '@/lib/utils/repository-file-route';
import {
  getApiClient,
  getBuildPipelineProjectId,
  getGitProjectsProjectIdRepositoryBranches,
  getGitProjectsProjectIdRepositoryCommits,
  getGitProjectsProjectIdRepositoryTags,
} from '@/services/apis';
import {
  resolveProfilesByUserNames,
  getAvatarUrlByUserNameFromResolvedProfiles,
  type ResolvedProfileEntry,
} from '@/lib/utils/user-profile-avatar';
import { resolvePreferredRepositoryBranch } from '@/lib/utils/repository-branch';

type RepositoryCommit = {
  id?: string;
  short_id?: string;
  title?: string;
  message?: string;
  author_name?: string;
  committed_date?: string;
};

type RepositoryBranch = {
  name?: string;
  def?: boolean;
};

type RepositoryHeaderMap = {
  'x-page'?: string;
  'x-per-page'?: string;
  'x-next-page'?: string;
};

const DEFAULT_PAGE_SIZE = 20;

const parsePositiveInt = (value?: string) => {
  if (!value) return undefined;
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return undefined;
  }
  return parsed;
};

const mapCommitToItem = (commit: RepositoryCommit, index: number): CommitListItem => {
  const id = commit.id || commit.short_id || `commit-${index}`;

  return {
    id,
    title: commit.title || commit.message || '-',
    authorName: commit.author_name || '-',
    committedAt: commit.committed_date || new Date().toISOString(),
  };
};

const resolveNextPage = (
  response: Awaited<ReturnType<typeof getGitProjectsProjectIdRepositoryCommits>>,
  allPagesCount: number,
) => {
  const headerMap = (response?.result?.headerMap ?? {}) as RepositoryHeaderMap;
  const explicitNextPage = parsePositiveInt(headerMap['x-next-page']);
  if (explicitNextPage) {
    return explicitNextPage;
  }

  const currentPage = parsePositiveInt(headerMap['x-page']) ?? allPagesCount;
  const resolvedPageSize = parsePositiveInt(headerMap['x-per-page']) ?? DEFAULT_PAGE_SIZE;
  const commits = (response?.result?.commits ?? []) as RepositoryCommit[];

  if (commits.length < resolvedPageSize) {
    return undefined;
  }

  return currentPage + 1;
};

export default function CommitsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { projectId, basePath } = useRepoParams();
  const searchBranch = searchParams.get('branch');
  const selectedTag = searchParams.get('tag') || '';
  const selectedPath = searchParams.get('path') || '';
  const selectedSha = searchParams.get('sha') || '';
  const currentQueryString = searchParams.toString();

  const { data: branchesResponse } = useQuery({
    queryKey: ['repository-commit-branches', projectId],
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

  const buildCommitListQueryString = useCallback(({
    branchName = selectedBranch,
  }: {
    branchName?: string;
  }) => {
    const next = new URLSearchParams(currentQueryString);
    next.delete('projectId');
    next.delete('prjId');
    next.set('branch', branchName);
    next.delete('page');
    next.delete('perPage');

    return next.toString();
  }, [currentQueryString, selectedBranch]);

  const {
    data: commitsPagesResponse,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    isError: isCommitsError,
    status: commitsQueryStatus,
  } = useInfiniteQuery({
    queryKey: [
      'repository-commits',
      projectId,
      selectedBranch,
      selectedPath,
      selectedSha,
      DEFAULT_PAGE_SIZE,
    ],
    enabled: projectId > 0,
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      getGitProjectsProjectIdRepositoryCommits(getApiClient(), {
        pathParams: { projectId },
        query: {
          branchName: selectedBranch,
          page: String(pageParam),
          perPage: String(DEFAULT_PAGE_SIZE),
          ...(selectedPath ? { path: selectedPath } : {}),
          ...(selectedSha ? { sha: selectedSha } : {}),
        },
      }),
    getNextPageParam: (lastPage, allPages) => resolveNextPage(lastPage, allPages.length),
  });

  const { data: tagsResponse } = useQuery({
    queryKey: ['repository-commit-tags', projectId],
    enabled: projectId > 0,
    queryFn: () =>
      getGitProjectsProjectIdRepositoryTags(getApiClient(), {
        pathParams: { projectId },
      }),
  });

  const rawCommitItems = useMemo(() => {
    const pages = commitsPagesResponse?.pages ?? [];
    const seenIds = new Set<string>();
    const mergedItems: CommitListItem[] = [];

    pages.forEach((response, pageIndex) => {
      const commits = (response?.result?.commits ?? []) as RepositoryCommit[];
      commits.forEach((commit, commitIndex) => {
        const item = mapCommitToItem(commit, pageIndex * DEFAULT_PAGE_SIZE + commitIndex);
        if (seenIds.has(item.id)) {
          return;
        }
        seenIds.add(item.id);
        mergedItems.push(item);
      });
    });

    return mergedItems;
  }, [commitsPagesResponse?.pages]);

  const commitAuthorNames = useMemo(
    () => Array.from(new Set(rawCommitItems.map((item) => item.authorName?.trim()).filter(Boolean) as string[])),
    [rawCommitItems],
  );

  const tagItems = useMemo(
    () => (tagsResponse?.result?.tags ?? []) as RepositoryTag[],
    [tagsResponse?.result?.tags],
  );

  const tagsByCommitId = useMemo(() => {
    const next = new Map<string, string[]>();

    rawCommitItems.forEach((item) => {
      const matchedTags = getMatchedTagNames(tagItems, item.id);
      if (matchedTags.length > 0) {
        next.set(item.id, matchedTags);
      }
    });

    return next;
  }, [rawCommitItems, tagItems]);

  const pipelineStatusQueries = useQueries({
    queries: rawCommitItems.map((item) => ({
      queryKey: ['repository-commit-pipeline-status', projectId, selectedBranch, item.id],
      enabled: projectId > 0 && Boolean(item.id),
      staleTime: 0,
      queryFn: async () => {
        try {
          const response = await getBuildPipelineProjectId(getApiClient(), {
            pathParams: { projectId },
            query: {
              sha: item.id,
              ...(selectedBranch ? { ref: selectedBranch } : {}),
            },
          });
          const infos = (response?.result?.info ?? []) as BuildPipelineInfo[];
          const pipelines = (response?.result?.pipeline ?? []) as BuildPipelineItem[];

          return selectRepresentativePipelineStatus({
            pipelines,
            infos,
            commitId: item.id,
            selectedBranch,
          }) ?? null;
        } catch {
          return null;
        }
      },
    })),
  });

  const pipelineStatusByCommitId = useMemo(() => {
    const next = new Map<string, CommitListItem['pipelineStatus']>();

    rawCommitItems.forEach((item, index) => {
      const status = pipelineStatusQueries[index]?.data;
      if (status) {
        next.set(item.id, status);
      }
    });

    return next;
  }, [pipelineStatusQueries, rawCommitItems]);

  const { data: avatarUrlByAuthorName = new Map<string, ResolvedProfileEntry>() } = useQuery({
    queryKey: ['repository-commit-author-avatar', projectId, commitAuthorNames],
    enabled: projectId > 0 && commitAuthorNames.length > 0,
    staleTime: 0,
    queryFn: () => resolveProfilesByUserNames(commitAuthorNames, getApiClient()),
  });

  const commitItems = useMemo(
    () => rawCommitItems.map((item) => {
      const tags = tagsByCommitId.get(item.id);

      return {
        ...item,
        ...(tags && tags.length > 0 ? { tags } : {}),
        authorAvatarUrl: getAvatarUrlByUserNameFromResolvedProfiles(avatarUrlByAuthorName, item.authorName),
        pipelineStatus: pipelineStatusByCommitId.get(item.id),
      };
    }),
    [avatarUrlByAuthorName, pipelineStatusByCommitId, rawCommitItems, tagsByCommitId],
  );

  const branchOptions = useMemo(() => {
    const branches = (branchesResponse?.result?.branches ?? []) as RepositoryBranch[];
    const all = branches.map((branch) => branch.name).filter((name): name is string => Boolean(name));
    if (selectedTag && !all.includes(selectedTag)) {
      all.unshift(selectedTag);
    }
    if (!all.includes(selectedBranch)) {
      all.unshift(selectedBranch);
    }
    return all.length > 0 ? all : [selectedBranch];
  }, [branchesResponse?.result?.branches, selectedBranch, selectedTag]);

  const isInitialLoading = commitsQueryStatus === 'pending';
  const isInitialLoadError = isCommitsError && commitItems.length === 0;

  const data = useMemo(
    () => ({
      items: commitItems,
      selectedBranch,
      selectedRefLabel: selectedTag || undefined,
      branchOptions,
      breadcrumbItems: [],
      scope: {
        ...(selectedPath ? { path: selectedPath } : {}),
        ...(selectedSha ? { sha: selectedSha } : {}),
      },
      infinite: {
        hasNextPage: Boolean(hasNextPage),
        isInitialLoading,
        isFetchingNextPage,
        isLoadMoreError: Boolean(isFetchNextPageError || isInitialLoadError),
      },
    }),
    [
      branchOptions,
      commitItems,
      hasNextPage,
      isFetchingNextPage,
      isFetchNextPageError,
      isInitialLoadError,
      isInitialLoading,
      selectedBranch,
      selectedTag,
      selectedPath,
      selectedSha,
    ],
  );

  const actions = useMemo(
    () =>
      createCommitListScreenActions({
        onChangeBranch: async (branchName) => {
          if (selectedTag && branchName === selectedTag) {
            return;
          }

          const nextQuery = buildCommitListQueryString({ branchName });
          const next = new URLSearchParams(nextQuery);
          if (selectedTag) {
            next.delete('tag');
            next.delete('sha');
          }
          const queryString = next.toString();
          const query = queryString ? `?${queryString}` : '';
          router.replace(`${basePath}/commits${query}`, { scroll: false });
        },
        onClearScopeFilters: async () => {
          const next = new URLSearchParams(currentQueryString);
          next.delete('projectId');
          next.delete('prjId');
          next.delete('tag');
          next.delete('path');
          next.delete('sha');
          next.delete('page');
          next.delete('perPage');
          const queryString = next.toString();
          const query = queryString ? `?${queryString}` : '';
          router.replace(`${basePath}/commits${query}`, { scroll: false });
        },
        onLoadMore: async () => {
          if (isFetchingNextPage || !hasNextPage) {
            return;
          }
          await fetchNextPage();
        },
        onSelectCommit: async (item) => {
          const next = new URLSearchParams(currentQueryString);
          next.delete('projectId');
          next.delete('prjId');
          const queryString = next.toString();
          const query = queryString ? `?${queryString}` : '';
          router.push(`${basePath}/commits/${encodeURIComponent(item.id)}${query}`);
        },
        onOpenCommitFiles: async (item) => {
          router.push(buildRepositoryFilesHref({
            basePath,
            branchName: selectedBranch,
            sha: item.id,
            queryString: currentQueryString,
          }));
        },
      }),
    [
      basePath,
      buildCommitListQueryString,
      currentQueryString,
      fetchNextPage,
      hasNextPage,
      isFetchingNextPage,
      router,
      selectedBranch,
      selectedTag,
    ],
  );

  return <CommitListScreen data={data} actions={actions} />;
}
