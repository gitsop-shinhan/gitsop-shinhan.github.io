'use client';

import { clientFeedback } from '@/i18n/client-feedback';
import { useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Flex, Spin } from 'antd';
import { useTranslations } from 'next-intl';
import SecurityExecutionScreen from '@/components/securities/security-execution-screen';
import { createSecurityExecutionScreenActions } from '@/components/securities/security-execution-screen/actions';
import { resolveSecurityCommentModalState } from '@/components/securities/security-execution-screen/security-comment-modal-state';
import type {
  SecurityExecutionScreenData,
  SecurityExecutionVulnerabilityDetail,
} from '@/components/securities/security-execution-screen/types';
import { useRepoParams } from '@/hooks/useRepoParams';
import {
  normalizeSecurityExecutionDetail,
  pickSecurityVulnerability,
} from '@/lib/normalizers/security';
import { downloadBlob } from '@/lib/utils/download-file';
import { resolveProfilesByUserIds } from '@/lib/utils/user-profile-avatar';
import {
  downloadSecurityVulnerabilityReport,
  getApiClient,
  getMngtSecSecId,
  postMngtSecSecId,
} from '@/services/apis';
import { fetchSecurityPipelineSnapshotByBuildId } from '@/services/security-pipeline';

const CHUNK_SIZE = 20;
const severityColors = {
  critical: 'var(--color-severity-critical)',
  veryHigh: 'var(--color-severity-very-high)',
  high: 'var(--color-severity-high)',
  medium: 'var(--color-severity-medium)',
  low: 'var(--color-severity-low)',
  veryLow: 'var(--color-severity-very-low)',
} as const;

const toDetailView = (
  value: ReturnType<typeof pickSecurityVulnerability>,
): SecurityExecutionVulnerabilityDetail | null => {
  if (!value) {
    return null;
  }

  return {
    vulnDataId: value.vulnDataId,
    title: value.title,
    detectedAt: value.detectedAt,
    severityText: value.severityText,
    id: value.vulnDataId,
    type: value.raw['유형'] || value.title,
    language: value.language,
    reference: value.raw['레퍼런스'] || '-',
    checkerType: value.checkerType,
    checkerKey: value.raw['체커 키'] || '-',
    checkerDescription: value.raw['체커 설명'] || '-',
    line: value.line,
    fileName: value.fileName,
    functionName: value.functionName,
    path: value.raw.경로 || '-',
    sourceCode: value.raw['소스 코드'] || '-',
    asFlag: value.raw['A.S'] || '-',
    issueComment: value.raw['이슈 의견'] || '-',
    issueStatus: value.raw['이슈 상태'] || '-',
    assignee: value.raw['이슈 담당자'] || '-',
  };
};

interface SecurityExecutionPageContentProps {
  secId: string;
}

export default function SecurityExecutionPageContent({ secId }: SecurityExecutionPageContentProps) {
  const t = useTranslations('repository.securityPage.detailPage');
  const tList = useTranslations('repository.securityPage');
  const searchParams = useSearchParams();
  const router = useRouter();
  const { basePath, organizationCode, projectId, isProjectIdResolving } = useRepoParams();

  const decodedSecId = decodeURIComponent(secId);
  const vulnDataId = searchParams.get('vulnDataId');
  const systemEnv = searchParams.get('branch') || undefined;
  const vulnType = searchParams.get('scanType') || searchParams.get('vulnType') || 'sast';
  const currentQueryString = searchParams.toString();
  const [visibleCount, setVisibleCount] = useState(CHUNK_SIZE);

  const {
    data: securityDetailResponse,
    refetch,
    isError,
    isFetching,
  } = useQuery({
    queryKey: ['security-execution-detail', projectId, decodedSecId, systemEnv, vulnType],
    enabled: projectId > 0,
    queryFn: () => getMngtSecSecId(getApiClient(), {
      pathParams: { secId: decodedSecId },
      query: {
        prjId: String(projectId), systemEnv, vulnType,
      },
    }),
  });

  const detail = useMemo(() => normalizeSecurityExecutionDetail(
    decodedSecId,
    securityDetailResponse,
  ), [decodedSecId, securityDetailResponse]);

  const systemEnvForPipeline = detail.systemEnv || undefined;
  const pipelineBuildId = detail.jenkinsId;

  const {
    data: securityPipelineSnapshot,
  } = useQuery({
    queryKey: ['security-pipeline-build', projectId, pipelineBuildId, systemEnvForPipeline],
    enabled: projectId > 0 && Boolean(pipelineBuildId),
    queryFn: () => fetchSecurityPipelineSnapshotByBuildId(projectId, pipelineBuildId ?? '', systemEnvForPipeline),
    retry: false,
  });

  const vulnerabilities = useMemo(() => detail.vulnerabilities.map((item) => ({
    vulnDataId: item.vulnDataId,
    detectedAt: item.detectedAt,
    severityText: item.severityText,
    title: item.title,
    checkerType: item.checkerType,
    fileName: item.fileName,
    functionName: item.functionName,
    language: item.language,
    line: item.line,
    tool: item.tool,
  })), [detail.vulnerabilities]);

  const selectedVulnerabilityRaw = useMemo(
    () => pickSecurityVulnerability(detail, vulnDataId),
    [detail, vulnDataId],
  );
  const selectedVulnerability = useMemo(
    () => toDetailView(selectedVulnerabilityRaw),
    [selectedVulnerabilityRaw],
  );

  useEffect(() => {
    setVisibleCount(CHUNK_SIZE);
  }, [decodedSecId, vulnDataId]);

  const visibleVulnerabilities = useMemo(() => (
    selectedVulnerability
      ? []
      : vulnerabilities.slice(0, visibleCount)
  ), [selectedVulnerability, vulnerabilities, visibleCount]);

  const hasMore = !selectedVulnerability && visibleCount < vulnerabilities.length;

  const invalidVulnerabilityId = Boolean(vulnDataId)
    && !selectedVulnerability
    && !isFetching
    && vulnerabilities.length > 0;

  const severityMeta = useMemo<SecurityExecutionScreenData['summary']['severityMeta']>(() => ([
    { level: 'critical', label: tList('severity.critical'), count: detail.severity.critical, color: severityColors.critical, shape: 'triangle' },
    { level: 'veryHigh', label: tList('severity.veryHigh'), count: detail.severity.veryHigh, color: severityColors.veryHigh, shape: 'triangle' },
    { level: 'high', label: tList('severity.high'), count: detail.severity.high, color: severityColors.high, shape: 'triangle' },
    { level: 'medium', label: tList('severity.medium'), count: detail.severity.medium, color: severityColors.medium, shape: 'triangle' },
    { level: 'low', label: tList('severity.low'), count: detail.severity.low, color: severityColors.low, shape: 'circle' },
    { level: 'veryLow', label: tList('severity.veryLow'), count: detail.severity.veryLow, color: severityColors.veryLow, shape: 'circle' },
  ]), [detail.severity, tList]);

  const data = useMemo(() => ({
    summary: {
      secId: detail.secId,
      executionId: detail.executionId,
      deployCode: detail.deployCode,
      detectedAt: detail.detectedAt,
      status: detail.status,
      approveCheck: detail.approveCheck,
      branchName: detail.branchName || '-',
      pipelineBuildId: securityPipelineSnapshot?.buildId ?? pipelineBuildId,
      pipelineStatus: securityPipelineSnapshot?.status,
      severityCounts: detail.severity,
      severityMeta,
      commentText: detail.commentText,
      commentAuthorUserId: detail.commentAuthorUserId,
      commentAuthorName: detail.commentAuthorName,
      commentAuthorProfile: detail.commentAuthorProfile,
    },
    vulnerabilities,
    visibleVulnerabilities,
    selectedVulnerability,
    hasMore,
    isLoading: isFetching && vulnerabilities.length === 0 && !selectedVulnerability,
    isLoadingMore: false,
    errorMessage: projectId <= 0
      ? tList('projectIdMissing')
      : invalidVulnerabilityId
        ? t('vulnerabilityNotFound')
        : isError
          ? t('error')
          : undefined,
    emptyDescription: t('emptyDescription'),
  }), [
    detail,
    hasMore,
    invalidVulnerabilityId,
    isError,
    isFetching,
    projectId,
    securityPipelineSnapshot?.buildId,
    securityPipelineSnapshot?.status,
    pipelineBuildId,
    selectedVulnerability,
    severityMeta,
    t,
    tList,
    visibleVulnerabilities,
    vulnerabilities,
  ]);

  const actions = useMemo(
    () => createSecurityExecutionScreenActions({
      onBack: async () => {
        const nextQuery = new URLSearchParams(currentQueryString);
        nextQuery.delete('projectId');
        nextQuery.delete('prjId');
        nextQuery.delete('gitType');

        if (nextQuery.has('vulnDataId')) {
          nextQuery.delete('vulnDataId');
          const query = nextQuery.toString();
          router.replace(`${basePath}/securities/${encodeURIComponent(decodedSecId)}${query ? `?${query}` : ''}`);
          return;
        }

        const query = nextQuery.toString();
        router.push(`${basePath}/securities${query ? `?${query}` : ''}`);
      },
      onSelectVulnerability: async (nextVulnDataId) => {
        const nextQuery = new URLSearchParams(currentQueryString);
        nextQuery.delete('projectId');
        nextQuery.delete('prjId');
        nextQuery.delete('gitType');
        nextQuery.set('vulnDataId', nextVulnDataId);
        const query = nextQuery.toString();
        router.push(`${basePath}/securities/${encodeURIComponent(decodedSecId)}${query ? `?${query}` : ''}`);
      },
      onOpenPipeline: async () => {
        if (!pipelineBuildId) {
          return;
        }

        const nextQuery = new URLSearchParams(currentQueryString);
        nextQuery.delete('projectId');
        nextQuery.delete('prjId');
        nextQuery.delete('gitType');
        if (detail.branchName) {
          nextQuery.set('branch', detail.branchName);
        }
        if (systemEnvForPipeline) {
          nextQuery.set('systemEnv', systemEnvForPipeline);
        } else {
          nextQuery.delete('systemEnv');
        }
        const query = nextQuery.toString();
        router.push(
          `${basePath}/securities/${encodeURIComponent(decodedSecId)}/pipelines/${encodeURIComponent(pipelineBuildId)}${query ? `?${query}` : ''}`,
        );
      },
      onDownload: async () => {
        const downloadVulnId = detail.vulnId?.trim();
        if (!downloadVulnId) {
          throw new Error(clientFeedback('download'));
        }

        try {
          const response = await downloadSecurityVulnerabilityReport(getApiClient(), downloadVulnId);
          const blob = response.data instanceof Blob
            ? response.data
            : new Blob([response.data]);

          downloadBlob({
            blob,
            filename: `security-execution-${decodedSecId}.csv`,
          });
        } catch {
          throw new Error(clientFeedback('download'));
        }
      },
      onLoadCommentState: async () => {
        if (projectId <= 0) {
          throw new Error(tList('projectIdMissing'));
        }

        const latestResponse = await getMngtSecSecId(getApiClient(), {
          pathParams: { secId: decodedSecId },
          query: {
            prjId: String(projectId), systemEnv, vulnType,
          },
        });
        const latestDetail = normalizeSecurityExecutionDetail(
          decodedSecId,
          latestResponse,
        );
        const shouldLoadReadonlyAuthor = latestDetail.approveCheck !== false;
        const commentAuthorUserId = shouldLoadReadonlyAuthor
          ? latestDetail.commentAuthorUserId?.trim()
          : '';
        const resolvedProfilesById = shouldLoadReadonlyAuthor && commentAuthorUserId
          ? await resolveProfilesByUserIds([commentAuthorUserId])
          : new Map();
        const resolvedProfile = commentAuthorUserId
          ? resolvedProfilesById.get(commentAuthorUserId)
          : undefined;
        return resolveSecurityCommentModalState({
          approveCheck: latestDetail.approveCheck,
          comment: latestDetail.commentText,
          commentAuthorUserId,
          commentAuthorName: resolvedProfile?.userNm ?? latestDetail.commentAuthorName,
          commentAuthorProfile: resolvedProfile?.avatarUrl ?? latestDetail.commentAuthorProfile,
        });
      },
      onSubmitComment: async ({ comment }) => {
        const trimmedComment = comment.trim();
        if (!trimmedComment || projectId <= 0) {
          return;
        }

        await postMngtSecSecId(getApiClient(), {
          pathParams: { secId: decodedSecId },
          query: {
            prjId: String(projectId),
            vulnType: detail.vulnType,
            gitType: organizationCode,
            ...(detail.systemEnv ? { systemEnv: detail.systemEnv } : {}),
          },
          body: {
            comment: trimmedComment,
            approveCheck: true,
          },
        });

        await refetch();
      },
      onLoadMore: async () => {
        setVisibleCount((prev) => Math.min(prev + CHUNK_SIZE, vulnerabilities.length));
      },
      onRetry: async () => {
        await refetch();
      },
    }),
    [
      basePath,
      currentQueryString,
      decodedSecId,
      detail.branchName,
      detail.systemEnv,
      detail.vulnId,
      detail.vulnType,
      organizationCode,
      pipelineBuildId,
      projectId,
      refetch,
      router,
      systemEnvForPipeline,
      systemEnv,
      vulnType,
      tList,
      vulnerabilities.length,
    ],
  );

  if (isProjectIdResolving) {
    return (
      <Flex justify="center" align="center" style={{ padding: '60px 0' }}>
        <Spin size="large" />
      </Flex>
    );
  }

  return <SecurityExecutionScreen data={data} actions={actions} />;
}
