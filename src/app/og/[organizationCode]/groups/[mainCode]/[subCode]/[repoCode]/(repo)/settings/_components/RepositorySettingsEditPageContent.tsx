'use client';

import { useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter, useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import RepoSettingsEditScreen from '@/components/settings/repo-settings-edit-screen';
import { createRepoSettingsEditScreenActions } from '@/components/settings/repo-settings-edit-screen/actions';
import { lookupMattermostChannel } from '@/services/mattermost-api';
import {
  mockRepoSettingsEditScreenEmptyData,
} from '@/components/settings/repo-settings-edit-screen/fixture';
import { useRepoParams } from '@/hooks/useRepoParams';
import { buildRepositoryDisplayLabel } from '@/lib/utils/repository-path';
import { loadRepositorySettingsEditData, submitRepositorySettingsEdit } from '../_lib/repository-settings-api';

export default function RepositorySettingsEditPageContent() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const t = useTranslations('repository.settingsEditPage');
  const {
    mainCode,
    subCode,
    repoCode,
    basePath,
    projectId,
    isProjectIdResolving,
  } = useRepoParams();

  const branch = searchParams.get('branch')?.trim() || undefined;
  const repositoryPath = buildRepositoryDisplayLabel({ mainCode, subCode, repoCode });
  const queryString = searchParams.toString();
  const querySuffix = queryString ? `?${queryString}` : '';
  const settingsViewQueryKey = useMemo(
    () => ['repository-settings', projectId, mainCode, subCode, repoCode, branch] as const,
    [branch, mainCode, projectId, repoCode, subCode],
  );

  const settingsQuery = useQuery({
    queryKey: ['repository-settings-edit', projectId, mainCode, subCode, repoCode, branch],
    queryFn: () => loadRepositorySettingsEditData({
      projectId,
      mainCode,
      subCode,
      repoCode,
      branch,
    }),
    enabled: projectId > 0,
    staleTime: 0,
  });

  const data = useMemo(() => {
    if (settingsQuery.data) {
      return settingsQuery.data.data;
    }

    const fallbackData = {
      ...mockRepoSettingsEditScreenEmptyData,
      repositoryName: repoCode,
      repositoryPath,
      currentBranch: branch ?? '',
    };

    if (settingsQuery.status === 'error') {
      return {
        ...fallbackData,
        errorMessage: settingsQuery.error instanceof Error ? settingsQuery.error.message : t('messages.loadFailed'),
      };
    }

    if (!isProjectIdResolving && projectId <= 0) {
      return {
        ...fallbackData,
        errorMessage: t('messages.loadFailed'),
      };
    }

    return fallbackData;
  }, [
    branch,
    isProjectIdResolving,
    projectId,
    repoCode,
    repositoryPath,
    settingsQuery.data,
    settingsQuery.error,
    settingsQuery.status,
    t,
  ]);

  const actions = useMemo(() => createRepoSettingsEditScreenActions({
    onCancel: async () => {
      router.push(`${basePath}/settings${querySuffix}`);
    },
    onMattermostLookup: async ({ channelId }) => {
      const lookupResult = await lookupMattermostChannel(channelId);
      return lookupResult.ok;
    },
    onSubmit: async (values) => {
      const context = settingsQuery.data?.context;
      if (!context) {
        throw new Error(t('messages.loadFailed'));
      }

      await submitRepositorySettingsEdit({
        context,
        values,
      });

      await queryClient.invalidateQueries({
        queryKey: settingsViewQueryKey,
      });
      router.push(`${basePath}/settings${querySuffix}`);
    },
  }), [basePath, queryClient, querySuffix, router, settingsQuery, settingsViewQueryKey, t]);

  return <RepoSettingsEditScreen data={data} actions={actions} />;
}
