'use client';

import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useRouter, useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import RepoSettingsScreen from '@/components/settings/repo-settings-screen';
import { createRepoSettingsScreenActions } from '@/components/settings/repo-settings-screen/actions';
import {
  mockRepoSettingsScreenEmptyData,
} from '@/components/settings/repo-settings-screen/fixture';
import { useRepoParams } from '@/hooks/useRepoParams';
import { buildRepositoryDisplayLabel } from '@/lib/utils/repository-path';
import { loadRepositorySettingsScreenData } from '../_lib/repository-settings-api';

export default function RepositorySettingsPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const t = useTranslations('repository.settingsPage');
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

  const settingsQuery = useQuery({
    queryKey: ['repository-settings', projectId, mainCode, subCode, repoCode, branch],
    queryFn: () => loadRepositorySettingsScreenData({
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
      return settingsQuery.data;
    }

    const fallbackData = {
      ...mockRepoSettingsScreenEmptyData,
      repositoryName: repoCode,
      repositoryPath,
      currentBranch: branch ?? '',
    };

    if (settingsQuery.status === 'error') {
      return {
        ...fallbackData,
        errorMessage: settingsQuery.error instanceof Error ? settingsQuery.error.message : t('error'),
      };
    }

    if (!isProjectIdResolving && projectId <= 0) {
      return {
        ...fallbackData,
        errorMessage: t('error'),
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

  const actions = useMemo(() => createRepoSettingsScreenActions({
    onRetry: async () => {
      await settingsQuery.refetch();
    },
    onEdit: async () => {
      router.push(`${basePath}/settings/edit${querySuffix}`);
    },
  }), [basePath, querySuffix, router, settingsQuery]);

  return <RepoSettingsScreen data={data} actions={actions} />;
}
