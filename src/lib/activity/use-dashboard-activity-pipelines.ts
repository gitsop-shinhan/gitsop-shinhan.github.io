'use client';

import { useMemo } from 'react';
import { useQueries } from '@tanstack/react-query';
import type { DashboardActivityApiItem } from '@/lib/activity/dashboard';
import type { ActivityPipelineInfo } from '@/lib/activity/review-threads';
import { getApiClient, getBuildPipelineProjectId } from '@/services/apis';

const toPositiveInteger = (value: unknown) => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return undefined;
  }
  return Math.floor(parsed);
};

const normalizeObject = (value?: string) => String(value ?? '').trim().toUpperCase();

const resolveLatestPipeline = (pipelines: Array<{
  id?: number | string;
  status?: string;
  ref?: string;
}>): ActivityPipelineInfo | undefined => {
  const latest = [...pipelines].sort((a, b) => Number(b.id ?? 0) - Number(a.id ?? 0))[0];
  if (!latest) {
    return undefined;
  }

  return {
    id: latest.id != null ? String(latest.id) : undefined,
    status: latest.status?.trim() || undefined,
    ref: latest.ref?.trim() || undefined,
  };
};

export const useDashboardActivityPipelines = (
  activityList: DashboardActivityApiItem[],
) => {
  const pipelineProjectIds = useMemo(() => {
    const ids = new Set<number>();

    activityList.forEach((item) => {
      if (normalizeObject(item.object) !== 'PIPELINE') {
        return;
      }

      const projectId = toPositiveInteger(item.projectId);
      if (projectId) {
        ids.add(projectId);
      }
    });

    return [...ids];
  }, [activityList]);

  const pipelineQueries = useQueries({
    queries: pipelineProjectIds.map((projectId) => ({
      queryKey: ['dashboardActivityPipeline', projectId],
      queryFn: async () => {
        const response = await getBuildPipelineProjectId(getApiClient(), {
          pathParams: { projectId },
        });
        return resolveLatestPipeline((response?.result?.pipeline ?? []) as Array<{
          id?: number | string;
          status?: string;
          ref?: string;
        }>);
      },
      staleTime: 60 * 1000,
    })),
  });

  const latestPipelineByProjectId = useMemo(() => (
    pipelineProjectIds.reduce<Record<number, ActivityPipelineInfo>>((acc, projectId, index) => {
      const pipeline = pipelineQueries[index]?.data;
      if (pipeline) {
        acc[projectId] = pipeline;
      }
      return acc;
    }, {})
  ), [pipelineProjectIds, pipelineQueries]);

  const isLoading = pipelineQueries.some((query) => query.isLoading);

  return {
    latestPipelineByProjectId,
    isLoading,
  };
};
