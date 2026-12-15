'use client';

import { useMemo } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import {
  getApiClient,
  getGitProjectsProjectIdRepositoryCommits,
  getBuildPipelineProjectId,
  getGitProjectsProjectIdRepositoryTags,
} from '@/services/apis';
import type { PipelineStatus } from '@/types/merge-request';
import { useRepoParams } from '@/hooks/useRepoParams';
import { useFilePathContext } from '@/hooks/useFilePathContext';
import { getRepositoryEntryLatestCommit } from '@/services/repository-entry-history-api';
import {
  resolveProfilesByUserNames,
  getAvatarUrlByUserNameFromResolvedProfiles,
  type ResolvedProfileEntry,
} from '@/lib/utils/user-profile-avatar';
import { buildOrganizationQueryKey } from '@/lib/cache/organization-query';
import ContentsHeader from './_components/ContentsHeader';
import CommitBar from './_components/CommitBar';
import styles from './layout.module.css';

interface PipelineItem {
  ref?: string;
  sha?: string;
  status?: string;
  id?: string | number;
  builds?: { result?: string; inProgress?: boolean }[];
}

function toPipelineStatus(pipeline: PipelineItem): PipelineStatus {
  const statusMap: Record<string, PipelineStatus> = {
    success: 'passed',
    failed: 'failed',
    running: 'running',
    canceled: 'canceled',
    pending: 'pending',
    manual: 'manual',
  };
  if (pipeline.status && pipeline.status in statusMap) {
    return statusMap[pipeline.status];
  }

  const build = pipeline.builds?.[0];
  if (build) {
    if (build.inProgress) return 'running';
    const r = (build.result || '').toUpperCase();
    if (r === 'SUCCESS') return 'passed';
    if (r === 'FAILURE' || r === 'UNSTABLE') return 'failed';
    if (r === 'ABORTED') return 'canceled';
  }

  return 'no_pipeline';
}

export default function FilesContentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { organizationCode, projectId } = useRepoParams();
  const {
    currentBranch,
    currentTag,
    currentSha,
    currentRefType,
    currentRefName,
    currentPath,
    isBlobPage,
    pathSegments,
    buildQuery,
  } = useFilePathContext();
  const pipelineRefName = currentRefType === 'tag' ? currentRefName : currentBranch;
  const shouldUseBlobLatestCommit = isBlobPage && Boolean(currentPath);

  // 최신 커밋 정보
  const { data: commitsData } = useQuery({
    queryKey: buildOrganizationQueryKey(
      organizationCode,
      'repositoryCommits',
      projectId,
      currentBranch,
      currentSha ?? '',
      currentRefType,
    ),
    queryFn: () =>
      getGitProjectsProjectIdRepositoryCommits(getApiClient(), {
        pathParams: { projectId },
        query: {
          perPage: '1',
          ...(currentBranch ? { branchName: currentBranch } : {}),
          ...(currentSha ? { sha: currentSha } : {}),
        },
      }),
    enabled: projectId > 0 && !shouldUseBlobLatestCommit,
    placeholderData: keepPreviousData,
  });

  const branchLatestCommit = commitsData?.result?.commits?.[0];
  const { data: blobLatestCommit } = useQuery({
    queryKey: buildOrganizationQueryKey(
      organizationCode,
      'repositoryEntryLatestCommitHeader',
      projectId,
      currentBranch,
      currentSha ?? '',
      currentPath,
    ),
    queryFn: () =>
      getRepositoryEntryLatestCommit({
        projectId,
        branchName: currentBranch,
        sha: currentSha,
        path: currentPath,
        type: 'blob',
      }),
    enabled: projectId > 0 && shouldUseBlobLatestCommit,
    staleTime: 0,
  });

  const latestCommit = shouldUseBlobLatestCommit ? blobLatestCommit : branchLatestCommit;

  const latestCommitAuthorName = typeof latestCommit?.author_name === 'string'
    ? latestCommit.author_name.trim()
    : '';
  const latestCommitAuthorNames = latestCommitAuthorName ? [latestCommitAuthorName] : [];

  const { data: avatarUrlByAuthorName = new Map<string, ResolvedProfileEntry>() } = useQuery({
    queryKey: buildOrganizationQueryKey(
      organizationCode,
      'files-content-latest-commit-author-avatar',
      projectId,
      latestCommitAuthorName,
    ),
    enabled: projectId > 0 && latestCommitAuthorNames.length > 0,
    staleTime: 0,
    queryFn: () => resolveProfilesByUserNames(latestCommitAuthorNames, getApiClient()),
  });

  const latestCommitWithAvatar = useMemo(() => {
    if (!latestCommit) {
      return latestCommit;
    }
    return {
      ...latestCommit,
      authorAvatarUrl: getAvatarUrlByUserNameFromResolvedProfiles(avatarUrlByAuthorName, latestCommit.author_name),
    };
  }, [avatarUrlByAuthorName, latestCommit]);

  // 파이프라인 정보
  const { data: pipelineData } = useQuery({
    queryKey: buildOrganizationQueryKey(organizationCode, 'buildPipeline', projectId, pipelineRefName, currentSha ?? ''),
    queryFn: () =>
      getBuildPipelineProjectId(getApiClient(), {
        pathParams: { projectId },
        query: {
          ...(pipelineRefName ? { ref: pipelineRefName } : {}),
          ...(currentSha ? { sha: currentSha } : {}),
        },
      }),
    enabled: projectId > 0 && !isBlobPage,
    staleTime: 0,
  });

  const latestPipelineStatus: PipelineStatus = useMemo(() => {
    const pipelines = (pipelineData?.result?.pipeline ?? []) as PipelineItem[];
    const matched = pipelines
      .filter((pipeline) => {
        if (currentSha) {
          return pipeline.sha === currentSha;
        }
        return pipeline.ref === currentRefName;
      })
      .sort((a, b) => Number(b.id ?? 0) - Number(a.id ?? 0));
    if (matched.length > 0) {
      return toPipelineStatus(matched[0]);
    }
    return 'no_pipeline';
  }, [currentRefName, currentSha, pipelineData]);

  // 태그 목록
  const { data: tagsData } = useQuery({
    queryKey: buildOrganizationQueryKey(organizationCode, 'repositoryTags', projectId),
    queryFn: () =>
      getGitProjectsProjectIdRepositoryTags(getApiClient(), {
        pathParams: { projectId },
      }),
    enabled: projectId > 0 && !isBlobPage,
    staleTime: 0,
  });

  // 최신 커밋에 매칭되는 태그 찾기
  const matchedTagName = useMemo(() => {
    if (currentRefType === 'tag') {
      return currentTag;
    }
    if (!latestCommit?.id) return undefined;
    const tags = tagsData?.result?.tags ?? [];
    const matched = tags.find((tag) => tag.commit?.id === latestCommit.id);
    return matched?.name;
  }, [currentRefType, currentTag, tagsData, latestCommit]);

  return (
    <div className={styles.contentsArea}>
      <ContentsHeader pathSegments={pathSegments} buildQuery={buildQuery} />
      {latestCommitWithAvatar && (
        <CommitBar
          latestCommit={latestCommitWithAvatar}
          pipelineStatus={isBlobPage ? undefined : latestPipelineStatus}
          tagName={isBlobPage ? undefined : matchedTagName}
        />
      )}
      {children}
    </div>
  );
}
