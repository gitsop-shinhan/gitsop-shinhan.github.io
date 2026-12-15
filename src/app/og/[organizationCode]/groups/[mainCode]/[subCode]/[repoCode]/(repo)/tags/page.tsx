'use client';

import { useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { Flex, Spin } from 'antd';
import TagsScreen from '@/components/tags/tags-screen';
import { createTagsScreenActions } from '@/components/tags/tags-screen/actions';
import type { TagItem } from '@/components/tags/tags-screen';
import type { TagCreateCommitOption } from '@/components/common/tag-create-modal/types';
import { useRepoParams } from '@/hooks/useRepoParams';
import {
  getApiClient,
  getGitProjectsProjectIdRepositoryBranches,
  getGitProjectsProjectIdRepositoryCommits,
  getGitProjectsProjectIdRepositoryTags,
  postGitProjectsProjectIdRepositoryTags,
  deleteGitProjectsProjectIdRepositoryTagsTagName,
} from '@/services/apis';
import { getRelativeTime } from '@/lib/utils/date';
import { resolvePreferredRepositoryBranch } from '@/lib/utils/repository-branch';

type RepositoryBranch = {
  name?: string;
  def?: boolean;
};

const mapTagToItem = (tag: {
  name?: string;
  target?: string;
  message?: string;
  commit?: {
    id?: string;
    short_id?: string;
    committed_date?: string;
  };
}, index: number, tCommon: (key: string, params?: Record<string, number>) => string): TagItem => {
  const targetRef = tag.target ?? '';
  const commitId = tag.commit?.id ?? '';
  const shortSha = tag.commit?.short_id || commitId.slice(0, 7) || targetRef.slice(0, 7);
  const committedDate = tag.commit?.committed_date ?? '';

  return {
    id: `${tag.name || targetRef || 'tag'}-${index}`,
    name: tag.name || '-',
    // 요구사항 매핑: "이름" 정렬 키가 message 이므로 description에 message를 보관합니다.
    description: tag.message || '',
    createdAt: getRelativeTime(committedDate, tCommon) || '-',
    committedDate,
    targetSha: shortSha || '-',
    targetType: targetRef && commitId && targetRef !== commitId ? 'branch' : 'commit',
    targetRef,
  };
};

export default function TagsPage() {
  const t = useTranslations('repository.tagPage.errors');
  const tCommon = useTranslations('common');
  const { repoCode, projectId, isProjectIdResolving } = useRepoParams();
  const searchParams = useSearchParams();
  const searchBranch = searchParams.get('branch');

  const { data: tagsResponse, refetch } = useQuery({
    queryKey: ['repository-tags', projectId],
    enabled: projectId > 0,
    queryFn: () =>
      getGitProjectsProjectIdRepositoryTags(getApiClient(), {
        pathParams: { projectId },
      }),
  });

  const { data: branchesResponse } = useQuery({
    queryKey: ['repository-tag-create-branches', projectId],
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

  const { data: commitsResponse } = useQuery({
    queryKey: ['repository-tag-create-commits', projectId, selectedBranch],
    enabled: projectId > 0,
    queryFn: () =>
      getGitProjectsProjectIdRepositoryCommits(getApiClient(), {
        pathParams: { projectId },
        query: {
          branchName: selectedBranch,
          perPage: '10',
        },
      }),
  });

  const fetchedItems = useMemo(() => {
    const tags = tagsResponse?.result?.tags || [];
    return tags.map((tag, i) => mapTagToItem(tag, i, tCommon));
  }, [tagsResponse?.result?.tags, tCommon]);

  const branchOptions = useMemo(() => {
    const names = (branchesResponse?.result?.branches ?? [])
      .map((branch) => branch.name?.trim())
      .filter((name): name is string => Boolean(name));

    if (selectedBranch && !names.includes(selectedBranch)) {
      names.unshift(selectedBranch);
    }

    return Array.from(new Set(names));
  }, [branchesResponse?.result?.branches, selectedBranch]);

  const commitOptions = useMemo<TagCreateCommitOption[]>(() => (
    (commitsResponse?.result?.commits ?? [])
      .map((commit) => {
        const sha = commit.id ?? commit.short_id ?? '';
        const title = commit.title ?? commit.message ?? sha.slice(0, 8) ?? '-';

        return {
          sha,
          title,
        };
      })
      .filter((commit) => commit.sha.trim().length > 0)
  ), [commitsResponse?.result?.commits]);

  const data = useMemo(
    () => ({
      projectName: repoCode || '-',
      items: fetchedItems,
      branchOptions,
      commitOptions,
    }),
    [branchOptions, commitOptions, fetchedItems, repoCode],
  );

  const actions = useMemo(
    () =>
      createTagsScreenActions({
        // API 연동 경계:
        // - onCreateTag: POST /git/projects/{projectId}/repository/tags
        // - onDeleteTag: DELETE /git/projects/{projectId}/repository/tags/{tagName}
        // - onSelectTag: 추후 태그 상세 화면 연결 예정
        onSelectTag: () => {},
        onCreateTag: async (input) => {
          if (!projectId) throw new Error(t('missingProjectIdCreate'));

          const response = await postGitProjectsProjectIdRepositoryTags(getApiClient(), {
            pathParams: { projectId },
            body: {
              name: input.name,
              target: input.targetRef,
              message: input.description,
            },
          });

          await refetch();

          const commit = response?.result?.tag?.commit;
          return {
            createdAt: getRelativeTime(commit?.committed_date ?? '', tCommon),
            committedDate: commit?.committed_date,
            targetSha: commit?.short_id || commit?.id?.slice(0, 7),
          };
        },
        onDeleteTag: async (tagName) => {
          if (!projectId) throw new Error(t('missingProjectIdDelete'));

          await deleteGitProjectsProjectIdRepositoryTagsTagName(getApiClient(), {
            pathParams: { projectId, tagName },
          });

          await refetch();
        },
      }),
    [projectId, refetch, t, tCommon],
  );

  if (isProjectIdResolving) {
    return (
      <Flex justify="center" align="center" style={{ padding: '60px 0' }}>
        <Spin size="large" />
      </Flex>
    );
  }

  return <TagsScreen data={data} actions={actions} />;
}
