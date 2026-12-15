'use client';

import { useCallback, useMemo } from 'react';
import { useParams, usePathname, useRouter, useSearchParams } from 'next/navigation';
import MRDetailScreen from '@/components/merge-requests/mr-detail-screen';
import type { ActivityObjectClickPayload } from '@/components/common/reviews/review-thread-list/types';
import { useRepoParams } from '@/hooks/useRepoParams';
import { resolveActivityObjectPath } from '@/lib/activity/navigation';
import {
  MR_DETAIL_TAB_QUERY_KEY,
  normalizeMrDetailTab,
  type MRTabKey,
} from '@/lib/merge-requests/mr-detail-tab';
import { createMRDetailPageActions } from './_actions/mr-detail.actions';

const toPositiveInt = (value?: string | null): number | undefined => {
  if (!value) {
    return undefined;
  }
  const matched = value.match(/\d+/);
  if (!matched) {
    return undefined;
  }
  const parsed = Number(matched[0]);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return undefined;
  }
  return Math.floor(parsed);
};

export default function MergeRequestDetailPage() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const searchParams = useSearchParams();
  const { organizationCode, projectId, mainCode, subCode, repoCode } = useRepoParams();
  const baseActions = useMemo(
    () => createMRDetailPageActions(),
    [],
  );
  const actions = useMemo(
    () => ({
      ...baseActions,
      onOpenBranch: (branchName: string) => {
        const trimmedBranchName = branchName.trim();
        if (!trimmedBranchName || trimmedBranchName === '-') {
          return;
        }

        const basePath = pathname.replace(/\/merge-requests\/[^/]+\/?$/, '');
        const nextQuery = new URLSearchParams();
        nextQuery.set('branch', trimmedBranchName);
        router.push(`${basePath}?${nextQuery.toString()}`);
      },
      onOpenCommit: (commitSha: string, branchName?: string) => {
        const trimmedCommitId = commitSha.trim();
        if (!trimmedCommitId || trimmedCommitId === '-') {
          return;
        }

        const basePath = pathname.replace(/\/merge-requests\/[^/]+\/?$/, '');
        const nextQuery = new URLSearchParams();
        if (branchName?.trim()) {
          nextQuery.set('branch', branchName.trim());
        }
        const query = nextQuery.toString();
        router.push(`${basePath}/commits/${encodeURIComponent(trimmedCommitId)}${query ? `?${query}` : ''}`);
      },
      onSelectCommit: ({ commitId }: { commitId: string; projectId?: number }) => {
        const trimmedCommitId = commitId.trim();
        if (!trimmedCommitId) {
          return;
        }
        const basePath = pathname.replace(/\/merge-requests\/[^/]+\/?$/, '');
        router.push(`${basePath}/commits/${encodeURIComponent(trimmedCommitId)}`);
      },
      onViewCommitFiles: ({
        commitId,
        branch,
      }: {
        commitId: string;
        branch?: string;
        projectId?: number;
      }) => {
        const trimmedCommitId = commitId.trim();
        if (!trimmedCommitId) {
          return;
        }

        const basePath = pathname.replace(/\/merge-requests\/[^/]+\/?$/, '');
        const nextQuery = new URLSearchParams();
        if (branch?.trim()) {
          nextQuery.set('branch', branch.trim());
        }
        nextQuery.set('sha', trimmedCommitId);
        router.push(`${basePath}?${nextQuery.toString()}`);
      },
      onSelectPipeline: (pipelineIid: string) => {
        const basePath = pathname.replace(/\/merge-requests\/[^/]+\/?$/, '');
        router.push(`${basePath}/pipelines/${encodeURIComponent(pipelineIid)}?branch=dev`);
      },
      onSelectJob: (pipelineIid: string, jobId: string) => {
        const basePath = pathname.replace(/\/merge-requests\/[^/]+\/?$/, '');
        router.push(`${basePath}/pipelines/${encodeURIComponent(pipelineIid)}/jobs/${encodeURIComponent(jobId)}/log`);
      },
      onViewSecurityResult: ({ scanType, branch, deployCode }: { scanType: string; branch: string; deployCode?: string }) => {
        const basePath = pathname.replace(/\/merge-requests\/[^/]+\/?$/, '');
        const nextQuery = new URLSearchParams();
        nextQuery.set('scanType', scanType);
        nextQuery.set('branch', branch);
        if (deployCode) {
          nextQuery.set('deployCode', deployCode);
        }
        router.push(`${basePath}/securities?${nextQuery.toString()}`);
      },
      onActivityObjectClick: async (payload: ActivityObjectClickPayload) => {
        const nextPath = await resolveActivityObjectPath({
          organizationCode,
          projectId: payload.projectId ?? projectId,
          taskId: payload.taskId,
          milestoneId: payload.milestoneId,
          token: payload.token,
          mrInfoSeq: payload.mrInfoSeq,
          branchName: payload.branchName,
        });

        if (!nextPath) {
          return;
        }

        router.push(nextPath);
      },
    }),
    [baseActions, organizationCode, pathname, projectId, router],
  );
  const mrId = params.mrId as string;
  const hasExplicitTab = searchParams.has(MR_DETAIL_TAB_QUERY_KEY);
  const activeTab = normalizeMrDetailTab(searchParams.get(MR_DETAIL_TAB_QUERY_KEY));
  const parsedRouteId = toPositiveInt(mrId);
  const requestIdFromQuery = toPositiveInt(searchParams.get('requestId'));
  const mrInfoSeqFromQuery = toPositiveInt(
    searchParams.get('mrInfoSeq') ?? searchParams.get('mrinfoseq'),
  );
  const resolvedRequestId = requestIdFromQuery ?? parsedRouteId ?? 0;
  const resolvedMrInfoSeq = mrInfoSeqFromQuery ?? parsedRouteId;
  const initialScrollTarget =
    !hasExplicitTab && searchParams.get('section') === 'activity' ? 'activity' : undefined;
  // TODO(debug-empty-state): 실페이지 QA 종료 후 debugEmpty 쿼리 파싱 제거.
  const debugEmptyState = searchParams.get('debugEmpty') === '1';
  const handleTabChange = useCallback((nextTab: MRTabKey) => {
    if (activeTab === nextTab) {
      return;
    }

    const nextSearchParams = new URLSearchParams(searchParams.toString());
    nextSearchParams.set(MR_DETAIL_TAB_QUERY_KEY, nextTab);
    if (nextTab !== 'overview') {
      nextSearchParams.delete('section');
    }

    const query = nextSearchParams.toString();
    router.push(query ? `${pathname}?${query}` : pathname);
  }, [activeTab, pathname, router, searchParams]);
  const loadPayload = useMemo(
    () => ({
      projectId: projectId > 0 ? projectId : undefined,
      requestId: resolvedRequestId,
      mrInfoSeq: resolvedMrInfoSeq,
      mainCode,
      subCode,
      repoCode,
      debugEmptyState,
    }),
    [
      debugEmptyState,
      mainCode,
      projectId,
      repoCode,
      resolvedMrInfoSeq,
      resolvedRequestId,
      subCode,
    ],
  );

  return (
    <MRDetailScreen
      actions={actions}
      loadPayload={loadPayload}
      activeTab={activeTab}
      onTabChange={handleTabChange}
      initialScrollTarget={initialScrollTarget}
    />
  );
}
