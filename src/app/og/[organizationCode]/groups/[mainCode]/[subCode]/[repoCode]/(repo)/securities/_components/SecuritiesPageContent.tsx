'use client';

import { useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { Flex, Spin } from 'antd';
import { useTranslations } from 'next-intl';
import type { GetMngtSecResponse } from '@gitsop/api-sdk';
import SecuritiesScreen from '@/components/securities/securities-screen';
import { buildSecurityPipelineMapKey, useSecurityPipelineMap } from '@/components/securities/use-security-pipeline-map';
import type { SecurityLevel, SecurityOverviewItem, SecurityScanType } from '@/components/securities/securities-screen';
import { createSecuritiesScreenActions } from '@/components/securities/securities-screen/actions';
import { useRepoParams } from '@/hooks/useRepoParams';
import { normalizeSecurityExecutionList } from '@/lib/normalizers/security';
import { getDefaultSecurityPipelineImageTag } from '@/components/securities/securities-screen/securities-screen.presentation';
import { buildSecurityPipelineDetailPath } from '@/lib/utils/security-route';
import { triggerSecurityPipeline } from '@/services/security-pipeline';
import {
  getApiClient,
  getGitProjectsProjectIdRepositoryBranches,
  getMngtSec,
} from '@/services/apis';

type RepositoryBranch = {
  name?: string;
};

const SECURITY_LIST_PAGE_SIZE = 20;

const scanTypeToVulnType: Record<SecurityScanType, string> = {
  sast: 'sast',
  dast: 'dast',
  opensource: 'opensource',
  container: 'container',
};

const toScanType = (value: string | null): SecurityScanType => {
  if (value === 'dast') {
    return 'dast';
  }
  if (value === 'opensource') {
    return 'opensource';
  }
  if (value === 'container') {
    return 'container';
  }
  if (value === 'sast' || value === 'sparrow') {
    return 'sast';
  }
  return 'sast';
};

const toScanTypeFromApiVulnType = (value?: string): SecurityScanType => {
  if (value === 'dast') {
    return 'dast';
  }
  if (value === 'opensource') {
    return 'opensource';
  }
  if (value === 'container') {
    return 'container';
  }
  if (value === 'sparrow' || value === 'sast') {
    return 'sast';
  }
  return 'sast';
};

const severityLevels: SecurityLevel[] = ['critical', 'veryHigh', 'high', 'medium', 'low', 'veryLow'];
const severityColors: Record<SecurityLevel, string> = {
  critical: 'var(--color-severity-critical)',
  veryHigh: 'var(--color-severity-very-high)',
  high: 'var(--color-severity-high)',
  medium: 'var(--color-severity-medium)',
  low: 'var(--color-severity-low)',
  veryLow: 'var(--color-severity-very-low)',
};

const getSecurityListRows = (response: GetMngtSecResponse | undefined) => (
  response?.result?.secList ?? []
);

const mergeSecurityListPages = (
  pages: GetMngtSecResponse[] | undefined,
): GetMngtSecResponse | undefined => {
  if (!pages || pages.length === 0) {
    return undefined;
  }

  const firstPage = pages[0];
  return {
    ...firstPage,
    result: {
      ...(firstPage.result ?? {}),
      secList: pages.flatMap(getSecurityListRows),
    },
  };
};

export default function SecuritiesPageContent() {
  const t = useTranslations('repository.securityPage');
  const searchParams = useSearchParams();
  const router = useRouter();
  const {
    basePath,
    organizationCode,
    mainCode,
    subCode,
    repoCode,
    projectId,
    isProjectIdResolving,
  } = useRepoParams();

  const scanType = toScanType(searchParams.get('scanType') ?? searchParams.get('vulnType'));
  const selectedBranchFromQuery = searchParams.get('branch') ?? '';
  const deployCodeFromQuery = searchParams.get('deployCode') ?? '';
  const currentQueryString = searchParams.toString();

  const {
    data: branchesResponse,
    refetch: refetchBranches,
  } = useQuery({
    queryKey: ['security-branches', projectId],
    enabled: projectId > 0,
    queryFn: () => getGitProjectsProjectIdRepositoryBranches(getApiClient(), { pathParams: { projectId } }),
  });

  const {
    data: securityListPages,
    refetch: refetchSecurityList,
    isError: isSecurityListError,
    isFetching: isSecurityListFetching,
    isFetchingNextPage: isFetchingNextSecurityListPage,
    hasNextPage: hasNextSecurityListPage,
    fetchNextPage: fetchNextSecurityListPage,
  } = useInfiniteQuery({
    queryKey: ['security-list', 'infinite', projectId, scanType, deployCodeFromQuery, selectedBranchFromQuery],
    enabled: projectId > 0,
    initialPageParam: 1,
    queryFn: ({ pageParam }) => {
      const page = typeof pageParam === 'number' ? pageParam : 1;
      return getMngtSec(getApiClient(), {
        pathParams: {},
        query: {
          prjId: String(projectId),
          vulnType: scanTypeToVulnType[scanType],
          systemEnv: selectedBranchFromQuery || undefined,
          deployCode: deployCodeFromQuery || undefined,
          page: String(page),
          perPage: String(SECURITY_LIST_PAGE_SIZE),
        },
      });
    },
    getNextPageParam: (lastPage, allPages) => {
      const pageRows = getSecurityListRows(lastPage);
      return pageRows.length >= SECURITY_LIST_PAGE_SIZE ? allPages.length + 1 : undefined;
    },
  });

  const securityListResponse = useMemo(
    () => mergeSecurityListPages(securityListPages?.pages),
    [securityListPages?.pages],
  );

  const branchOptions = useMemo(() => {
    const branches = (branchesResponse?.result?.branches ?? []) as RepositoryBranch[];
    const mapped = branches
      .map((branch) => (branch.name ?? '').trim())
      .filter((name): name is string => Boolean(name));
    if (selectedBranchFromQuery && !mapped.includes(selectedBranchFromQuery)) {
      return [selectedBranchFromQuery, ...mapped];
    }
    return mapped;
  }, [branchesResponse?.result?.branches, selectedBranchFromQuery]);

  const selectedBranch = selectedBranchFromQuery || branchOptions[0] || '';

  const normalizedRows = useMemo(() => {
    const normalized = normalizeSecurityExecutionList(
      securityListResponse,
      selectedBranch,
      deployCodeFromQuery ? { representativeOnly: true } : undefined,
    );

    const filteredByScan = normalized.filter((item) => {
      if (!item.vulnType) {
        return true;
      }
      return toScanTypeFromApiVulnType(item.vulnType) === scanType;
    });

    const filteredByBranch = deployCodeFromQuery
      ? filteredByScan
      : selectedBranch
      ? filteredByScan.filter((item) => item.branchName === selectedBranch)
      : filteredByScan;

    return filteredByBranch.map((item) => ({
      id: item.secId || item.executionId,
      executionId: item.executionId,
      deployCode: item.deployCode,
      detectedAt: item.detectedAt,
      status: item.status,
      severityCounts: item.severity,
      pipelineBuildId: item.jenkinsId,
      branchName: item.branchName || selectedBranch || '-',
      repositoryName: item.projectName,
      systemEnv: item.systemEnv,
    }));
  }, [deployCodeFromQuery, scanType, securityListResponse, selectedBranch]);

  const securityPipelineMap = useSecurityPipelineMap(
    normalizedRows.map((row) => ({
      projectId: String(projectId),
      buildId: row.pipelineBuildId,
      systemEnv: row.systemEnv,
    })),
    projectId > 0,
  );

  const rows = useMemo(() => normalizedRows.map((row) => {
    const pipelineEntry = securityPipelineMap.get(
      buildSecurityPipelineMapKey(projectId, row.pipelineBuildId, row.systemEnv),
    );
    return {
      ...row,
      pipelineBuildId: pipelineEntry?.snapshot?.buildId ?? row.pipelineBuildId,
      pipelineDetail: pipelineEntry?.snapshot?.detail,
      isPipelineLoading: pipelineEntry?.isLoading,
    };
  }), [normalizedRows, projectId, securityPipelineMap]);

  const overview = useMemo<SecurityOverviewItem[]>(() => {
    const empty = {
      critical: 0,
      veryHigh: 0,
      high: 0,
      medium: 0,
      low: 0,
      veryLow: 0,
    };

    const summed = normalizedRows.reduce((acc, row) => {
      severityLevels.forEach((level) => {
        acc[level] += row.severityCounts[level] ?? 0;
      });
      return acc;
    }, empty);

    return [
      { level: 'critical', label: t('severity.critical'), count: summed.critical, color: severityColors.critical, shape: 'triangle' as const },
      { level: 'veryHigh', label: t('severity.veryHigh'), count: summed.veryHigh, color: severityColors.veryHigh, shape: 'triangle' as const },
      { level: 'high', label: t('severity.high'), count: summed.high, color: severityColors.high, shape: 'triangle' as const },
      { level: 'medium', label: t('severity.medium'), count: summed.medium, color: severityColors.medium, shape: 'triangle' as const },
      { level: 'low', label: t('severity.low'), count: summed.low, color: severityColors.low, shape: 'circle' as const },
      { level: 'veryLow', label: t('severity.veryLow'), count: summed.veryLow, color: severityColors.veryLow, shape: 'circle' as const },
    ];
  }, [normalizedRows, t]);

  const data = useMemo(() => ({
    title: t('title'),
    showBranchSelect: false,
    showRunSecurityPipelineButton: true,
    showScanTypeTabs: true,
    emptyStateVariant: 'plain' as const,
    branchOptions,
    selectedBranch,
    runSecurityPipelineInitialValues: {
      branch: selectedBranch,
      deployCode: deployCodeFromQuery,
      imageTag: getDefaultSecurityPipelineImageTag(),
    },
    activeScanType: scanType,
    overview,
    rows,
    emptyDescription: t('emptyDescription'),
    errorMessage: projectId <= 0
      ? t('projectIdMissing')
      : (isSecurityListError ? t('error') : undefined),
    isLoading: isSecurityListFetching && normalizedRows.length === 0,
    isLoadingMore: isFetchingNextSecurityListPage,
    hasMore: hasNextSecurityListPage,
  }), [
    branchOptions,
    deployCodeFromQuery,
    scanType,
    isSecurityListError,
    isSecurityListFetching,
    isFetchingNextSecurityListPage,
    hasNextSecurityListPage,
    normalizedRows.length,
    overview,
    projectId,
    rows,
    selectedBranch,
    t,
  ]);

  const actions = useMemo(
    () => createSecuritiesScreenActions({
      onBranchChange: async (branch) => {
        const nextQuery = new URLSearchParams(currentQueryString);
        nextQuery.delete('projectId');
        nextQuery.delete('prjId');
        nextQuery.delete('systemEnv');
        nextQuery.delete('gitType');
        if (branch) {
          nextQuery.set('branch', branch);
        } else {
          nextQuery.delete('branch');
        }
        const query = nextQuery.toString();
        router.replace(`${basePath}/securities${query ? `?${query}` : ''}`, { scroll: false });
      },
      onScanTypeChange: async (nextScanType) => {
        const nextQuery = new URLSearchParams(currentQueryString);
        nextQuery.delete('projectId');
        nextQuery.delete('prjId');
        nextQuery.delete('gitType');
        nextQuery.set('scanType', nextScanType);
        const query = nextQuery.toString();
        router.push(`${basePath}/securities${query ? `?${query}` : ''}`, { scroll: false });
      },
      onSelectExecution: async (executionId) => {
        const nextQuery = new URLSearchParams(currentQueryString);
        nextQuery.delete('projectId');
        nextQuery.delete('prjId');
        nextQuery.delete('vulnDataId');
        const branch = normalizedRows.find(row => row.id === executionId)?.branchName;
        if (branch) nextQuery.set('branch', branch);
        nextQuery.delete('gitType');
        const query = nextQuery.toString();
        router.push(`${basePath}/securities/${encodeURIComponent(executionId)}${query ? `?${query}` : ''}`);
      },
      onSelectPipelineBuild: async (executionId, pipelineBuildId) => {
        const selectedRow = normalizedRows.find((row) => row.id === executionId);
        if (!selectedRow) {
          return;
        }

        router.push(buildSecurityPipelineDetailPath({
          organizationCode,
          routeInfo: {
            mainCode,
            subCode,
            repoCode,
          },
          secId: executionId,
          buildId: pipelineBuildId,
          branchName: selectedRow.branchName || selectedBranch,
          systemEnv: selectedRow.systemEnv,
        }));
      },
      onRunSecurityPipeline: async (payload) => {
        await triggerSecurityPipeline(projectId, payload);
      },
      onLoadMore: async () => {
        if (!hasNextSecurityListPage || isFetchingNextSecurityListPage) {
          return;
        }
        await fetchNextSecurityListPage();
      },
      onRetry: async () => {
        await Promise.all([refetchSecurityList(), refetchBranches()]);
      },
    }),
    [
      basePath,
      currentQueryString,
      mainCode,
      normalizedRows,
      organizationCode,
      projectId,
      fetchNextSecurityListPage,
      hasNextSecurityListPage,
      isFetchingNextSecurityListPage,
      refetchBranches,
      refetchSecurityList,
      repoCode,
      router,
      selectedBranch,
      subCode,
    ],
  );

  if (isProjectIdResolving) {
    return (
      <Flex justify="center" align="center" style={{ padding: '60px 0' }}>
        <Spin size="large" />
      </Flex>
    );
  }

  return <SecuritiesScreen data={data} actions={actions} variant="repository" />;
}
