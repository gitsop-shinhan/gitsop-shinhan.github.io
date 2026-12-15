'use client';

import { useMemo } from 'react';
import { useQueries } from '@tanstack/react-query';
import { normalizeSecurityExecutionList } from '@/lib/normalizers/security';
import type { DashboardActivityApiItem } from '@/lib/activity/dashboard';
import { getApiClient, getGitMergeRequestsRequestId, getMngtSec } from '@/services/apis';

const toPositiveInteger = (value: unknown) => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return undefined;
  }
  return Math.floor(parsed);
};

const toText = (value?: string | number | null) => String(value ?? '').trim();

const normalizeObject = (value?: string) => toText(value).toUpperCase();

const buildSecurityActivityKey = (projectId?: number, mrInfoSeq?: string) => {
  if (!projectId || !mrInfoSeq) {
    return undefined;
  }
  return `${String(projectId)}:${mrInfoSeq}`;
};

const ACTIVITY_SECURITY_PROJECT_ID_FALLBACK_BY_MR_INFO_SEQ: Record<string, string> = {
  '1624': '687',
};

const formatSecuritySummary = (severity: {
  critical: number;
  veryHigh: number;
  high: number;
  medium: number;
  low: number;
  veryLow: number;
}) => [
  `치명적 ${severity.critical}개`,
  `매우 위험 ${severity.veryHigh}개`,
  `위험 ${severity.high}개`,
  `중간 ${severity.medium}개`,
  `낮음 ${severity.low}개`,
  `매우 낮음 ${severity.veryLow}개`,
].join(', ');

const EMPTY_SECURITY_SUMMARY = formatSecuritySummary({
  critical: 0,
  veryHigh: 0,
  high: 0,
  medium: 0,
  low: 0,
  veryLow: 0,
});

export const useDashboardActivitySecuritySummary = (
  activityList: DashboardActivityApiItem[],
) => {
  const targets = useMemo(() => {
    const seen = new Set<string>();

    return activityList.flatMap((item) => {
      if (normalizeObject(item.object) !== 'SECURITY') {
        return [];
      }

      const projectId = toPositiveInteger(item.projectId);
      const mrInfoSeq = toText(item.mrInfoSeq);
      const key = buildSecurityActivityKey(projectId, mrInfoSeq);
      if (!projectId || !mrInfoSeq || !key || seen.has(key)) {
        return [];
      }

      seen.add(key);
      return [{ key, projectId, mrInfoSeq }];
    });
  }, [activityList]);

  const queries = useQueries({
    queries: targets.map((target) => ({
      queryKey: ['dashboardActivitySecuritySummaryV2', target.projectId, target.mrInfoSeq],
      queryFn: async () => {
        const requestId = toPositiveInteger(target.mrInfoSeq);
        const mrDetailResponse = requestId
          ? await getGitMergeRequestsRequestId(getApiClient(), {
            pathParams: {
              requestId,
            },
          })
          : undefined;
        const sourceBranchName = toText(mrDetailResponse?.result?.mrInfo?.sourceBranchNm);

        const resolvedProjectId = String(
          mrDetailResponse?.result?.mrInfo?.prjId
          ?? target.projectId,
        ).trim();
        const fallbackProjectId = ACTIVITY_SECURITY_PROJECT_ID_FALLBACK_BY_MR_INFO_SEQ[target.mrInfoSeq];
        const candidateProjectIds = [
          resolvedProjectId,
          String(target.projectId),
          fallbackProjectId,
        ].filter((value, index, array) => Boolean(value) && array.indexOf(value) === index);

        for (const candidateProjectId of candidateProjectIds) {
          const response = await getMngtSec(getApiClient(), {
            pathParams: {},
            query: {
              prjId: candidateProjectId,
              deployCode: target.mrInfoSeq,
            },
          });

          const normalized = normalizeSecurityExecutionList(response, '', {
            representativeOnly: true,
          })[0];

          if (!normalized) {
            continue;
          }

          return {
            branchName: sourceBranchName || normalized.branchName,
            summary: formatSecuritySummary(normalized.severity),
          };
        }

        return {
          branchName: sourceBranchName,
          summary: EMPTY_SECURITY_SUMMARY,
        };
      },
      staleTime: 0,
    })),
  });

  const branchNameByProjectIdAndMrInfoSeq = useMemo(() => (
    targets.reduce<Record<string, string>>((acc, target, index) => {
      const data = queries[index]?.data;
      if (data?.branchName) {
        acc[target.key] = data.branchName;
      }
      return acc;
    }, {})
  ), [queries, targets]);

  const securitySummaryByProjectIdAndMrInfoSeq = useMemo(() => (
    targets.reduce<Record<string, string>>((acc, target, index) => {
      const data = queries[index]?.data;
      if (data?.summary) {
        acc[target.key] = data.summary;
      }
      return acc;
    }, {})
  ), [queries, targets]);

  const isLoading = queries.some((query) => query.isLoading);

  return {
    branchNameByProjectIdAndMrInfoSeq,
    securitySummaryByProjectIdAndMrInfoSeq,
    isLoading,
  };
};
