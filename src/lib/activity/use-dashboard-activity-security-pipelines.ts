'use client';

import { useMemo } from 'react';
import { useQueries } from '@tanstack/react-query';
import type { DashboardActivityApiItem } from '@/lib/activity/dashboard';
import type { ActivitySecurityPipelineInfo } from '@/lib/activity/review-threads';
import { getApiClient } from '@/services/apis';

const toPositiveInteger = (value: unknown) => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return undefined;
  }
  return Math.floor(parsed);
};

const normalizeObject = (value?: string) => String(value ?? '').trim().toUpperCase();

const loadLatestSecurityPipelineStatus = async (
  projectId: number,
): Promise<ActivitySecurityPipelineInfo | undefined> => {
  const client = getApiClient();
  const securityResponse = await client.request<{
    result?: {
      pipeline?: Array<{
        builds?: Array<{
          id?: string;
          result?: string;
          inProgress?: boolean;
        }>;
      }>;
    };
  }>({
    method: 'GET',
    url: `/mngt/sec/pipeline/${projectId}`,
  });

  const pipelines = securityResponse.data?.result?.pipeline ?? [];
  const builds = pipelines.flatMap((pipeline) => pipeline.builds ?? []);
  const latestBuild = [...builds].sort((a, b) => Number(b.id ?? 0) - Number(a.id ?? 0))[0];
  if (!latestBuild) {
    return undefined;
  }

  return {
    buildId: latestBuild.id?.trim() || undefined,
    status: latestBuild.inProgress ? 'running' : latestBuild.result?.trim() || undefined,
  };
};

export const useDashboardActivitySecurityPipelines = (
  activityList: DashboardActivityApiItem[],
) => {
  const securityProjectIds = useMemo(() => {
    const ids = new Set<number>();

    activityList.forEach((item) => {
      if (normalizeObject(item.object) !== 'SECURITY') {
        return;
      }

      const projectId = toPositiveInteger(item.projectId);
      if (projectId) {
        ids.add(projectId);
      }
    });

    return [...ids];
  }, [activityList]);

  const securityQueries = useQueries({
    queries: securityProjectIds.map((projectId) => ({
      queryKey: ['dashboardActivitySecurityPipeline', projectId],
      queryFn: () => loadLatestSecurityPipelineStatus(projectId),
      staleTime: 60 * 1000,
    })),
  });

  const securityPipelineByProjectId = useMemo(() => (
    securityProjectIds.reduce<Record<number, ActivitySecurityPipelineInfo>>((acc, projectId, index) => {
      const pipeline = securityQueries[index]?.data;
      if (pipeline) {
        acc[projectId] = pipeline;
      }
      return acc;
    }, {})
  ), [securityProjectIds, securityQueries]);

  const isLoading = securityQueries.some((query) => query.isLoading);

  return {
    securityPipelineByProjectId,
    isLoading,
  };
};
