'use client';

import { useMemo } from 'react';
import { useQueries } from '@tanstack/react-query';
import type { ReviewThread } from '@/types/review';
import {
  buildDashboardInlineDiffContextByThreadId,
  collectDashboardInlineDiffTargets,
  type DashboardActivityDiffBundle,
  type DashboardActivityDiffItem,
} from '@/lib/activity/dashboard-inline-diff-context';
import type { DiffRefs } from '@/types/review';
import { getApiClient, getGitProjectsProjectIdMergeRequestsRequestIdNewdiff } from '@/services/apis';

const toDiffRefs = (raw?: {
  base_sha?: string | null;
  start_sha?: string | null;
  head_sha?: string | null;
}): DiffRefs | undefined => {
  const baseSha = String(raw?.base_sha ?? '').trim();
  const startSha = String(raw?.start_sha ?? '').trim();
  const headSha = String(raw?.head_sha ?? '').trim();
  if (!baseSha || !startSha || !headSha) {
    return undefined;
  }
  return { baseSha, startSha, headSha };
};

export const useDashboardActivityInlineDiffContext = (
  threads: ReviewThread[],
) => {
  const targets = useMemo(
    () => collectDashboardInlineDiffTargets(threads),
    [threads],
  );

  const queryTargets = useMemo(() => (
    Array.from(
      new Map(
        targets.map((target) => [`${String(target.projectId)}:${target.mrInfoSeq}`, target]),
      ).values(),
    )
  ), [targets]);

  const queries = useQueries({
    queries: queryTargets.map((target) => ({
      queryKey: ['dashboardActivityInlineDiffContext', target.projectId, target.mrInfoSeq],
      enabled: Boolean(target.projectId && Number.isFinite(Number(target.mrInfoSeq))),
      staleTime: 0,
      queryFn: async () => {
        const requestId = Number(target.mrInfoSeq);
        const response = await getGitProjectsProjectIdMergeRequestsRequestIdNewdiff(getApiClient(), {
          pathParams: {
            projectId: target.projectId,
            requestId,
          },
          query: {
            page: '1',
            pageSize: '1000',
          },
        });

        return {
          diffItems: (response?.result?.MRdiff ?? []) as DashboardActivityDiffItem[],
          diffRefs: toDiffRefs(response?.result?.MRdiffRef),
        } satisfies DashboardActivityDiffBundle;
      },
    })),
  });

  const diffBundlesByProjectIdAndMrInfoSeq = useMemo(() => (
    queryTargets.reduce<Record<string, DashboardActivityDiffBundle>>((acc, target, index) => {
      acc[`${String(target.projectId)}:${target.mrInfoSeq}`] = queries[index]?.data ?? {
        diffItems: [],
        diffRefs: undefined,
      };
      return acc;
    }, {})
  ), [queries, queryTargets]);

  return useMemo(
    () => buildDashboardInlineDiffContextByThreadId(targets, diffBundlesByProjectIdAndMrInfoSeq),
    [diffBundlesByProjectIdAndMrInfoSeq, targets],
  );
};
