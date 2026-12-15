'use client';

import { repositories } from '@/demo/repositories';

import { useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Flex, Spin } from 'antd';
import { useTranslations } from 'next-intl';
import SecuritiesScreen from '@/components/securities/securities-screen';
import { buildSecurityPipelineMapKey, useSecurityPipelineMap } from '@/components/securities/use-security-pipeline-map';
import type { SecurityLevel, SecurityOverviewItem, SecurityScanType } from '@/components/securities/securities-screen';
import { createSecuritiesScreenActions } from '@/components/securities/securities-screen/actions';
import { createGroupSearchActions } from '@/app/og/[organizationCode]/groups/_actions/group-search.actions';
import { normalizeSecurityExecutionList } from '@/lib/normalizers/security';
import { resolveRepoRouteInfoByProjectId } from '@/lib/utils/repo-route';
import { buildSecurityExecutionPath } from '@/lib/utils/security-route';
import {
  getApiClient,
  getMngtSec,
} from '@/services/apis';
import OrganizationSastRepositorySearchControl from './OrganizationSastRepositorySearchControl';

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

type SecurityListItem = {
  systemEnv?: string;
};

type OrganizationSecurityRow = {
  id: string;
  secId: string;
  projectId: string;
  executionId: string;
  deployCode: string;
  detectedAt: string;
  status: 'passed' | 'failed';
  severityCounts: Record<SecurityLevel, number>;
  pipelineBuildId?: string;
  branchName: string;
  repositoryName: string;
  systemEnv?: string;
};

interface OrganizationSecuritiesPageContentProps {
  organizationCode: string;
  scanTypeParam: string;
}

export default function OrganizationSecuritiesPageContent({
  organizationCode,
  scanTypeParam,
}: OrganizationSecuritiesPageContentProps) {
  const t = useTranslations('repository.securityPage');
  const searchParams = useSearchParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const scanType = toScanType(scanTypeParam);
  const selectedBranchFromQuery = searchParams.get('branch') ?? '';
  const selectedProjectIdFromQuery = searchParams.get('projectId');
  const currentQueryString = searchParams.toString();
  const selectedProjectId = Number(selectedProjectIdFromQuery ?? repositories[1].id);
  const hasSelectedProject = Number.isFinite(selectedProjectId) && selectedProjectId > 0;

  const {
    data: securityListResponse,
    refetch: refetchSecurityList,
    isError: isSecurityListError,
    isFetching: isSecurityListFetching,
  } = useQuery({
    queryKey: ['organization-security-list', organizationCode, scanType, selectedProjectId],
    enabled: Boolean(organizationCode) && hasSelectedProject,
    queryFn: () => getMngtSec(getApiClient(), {
      pathParams: {},
      query: {
        prjId: String(selectedProjectId),
        vulnType: scanTypeToVulnType[scanType],
      },
    }),
  });

  const branchOptions = useMemo(() => {
    const secList = (securityListResponse?.result?.secList ?? []) as SecurityListItem[];
    const mapped = [...new Set(
      secList
        .map((item) => (item.systemEnv ?? '').trim())
        .filter((value): value is string => Boolean(value)),
    )];

    if (selectedBranchFromQuery && !mapped.includes(selectedBranchFromQuery)) {
      return [selectedBranchFromQuery, ...mapped];
    }

    if (mapped.length > 0) {
      return mapped;
    }

    return ['dev'];
  }, [securityListResponse?.result?.secList, selectedBranchFromQuery]);

  const selectedBranch = selectedBranchFromQuery || branchOptions[0] || 'dev';

  const rows = useMemo<OrganizationSecurityRow[]>(() => {
    const normalized = normalizeSecurityExecutionList(securityListResponse, selectedBranch);
    const filteredByScan = normalized.filter((item) => toScanTypeFromApiVulnType(item.vulnType) === scanType);

    return filteredByScan.map((item) => ({
      id: item.secId || item.executionId,
      secId: item.secId || item.executionId,
      projectId: item.projectId,
      executionId: item.executionId,
      deployCode: item.deployCode,
      detectedAt: item.detectedAt,
      status: item.status,
      severityCounts: item.severity,
      pipelineBuildId: item.jenkinsId,
      branchName: selectedBranch || '-',
      repositoryName: item.projectName,
      systemEnv: item.systemEnv,
    }));
  }, [scanType, securityListResponse, selectedBranch]);

  const securityPipelineMap = useSecurityPipelineMap(
    rows.map((row) => ({
      projectId: row.projectId,
      buildId: row.pipelineBuildId,
      systemEnv: row.systemEnv,
    })),
    hasSelectedProject,
  );

  const rowsWithPipeline = useMemo(() => rows.map((row) => {
    const pipelineEntry = securityPipelineMap.get(
      buildSecurityPipelineMapKey(row.projectId, row.pipelineBuildId, row.systemEnv),
    );
    return {
      ...row,
      pipelineBuildId: pipelineEntry?.snapshot?.buildId ?? row.pipelineBuildId,
      pipelineDetail: pipelineEntry?.snapshot?.detail,
      isPipelineLoading: pipelineEntry?.isLoading,
    };
  }), [rows, securityPipelineMap]);

  const rowById = useMemo(() => {
    const map = new Map<string, OrganizationSecurityRow>();
    rowsWithPipeline.forEach((row) => {
      map.set(row.id, row);
    });
    return map;
  }, [rowsWithPipeline]);

  const overview = useMemo<SecurityOverviewItem[]>(() => {
    const empty = {
      critical: 0,
      veryHigh: 0,
      high: 0,
      medium: 0,
      low: 0,
      veryLow: 0,
    };

    const summed = rows.reduce((acc, row) => {
      severityLevels.forEach((level) => {
        acc[level] += row.severityCounts[level] ?? 0;
      });
      return acc;
    }, empty);

    return [
      { level: 'critical', label: t('severity.critical'), count: summed.critical, color: '#F5222D', shape: 'triangle' },
      { level: 'veryHigh', label: t('severity.veryHigh'), count: summed.veryHigh, color: '#FA541C', shape: 'triangle' },
      { level: 'high', label: t('severity.high'), count: summed.high, color: '#FA8C16', shape: 'triangle' },
      { level: 'medium', label: t('severity.medium'), count: summed.medium, color: '#FAAD14', shape: 'triangle' },
      { level: 'low', label: t('severity.low'), count: summed.low, color: '#FADB14', shape: 'circle' },
      { level: 'veryLow', label: t('severity.veryLow'), count: summed.veryLow, color: '#A0D911', shape: 'circle' },
    ];
  }, [rows, t]);

  const data = useMemo(() => ({
    title: scanType.toUpperCase(),
    showBranchSelect: false,
    showSearchInput: true,
    showRepositoryColumn: true,
    repositoryColumnTitle: t('table.repositoryName'),
    branchOptions,
    selectedBranch,
    activeScanType: scanType,
    overview,
    rows: rowsWithPipeline,
    emptyDescription: hasSelectedProject ? t('emptyDescription') : t('selectRepositoryDescription'),
    emptyPromptDescription: hasSelectedProject ? undefined : t('selectRepositoryPromptDescription'),
    emptyStateVariant: hasSelectedProject ? 'boxed' as const : 'repositoryPrompt' as const,
    errorMessage: isSecurityListError ? t('error') : undefined,
    isLoading: isSecurityListFetching && rowsWithPipeline.length === 0,
  }), [
    branchOptions,
    hasSelectedProject,
    isSecurityListError,
    isSecurityListFetching,
    overview,
    rowsWithPipeline,
    scanType,
    selectedBranch,
    t,
  ]);

  const actions = useMemo(
    () => createSecuritiesScreenActions({
      onBranchChange: async (branch) => {
        const nextQuery = new URLSearchParams(currentQueryString);
        if (branch) {
          nextQuery.set('branch', branch);
        } else {
          nextQuery.delete('branch');
        }

        const query = nextQuery.toString();
        router.replace(`/og/${encodeURIComponent(organizationCode)}/securities/${scanType}${query ? `?${query}` : ''}`, { scroll: false });
      },
      onScanTypeChange: async (nextScanType) => {
        const nextQuery = new URLSearchParams(currentQueryString);
        const query = nextQuery.toString();
        router.replace(`/og/${encodeURIComponent(organizationCode)}/securities/${nextScanType}${query ? `?${query}` : ''}`, { scroll: false });
      },
      onSelectExecution: async (executionId) => {
        const target = rowById.get(executionId);
        if (!target) {
          throw new Error(t('actionFailed'));
        }

        const numericProjectId = Number(target.projectId);
        if (!Number.isFinite(numericProjectId) || numericProjectId <= 0) {
          throw new Error(t('error'));
        }

        const routeInfo = await resolveRepoRouteInfoByProjectId(numericProjectId, organizationCode);
        const mainCode = routeInfo?.mainCode ?? '';
        const subCode = routeInfo?.subCode ?? '-';
        const repoCode = (routeInfo?.repoCode ?? target.repositoryName ?? '').trim();

        if (!mainCode || !repoCode) {
          throw new Error(t('error'));
        }

        router.push(buildSecurityExecutionPath({
          organizationCode,
          routeInfo: {
            mainCode,
            subCode,
            repoCode,
          },
          secId: target.secId,
          scanType,
          branchName: selectedBranch,
        }));
      },
      onRetry: async () => {
        await refetchSecurityList();
      },
    }),
    [
      currentQueryString,
      organizationCode,
      refetchSecurityList,
      rowById,
      router,
      scanType,
      selectedBranch,
      t,
    ],
  );

  const groupSearchActions = useMemo(
    () =>
      createGroupSearchActions({
        organizationCode,
        queryClient,
        navigate: (href) => {
          router.push(href);
        },
        onSelectProject: (project) => {
          const nextQuery = new URLSearchParams(currentQueryString);
          nextQuery.set('projectId', String(project.id));
          nextQuery.delete('branch');
          const query = nextQuery.toString();
          router.replace(`/og/${encodeURIComponent(organizationCode)}/securities/${scanType}${query ? `?${query}` : ''}`, { scroll: false });
        },
      }),
    [currentQueryString, organizationCode, queryClient, router, scanType],
  );

  if (!organizationCode) {
    return (
      <Flex justify="center" align="center" style={{ padding: '60px 0' }}>
        <Spin size="large" />
      </Flex>
    );
  }

  return (
    <SecuritiesScreen
      data={data}
      actions={actions}
      customSearchControl={(
        <OrganizationSastRepositorySearchControl
          actions={groupSearchActions}
        />
      )}
    />
  );
}
