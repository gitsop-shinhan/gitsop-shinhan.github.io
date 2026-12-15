'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { Flex, Spin } from 'antd';
import BranchesScreen from '@/components/branches/branches-screen';
import { createBranchesScreenActions } from '@/components/branches/branches-screen/actions';
import type { BranchItem, BranchMrStatus } from '@/components/branches/branches-screen/types';
import { useRepoParams } from '@/hooks/useRepoParams';
import {
  deleteGitProjectsProjectIdRepositoryBranches,
  getApiClient,
  getGitProjectsProjectIdMergeRequestsHist,
  getGitProjectsProjectIdRepositoryBranches,
  postGitProjectsProjectIdRepositoryBranches,
} from '@/services/apis';
import { MR_STATUS } from '@/lib/constants/mr-status';
import {
  resolveProfilesByUserNames,
  getAvatarUrlByUserNameFromResolvedProfiles,
  type ResolvedProfileEntry,
} from '@/lib/utils/user-profile-avatar';

interface RepositoryBranch {
  name?: string;
  def?: boolean;
  protect?: boolean;
  commit?: {
    id?: string;
    short_id?: string;
    title?: string;
    message?: string;
    author_name?: string;
    committed_date?: string;
    authored_date?: string;
    created_at?: string;
  };
}

interface MergeRequestHistItem {
  sourceBranchNm?: string;
  mrStatus?: string;
}

const BRANCH_AVATAR_INITIAL_RESOLVE_COUNT = 30;
const BRANCH_AVATAR_FULL_RESOLVE_DELAY_MS = 250;

type BranchAvatarHydrationStep = 'idle' | 'initial' | 'full';
const INVALID_AUTHOR_NAMES = new Set(['-', 'unknown', 'n/a']);

const normalizeAuthorLookupKey = (value: string) => value.trim().toLowerCase();

function isAuthorProfileLoading(
  resolvedProfilesByLookup: Map<string, ResolvedProfileEntry>,
  authorName: string,
) {
  const normalized = authorName.trim();
  if (!normalized) {
    return false;
  }

  const lookupKey = normalizeAuthorLookupKey(normalized);
  if (INVALID_AUTHOR_NAMES.has(lookupKey)) {
    return false;
  }

  return !resolvedProfilesByLookup.has(lookupKey);
}

const toMrStatus = (mrStatus?: string): BranchMrStatus => {
  switch (mrStatus) {
    case MR_STATUS.OPEN:
      return 'open';
    case MR_STATUS.CLOSED:
      return 'closed';
    case MR_STATUS.MERGED:
      return 'merged';
    default:
      return 'none';
  }
};

const mrStatusPriority: Record<Exclude<BranchMrStatus, 'none'>, number> = {
  open: 3,
  merged: 2,
  closed: 1,
};

function pickHigherStatus(current: BranchMrStatus, next: BranchMrStatus): BranchMrStatus {
  if (next === 'none') return current;
  if (current === 'none') return next;
  return mrStatusPriority[next] > mrStatusPriority[current] ? next : current;
}

function mapBranchToItem(
  branch: RepositoryBranch,
  index: number,
  mrStatusByBranch: Record<string, BranchMrStatus>,
  avatarUrlByAuthorName: Map<string, ResolvedProfileEntry>,
): BranchItem {
  const name = branch.name ?? '-';
  const commit = branch.commit;
  const commitId = commit?.id ?? '';
  const authorName = commit?.author_name || '-';

  return {
    id: `${name}-${index}`,
    name,
    commitShortId: commit?.short_id || commitId.slice(0, 8) || '-',
    commitTitle: commit?.title || commit?.message || '-',
    updatedAt: commit?.committed_date || commit?.authored_date || commit?.created_at || '-',
    authorName,
    authorAvatarUrl: getAvatarUrlByUserNameFromResolvedProfiles(avatarUrlByAuthorName, authorName),
    authorAvatarLoading: isAuthorProfileLoading(avatarUrlByAuthorName, authorName),
    isDefault: Boolean(branch.def),
    isProtected: Boolean(branch.protect),
    canDelete: !(branch.def || branch.protect),
    mrStatus: mrStatusByBranch[name] || 'none',
  };
}

export default function BranchesPage() {
  const t = useTranslations('repository.branchPage.errors');
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    repoCode,
    projectId,
    basePath,
    isProjectIdResolving,
  } = useRepoParams();

  const { data: branchesResponse, refetch: refetchBranches } = useQuery({
    queryKey: ['repository-branches', projectId],
    enabled: projectId > 0,
    queryFn: () =>
      getGitProjectsProjectIdRepositoryBranches(getApiClient(), {
        pathParams: { projectId },
      }),
  });

  const { data: mrResponse } = useQuery({
    queryKey: ['repository-branch-mr-status', projectId],
    enabled: projectId > 0,
    queryFn: () =>
      getGitProjectsProjectIdMergeRequestsHist(getApiClient(), {
        pathParams: { projectId },
        query: {
          page: '1',
          perPage: '1000',
        },
      }),
  });
  const isBranchListLoading = projectId > 0 && branchesResponse === undefined;
  const isMrStatusLoading = projectId > 0 && mrResponse === undefined;

  const mrStatusByBranch = useMemo(() => {
    const result: Record<string, BranchMrStatus> = {};
    const mrItems = (mrResponse?.result?.mrHistList ?? []) as MergeRequestHistItem[];

    mrItems.forEach((item) => {
      const sourceBranch = item.sourceBranchNm?.trim();
      if (!sourceBranch) return;

      const mapped = toMrStatus(item.mrStatus);
      const current = result[sourceBranch] ?? 'none';
      result[sourceBranch] = pickHigherStatus(current, mapped);
    });

    return result;
  }, [mrResponse?.result?.mrHistList]);

  const branchAuthorNames = useMemo(() => {
    const branches = (branchesResponse?.result?.branches ?? []) as RepositoryBranch[];
    return Array.from(
      new Set(
        branches
          .map((branch) => branch.commit?.author_name?.trim())
          .filter(Boolean) as string[],
      ),
    );
  }, [branchesResponse?.result?.branches]);

  const [avatarHydrationStep, setAvatarHydrationStep] = useState<BranchAvatarHydrationStep>('idle');

  useEffect(() => {
    if (branchAuthorNames.length === 0) {
      setAvatarHydrationStep('idle');
      return;
    }

    setAvatarHydrationStep('initial');
  }, [branchAuthorNames]);

  const initialBranchAuthorNames = useMemo(
    () => branchAuthorNames.slice(0, BRANCH_AVATAR_INITIAL_RESOLVE_COUNT),
    [branchAuthorNames],
  );
  const shouldResolveAllAuthorAvatars = branchAuthorNames.length > initialBranchAuthorNames.length;

  const {
    data: initialAvatarUrlByAuthorName = new Map<string, ResolvedProfileEntry>(),
    isFetched: isInitialAvatarFetched,
  } = useQuery({
    queryKey: ['repository-branch-author-avatar', 'initial', initialBranchAuthorNames],
    enabled: avatarHydrationStep !== 'idle' && initialBranchAuthorNames.length > 0,
    staleTime: 60_000,
    queryFn: () => resolveProfilesByUserNames(initialBranchAuthorNames, getApiClient()),
  });

  useEffect(() => {
    if (avatarHydrationStep !== 'initial' || !isInitialAvatarFetched) {
      return;
    }

    if (!shouldResolveAllAuthorAvatars) {
      setAvatarHydrationStep('full');
      return;
    }

    const timerId = window.setTimeout(() => {
      setAvatarHydrationStep('full');
    }, BRANCH_AVATAR_FULL_RESOLVE_DELAY_MS);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [avatarHydrationStep, isInitialAvatarFetched, shouldResolveAllAuthorAvatars]);

  const { data: fullAvatarUrlByAuthorName = new Map<string, ResolvedProfileEntry>() } = useQuery({
    queryKey: ['repository-branch-author-avatar', 'all', branchAuthorNames],
    enabled: avatarHydrationStep === 'full' && shouldResolveAllAuthorAvatars,
    staleTime: 60_000,
    queryFn: () => resolveProfilesByUserNames(branchAuthorNames, getApiClient()),
  });

  const avatarUrlByAuthorName = useMemo(() => {
    const merged = new Map(initialAvatarUrlByAuthorName);

    fullAvatarUrlByAuthorName.forEach((value, key) => {
      merged.set(key, value);
    });

    return merged;
  }, [fullAvatarUrlByAuthorName, initialAvatarUrlByAuthorName]);

  const fetchedItems = useMemo(() => {
    const branches = (branchesResponse?.result?.branches ?? []) as RepositoryBranch[];
    return branches.map((branch, index) => mapBranchToItem(
      branch,
      index,
      mrStatusByBranch,
      avatarUrlByAuthorName,
    ));
  }, [avatarUrlByAuthorName, branchesResponse?.result?.branches, mrStatusByBranch]);

  const data = useMemo(() => {
    const sourceBranchOptions = fetchedItems.map((item) => item.name);

    return {
      projectName: repoCode || '-',
      items: fetchedItems,
      sourceBranchOptions,
      isBranchListLoading,
      isMrStatusLoading,
    };
  }, [fetchedItems, isBranchListLoading, isMrStatusLoading, repoCode]);

  const actions = useMemo(
    () =>
      createBranchesScreenActions({
        onSelectBranch: (branchName: string) => {
          const nextQuery = new URLSearchParams(searchParams.toString());
          nextQuery.delete('projectId');
          nextQuery.delete('prjId');
          nextQuery.set('branch', branchName);
          router.push(`${basePath}?${nextQuery.toString()}`);
        },
        onOpenCreateMr: (branchName: string) => {
          const nextQuery = new URLSearchParams(searchParams.toString());
          nextQuery.delete('branch');
          nextQuery.delete('projectId');
          nextQuery.delete('prjId');
          nextQuery.set('sourceBranch', branchName);
          nextQuery.set('targetBranch', 'dev');
          router.push(`${basePath}/merge-requests/new?${nextQuery.toString()}`);
        },
        onCreateBranch: async (input) => {
          if (!projectId) throw new Error(t('missingProjectIdCreate'));

          const response = await postGitProjectsProjectIdRepositoryBranches(getApiClient(), {
            pathParams: { projectId },
            body: {
              branchName: input.name,
              ref: input.ref,
            },
          });
          const resultCode = Number(response?.resultCode);
          const resultMessage = (response?.resultMessage ?? '').trim();

          if (resultCode === 400) {
            throw new Error(resultMessage || t('createFailed'));
          }

          await refetchBranches();
        },
        onDeleteBranch: async (branchName: string) => {
          if (!projectId) throw new Error(t('missingProjectIdDelete'));

          await deleteGitProjectsProjectIdRepositoryBranches(getApiClient(), {
            pathParams: { projectId },
            query: { branchName },
          });

          await refetchBranches();
        },
      }),
    [basePath, projectId, refetchBranches, router, searchParams, t],
  );

  if (isProjectIdResolving) {
    return (
      <Flex justify="center" align="center" style={{ padding: '60px 0' }}>
        <Spin size="large" />
      </Flex>
    );
  }

  return <BranchesScreen data={data} actions={actions} />;
}
