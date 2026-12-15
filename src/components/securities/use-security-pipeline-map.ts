'use client';

import { useMemo } from 'react';
import { useQueries } from '@tanstack/react-query';
import type { SecurityPipelineSnapshot } from '@/services/security-pipeline';
import { fetchSecurityPipelineSnapshotByBuildId } from '@/services/security-pipeline';

type SecurityPipelineRowTarget = {
  projectId: string;
  buildId?: string;
  systemEnv?: string;
};

export type SecurityPipelineMapEntry = {
  snapshot: SecurityPipelineSnapshot | null;
  isLoading: boolean;
};

export const buildSecurityPipelineMapKey = (
  projectId: string | number,
  buildId?: string,
  systemEnv?: string,
) => (
  `${projectId}:${buildId ?? ''}:${systemEnv ?? ''}`
);

export const useSecurityPipelineMap = (
  rows: SecurityPipelineRowTarget[],
  enabled = true,
) => {
  const targets = useMemo(() => {
    const map = new Map<string, { projectId: number; buildId: string; systemEnv?: string }>();

    rows.forEach((row) => {
      const projectId = Number(row.projectId);
      const buildId = row.buildId?.trim();
      if (!Number.isFinite(projectId) || projectId <= 0 || !buildId) {
        return;
      }

      const key = buildSecurityPipelineMapKey(projectId, buildId, row.systemEnv);
      if (!map.has(key)) {
        map.set(key, { projectId, buildId, systemEnv: row.systemEnv });
      }
    });

    return Array.from(map.entries()).map(([key, value]) => ({ key, ...value }));
  }, [rows]);

  const pipelineQueries = useQueries({
    queries: targets.map(({ key, projectId, buildId, systemEnv }) => ({
      queryKey: ['security-pipeline-build', key],
      enabled: enabled && projectId > 0,
      queryFn: () => fetchSecurityPipelineSnapshotByBuildId(projectId, buildId, systemEnv),
      retry: false,
    })),
  });

  return useMemo(() => {
    const map = new Map<string, SecurityPipelineMapEntry>();

    targets.forEach(({ key }, index) => {
      map.set(key, {
        snapshot: pipelineQueries[index]?.data ?? null,
        isLoading: Boolean(pipelineQueries[index]?.isFetching),
      });
    });

    return map;
  }, [pipelineQueries, targets]);
};
