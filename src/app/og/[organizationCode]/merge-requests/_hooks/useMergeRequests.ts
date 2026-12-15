import { useCallback, useEffect, useMemo, useState } from 'react';
import { useQueries, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useParams, useSearchParams } from 'next/navigation';
import { parseAsInteger, parseAsStringLiteral, useQueryStates } from 'nuqs';
import {
  MR_LIST_TAB_KEYS,
  MR_RANGE_KEYS,
  MY_MR_TAB_KEYS,
  type MyMRTabKey,
  type MRListTabKey,
  type MRRangeKey,
} from '@/components/merge-requests/organization-merge-requests-screen/types';
import type { MergeRequestState } from '@/types/merge-request';
import type { MRTableRow } from '@/types/merge-request';
import type { ListMRItemData } from '@/types/merge-request';
import {
  getApiClient,
  getGitMergeRequests,
  getGitProjectProjectIdMergeRequestsRequestIdCheck,
  getGitMergeRequestsRequestIdNoti,
  getGitMergeRequestsUsers,
  getGitMergeRequestsRequestIdApprover,
  getGitProjectsMergeReviewsCnt,
  getBuildPipelineProjectId,
  getMngtSec,
  postGitProjectsMergeRequestsRequestIdApprove,
} from '@/services/apis';
import { MR_APPROVE_STATUS, MR_STATUS } from '@/lib/constants/mr-status';
import { useAuth } from '@/lib/providers/auth-provider';
import {
  getCurrentUserIdentityFromAuthUser,
} from '@/lib/auth/user-identity';
import { getRelativeTime } from '@/lib/utils/date';
import {
  formatApprovalProgress,
  getApprovedApproverCount,
  getApproverInfo,
  getRequestedApproverCount,
  hasCurrentUserApproved,
  isPendingApprovalByCounts,
} from '@/lib/utils/merge-request-dashboard';
import { isRinoSecEnabled } from '@/lib/utils/merge-request-plugins';
import {
  resolveMrApprovalsSatisfied,
  resolveMrMergeEligibility,
} from '@/lib/merge-requests/mr-merge-eligibility';
import {
  resolveApprovalStatus,
  shouldIncludeApprovalNeededItem,
  toApprovalStatus,
} from '@/lib/merge-requests/mr-approval-status';
import { resolveMrSecurityResolutionFromResponse } from '@/lib/merge-requests/mr-security-resolution';
import type { PipelineStatus } from '@/types/merge-request';
import { buildOrganizationQueryKey } from '@/lib/cache/organization-query';
import {
  filterTableMRRows,
  parseTableMRUpdatedAtSortState,
  sortTableMRRowsByUpdatedAt,
  toggleTableMRUpdatedAtSortState,
  type SortableMRTableRow,
  type TableMRFilters,
} from '@/lib/merge-requests/table-mr-controls';
import {
  resolveProfilesByUserNames,
  getAvatarUrlByUserNameFromResolvedProfiles,
  type ResolvedProfileEntry,
} from '@/lib/utils/user-profile-avatar';

const EMPTY_CANDIDATE_IDS: string[] = [];
const MR_LIST_PAGE_SIZE = 5;
const MR_LIST_FETCH_PER_PAGE = 9999;
const MR_LIST_FETCH_MAX_PAGES = 100;

// ---------------------------------------------------------------------------
// API → ListMRItemData 변환
// ---------------------------------------------------------------------------

function toMrState(mrStatus?: string): MergeRequestState {
  switch (mrStatus) {
    case MR_STATUS.OPEN: return 'open';
    case MR_STATUS.CLOSED: return 'closed';
    case MR_STATUS.MERGED: return 'merged';
    default: return 'open';
  }
}

interface MrInfoItem {
  mrInfoSeq?: number;
  mergeRequestIid?: string;
  prjId?: string;
  prjNm?: string;
  mrTitle?: string;
  mrStatus?: string;
  approveStatus?: string;
  sourceBranchNm?: string;
  targetBranchNm?: string;
  requestDttm?: string;
  requester?: { userNm?: string };
  pmsInfo?: { issuId?: string };
  pluginsInfo?: Record<string, { use?: boolean; data?: unknown } | boolean | null | undefined>;
}

interface MrInfoSeqTarget {
  mrInfoSeq: number;
}

interface MrMergeCheckTarget extends MrInfoSeqTarget {
  prjId: string;
  sourceBranchNm?: string;
  targetBranchNm?: string;
}

interface MrListPaginationInfo {
  currentPageNo?: number;
  recordCountPerPage?: number;
  totalRecordCount?: number;
  totalPageCount?: number;
  lastRecordIndex?: number;
}

function normalizeToListItem(item: MrInfoItem, tCommon: (key: string, params?: Record<string, number>) => string): ListMRItemData {
  return {
    id: item.mrInfoSeq ?? 0,
    title: item.mrTitle ?? '',
    mrStatus: toMrState(item.mrStatus),
    projectName: item.prjNm ?? '',
    sourceBranch: item.sourceBranchNm ?? '',
    targetBranch: item.targetBranchNm ?? '',
    approvalStatus: toApprovalStatus(item.approveStatus),
    updatedAt: getRelativeTime(item.requestDttm ?? '', tCommon),
  };
}

function getMrListItemIdentity(item: MrInfoItem) {
  return [
    item.mrInfoSeq ?? '',
    item.mergeRequestIid ?? '',
    item.prjId ?? '',
    item.requestDttm ?? '',
  ].join(':');
}

function normalizeTargetBranchName(branchName?: string | null) {
  return branchName?.trim().toLowerCase() ?? '';
}

function filterMrInfoItemsByTargetBranches<T extends { targetBranchNm?: string }>(
  items: T[],
  targetBranches: ReadonlySet<string>,
) {
  if (targetBranches.size === 0) {
    return items;
  }

  return items.filter((item) => targetBranches.has(normalizeTargetBranchName(item.targetBranchNm)));
}

function toMrInfoSeqTarget(item: MrInfoItem): MrInfoSeqTarget | null {
  return typeof item.mrInfoSeq === 'number' && item.mrInfoSeq > 0
    ? { mrInfoSeq: item.mrInfoSeq }
    : null;
}

function toMrMergeCheckTarget(item: MrInfoItem): MrMergeCheckTarget | null {
  return typeof item.mrInfoSeq === 'number'
    && item.mrInfoSeq > 0
    && typeof item.prjId === 'string'
    && item.prjId.trim().length > 0
    ? {
        mrInfoSeq: item.mrInfoSeq,
        prjId: item.prjId,
        sourceBranchNm: item.sourceBranchNm,
        targetBranchNm: item.targetBranchNm,
      }
    : null;
}

async function fetchAllMrListInfoItems(range: MRRangeKey) {
  const client = getApiClient();
  const items: MrInfoItem[] = [];
  const seen = new Set<string>();
  let page = 1;
  let totalCount: number | undefined;

  while (page <= MR_LIST_FETCH_MAX_PAGES) {
    const response = await getGitMergeRequestsUsers(client, {
      pathParams: {},
      query: { page: String(page), perPage: String(MR_LIST_FETCH_PER_PAGE), range },
    });

    const pageItems = (response?.result?.mrInfoList ?? []) as MrInfoItem[];
    const paginationInfo = response?.result?.paginationInfo as MrListPaginationInfo | undefined;

    if (typeof paginationInfo?.totalRecordCount === 'number' && paginationInfo.totalRecordCount >= 0) {
      totalCount = paginationInfo.totalRecordCount;
    }

    pageItems.forEach((item) => {
      const identity = getMrListItemIdentity(item);
      if (seen.has(identity)) {
        return;
      }

      seen.add(identity);
      items.push(item);
    });

    const currentPageNo = paginationInfo?.currentPageNo ?? page;
    const totalPageCount = paginationInfo?.totalPageCount;
    const recordCountPerPage = paginationInfo?.recordCountPerPage;
    const lastRecordIndex = paginationInfo?.lastRecordIndex;

    const isEmptyPage = pageItems.length === 0;
    const reachedTotalCount = typeof totalCount === 'number' && items.length >= totalCount;
    const reachedLastRecord = typeof totalCount === 'number'
      && typeof lastRecordIndex === 'number'
      && lastRecordIndex >= totalCount;
    const reachedLastPage = typeof totalPageCount === 'number' && currentPageNo >= totalPageCount;

    if (isEmptyPage || reachedTotalCount || reachedLastRecord || reachedLastPage) {
      break;
    }

    const effectivePageSize = typeof recordCountPerPage === 'number' && recordCountPerPage > 0
      ? recordCountPerPage
      : MR_LIST_FETCH_PER_PAGE;
    const mayHaveMoreByPageSize = pageItems.length >= effectivePageSize;
    const hasReliablePagination = typeof totalCount === 'number' || typeof totalPageCount === 'number';

    if (!hasReliablePagination && !mayHaveMoreByPageSize) {
      break;
    }

    page = Math.max(page + 1, currentPageNo + 1);
  }

  return items;
}

// ---------------------------------------------------------------------------
// API → MRTableRow 변환
// ---------------------------------------------------------------------------

function normalizeToTableRow(item: MrInfoItem, tCommon: (key: string, params?: Record<string, number>) => string): MRTableRow {
  const seq = item.mrInfoSeq ?? 0;
  return {
    key: String(seq),
    id: seq,
    mrIid: item.mergeRequestIid ?? '',
    title: item.mrTitle ?? '',
    issueKey: item.pmsInfo?.issuId ?? undefined,
    sourceBranch: item.sourceBranchNm ?? undefined,
    createdAt: getRelativeTime(item.requestDttm ?? '', tCommon),
    updatedAt: getRelativeTime(item.requestDttm ?? '', tCommon),
    projectName: item.prjNm ?? '',
    author: item.requester?.userNm ?? '',
    reviewers: [],
    mrState: toMrState(item.mrStatus),
    approvalStatus: toApprovalStatus(item.approveStatus),
    isJikirinoEnabled: isRinoSecEnabled(item.pluginsInfo),
  };
}

function toTimestamp(value?: string | null) {
  if (!value) {
    return 0;
  }

  const directParsed = Date.parse(value);
  if (Number.isFinite(directParsed)) {
    return directParsed;
  }

  const normalized = value.includes(' ') ? value.replace(' ', 'T') : value;
  const normalizedParsed = Date.parse(normalized);
  return Number.isFinite(normalizedParsed) ? normalizedParsed : 0;
}

// 파이프라인 응답의 개별 항목 (SDK 타입에 ref가 없으므로 확장)
interface PipelineItem {
  ref?: string;
  status?: string;
  id?: string | number;
  // Jenkins 형식
  builds?: { result?: string; inProgress?: boolean }[];
}

function toPipelineStatus(pipeline: PipelineItem): PipelineStatus {
  // GitLab-runner 형식: status 직접 사용
  const statusMap: Record<string, PipelineStatus> = {
    success: 'passed',
    failed: 'failed',
    running: 'running',
    canceled: 'canceled',
    pending: 'pending',
    manual: 'manual',
  };
  if (pipeline.status && pipeline.status in statusMap) {
    return statusMap[pipeline.status];
  }

  // Jenkins 형식: builds[0].result / inProgress
  const build = pipeline.builds?.[0];
  if (!build) return 'no_pipeline';
  if (build.inProgress) return 'running';
  switch (build.result) {
    case 'SUCCESS': return 'passed';
    case 'FAILURE': return 'failed';
    case 'ABORTED': return 'canceled';
    default: return 'no_pipeline';
  }
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

type UseMergeRequestsOptions = {
  targetBranches?: readonly string[];
};

export function useMergeRequests(options: UseMergeRequestsOptions = {}) {
  const tCommon = useTranslations('common');
  const { organizationCode = '' } = useParams<{ organizationCode?: string }>();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const currentUserIdentity = useMemo(
    () => getCurrentUserIdentityFromAuthUser((user ?? null) as Record<string, unknown> | null),
    [user],
  );
  const currentUserCandidateIds = currentUserIdentity?.candidateIds ?? EMPTY_CANDIDATE_IDS;
  const targetBranchFilterSet = useMemo(
    () => new Set((options.targetBranches ?? []).map((branch) => normalizeTargetBranchName(branch)).filter(Boolean)),
    [options.targetBranches],
  );
  const searchParams = useSearchParams();
  const [{ myTab: myMRTab, listTab: mrListTab, range, listPage: rawMrListPage }, setTabQuery] = useQueryStates({
    myTab: parseAsStringLiteral(MY_MR_TAB_KEYS).withDefault('mergeable').withOptions({
      clearOnDefault: false,
    }),
    listTab: parseAsStringLiteral(MR_LIST_TAB_KEYS).withDefault('open').withOptions({
      clearOnDefault: false,
    }),
    range: parseAsStringLiteral(MR_RANGE_KEYS).withDefault('1m').withOptions({
      clearOnDefault: false,
    }),
    listPage: parseAsInteger.withDefault(1),
  });
  const hasMyTabQuery = searchParams.has('myTab');
  const hasListTabQuery = searchParams.has('listTab');
  const hasRangeQuery = searchParams.has('range');

  useEffect(() => {
    if (hasMyTabQuery && hasListTabQuery && hasRangeQuery) return;

    const nextQuery: Partial<{ myTab: MyMRTabKey; listTab: MRListTabKey; range: MRRangeKey }> = {};
    if (!hasMyTabQuery) {
      nextQuery.myTab = myMRTab;
    }
    if (!hasListTabQuery) {
      nextQuery.listTab = mrListTab;
    }
    if (!hasRangeQuery) {
      nextQuery.range = range;
    }

    void setTabQuery(nextQuery, { history: 'replace' });
  }, [hasListTabQuery, hasMyTabQuery, hasRangeQuery, mrListTab, myMRTab, range, setTabQuery]);

  // 나의 MR 원천 조회 기준
  // - searcher=requester
  // - range=선택값 (기본 1m)
  const { data: requesterResponse, isLoading: requesterLoading } = useQuery({
    queryKey: buildOrganizationQueryKey(organizationCode, 'myMRList', 'requester', range),
    queryFn: () =>
      getGitMergeRequests(getApiClient(), {
        pathParams: {},
        query: { searcher: 'requester', page: '1', perPage: '9999', range },
      }),
    staleTime: 0,
  });

  // 승인 필요 원천 조회 기준
  // - searcher=reviewer
  // - mrStatus=O
  // - approveStatus=R
  // - range=선택값 (기본 1m)
  const { data: reviewerResponse, isLoading: reviewerLoading } = useQuery({
    queryKey: buildOrganizationQueryKey(organizationCode, 'myMRList', 'reviewer', range),
    queryFn: () =>
      getGitMergeRequests(getApiClient(), {
        pathParams: {},
        query: {
          searcher: 'reviewer',
          mrStatus: MR_STATUS.OPEN,
          approveStatus: MR_APPROVE_STATUS.REQUEST,
          page: '1',
          perPage: '9999',
          range,
        },
      }),
    staleTime: 0,
  });

  const requesterMrInfoList = useMemo(() => (
    filterMrInfoItemsByTargetBranches(
      (requesterResponse?.result?.mrInfoList ?? []) as MrInfoItem[],
      targetBranchFilterSet,
    )
  ), [requesterResponse, targetBranchFilterSet]);

  const rejectedList = useMemo(
    () => requesterMrInfoList
      .filter((item) => item.approveStatus === MR_APPROVE_STATUS.REJECTED)
      .map((item) => normalizeToListItem(item, tCommon)),
    [requesterMrInfoList, tCommon],
  );

  const requesterOpenMrInfoList = useMemo(
    () => requesterMrInfoList.filter((item) => item.mrStatus === MR_STATUS.OPEN),
    [requesterMrInfoList],
  );

  const pendingApprovalTargets = useMemo(
    () => requesterOpenMrInfoList.flatMap((item) => {
      const target = toMrInfoSeqTarget(item);
      return target ? [target] : [];
    }),
    [requesterOpenMrInfoList],
  );

  const pendingApprovalApproverQueries = useQueries({
    queries: pendingApprovalTargets.map((item) => ({
      queryKey: buildOrganizationQueryKey(organizationCode, 'mrApprover', item.mrInfoSeq),
      // 승인 대기 상세 판정 조회 기준
      // - requester 원천 데이터 중 open MR
      // - 승인 요청자 수 / 승인 완료자 수를 계산
      queryFn: () =>
        getGitMergeRequestsRequestIdApprover(getApiClient(), {
          pathParams: { requestId: item.mrInfoSeq },
        }),
      staleTime: 0,
    })),
  });

  const pendingApprovalApproverLoading = pendingApprovalApproverQueries.some((query) => query.isLoading);

  const pendingApprovalApproverInfoBySeq = useMemo(
    () => new Map(
      pendingApprovalTargets.map((item, index) => [
        item.mrInfoSeq,
        getApproverInfo(pendingApprovalApproverQueries[index]?.data),
      ]),
    ),
    [pendingApprovalApproverQueries, pendingApprovalTargets],
  );

  const pendingApprovalList = useMemo(
    () => requesterOpenMrInfoList.flatMap((item) => {
      const approverInfo =
        typeof item.mrInfoSeq === 'number' ? pendingApprovalApproverInfoBySeq.get(item.mrInfoSeq) : undefined;
      const fallbackPending = item.approveStatus === MR_APPROVE_STATUS.REQUEST;

      if (!approverInfo) {
        if (!fallbackPending) {
          return [];
        }
        return [normalizeToListItem(item, tCommon)];
      }

      const requestedApproverCount = getRequestedApproverCount(approverInfo);
      const approvedApproverCount = getApprovedApproverCount(approverInfo);
      if (!isPendingApprovalByCounts(requestedApproverCount, approvedApproverCount)) {
        return [];
      }

      return [{
        ...normalizeToListItem(item, tCommon),
        approvalProgress: formatApprovalProgress(approverInfo),
      }];
    }),
    [pendingApprovalApproverInfoBySeq, requesterOpenMrInfoList, tCommon],
  );

  const mergeableCandidateMrInfoList = requesterOpenMrInfoList;

  const mergeableCheckTargets = useMemo(
    () => mergeableCandidateMrInfoList.flatMap((item) => {
      const target = toMrMergeCheckTarget(item);
      return target ? [target] : [];
    }),
    [mergeableCandidateMrInfoList],
  );

  const mergeableCheckQueries = useQueries({
    queries: mergeableCheckTargets.map((item) => ({
      queryKey: buildOrganizationQueryKey(organizationCode, 'mrMergeCheck', item.prjId, item.mrInfoSeq),
      // 병합 가능 상세 판정 조회 기준
      // - open + approved 후보군에서
      // - rebase / conflict 상태를 추가 판정
      queryFn: () =>
        getGitProjectProjectIdMergeRequestsRequestIdCheck(getApiClient(), {
          pathParams: { projectId: Number(item.prjId), requestId: item.mrInfoSeq },
          query: {
            sourceBranch: item.sourceBranchNm ?? undefined,
            targetBranch: item.targetBranchNm ?? undefined,
          },
        }),
      staleTime: 0,
    })),
  });

  const mergeableCheckLoading = mergeableCheckQueries.some((query) => query.isLoading);

  const mergeableCheckBySeq = useMemo(
    () => new Map(
      mergeableCheckTargets.map((item, index) => [
        item.mrInfoSeq,
        mergeableCheckQueries[index]?.data?.result?.mr,
      ]),
    ),
    [mergeableCheckQueries, mergeableCheckTargets],
  );

  const mergeableCandidateMrInfoBySeq = useMemo(
    () => new Map(
      mergeableCandidateMrInfoList
        .filter((item): item is MrInfoItem & { mrInfoSeq: number } => typeof item.mrInfoSeq === 'number')
        .map((item) => [item.mrInfoSeq, item]),
    ),
    [mergeableCandidateMrInfoList],
  );

  const mergeableSecurityTargets = useMemo(
    () => mergeableCheckTargets.filter((item) => {
      const mrInfoItem = mergeableCandidateMrInfoBySeq.get(item.mrInfoSeq);
      return isRinoSecEnabled(mrInfoItem?.pluginsInfo);
    }),
    [mergeableCandidateMrInfoBySeq, mergeableCheckTargets],
  );

  const mergeableSecurityQueries = useQueries({
    queries: mergeableSecurityTargets.map((item) => ({
      queryKey: buildOrganizationQueryKey(organizationCode, 'mrMergeSecurity', item.prjId, item.mrInfoSeq),
      queryFn: () =>
        getMngtSec(getApiClient(), {
          pathParams: {},
          query: {
            prjId: item.prjId,
            deployCode: String(item.mrInfoSeq),
          },
        }),
      staleTime: 0,
    })),
  });

  const mergeableSecurityLoading = mergeableSecurityQueries.some((query) => query.isLoading);

  const mergeableSecurityAllowedBySeq = useMemo(
    () => new Map(
      mergeableSecurityTargets.map((item, index) => [
        item.mrInfoSeq,
        resolveMrSecurityResolutionFromResponse(mergeableSecurityQueries[index]?.data).mergeAllowed === true,
      ]),
    ),
    [mergeableSecurityQueries, mergeableSecurityTargets],
  );

  const mergeableList = useMemo(
    () => mergeableCandidateMrInfoList
      .filter((item) => {
        const mergeCheck =
          typeof item.mrInfoSeq === 'number' ? mergeableCheckBySeq.get(item.mrInfoSeq) : undefined;
        const approverInfo =
          typeof item.mrInfoSeq === 'number' ? pendingApprovalApproverInfoBySeq.get(item.mrInfoSeq) : undefined;
        const isSecurityMergeApproved = !isRinoSecEnabled(item.pluginsInfo)
          || (typeof item.mrInfoSeq === 'number' && mergeableSecurityAllowedBySeq.get(item.mrInfoSeq) === true);

        return resolveMrMergeEligibility({
          approvalsSatisfied: resolveMrApprovalsSatisfied({
            approveStatus: item.approveStatus,
            approverInfo,
          }),
          approveStatus: item.approveStatus,
          canCurrentUserMerge: currentUserCandidateIds.length > 0,
          isSecurityMergeApproved,
          mergeCheck,
        }).isCountedAsMergeable;
      })
      .map((item) => normalizeToListItem(item, tCommon)),
    [
      currentUserCandidateIds.length,
      mergeableCandidateMrInfoList,
      mergeableCheckBySeq,
      mergeableSecurityAllowedBySeq,
      pendingApprovalApproverInfoBySeq,
      tCommon,
    ],
  );

  const approvalNeededMrInfoList = useMemo(() => (
    filterMrInfoItemsByTargetBranches(
      (reviewerResponse?.result?.mrInfoList ?? []) as MrInfoItem[],
      targetBranchFilterSet,
    )
  ), [reviewerResponse, targetBranchFilterSet]);

  const approvalNeededTargets = useMemo(
    () => approvalNeededMrInfoList.flatMap((item) => {
      const target = toMrInfoSeqTarget(item);
      return target ? [target] : [];
    }),
    [approvalNeededMrInfoList],
  );

  const approvalNeededApproverQueries = useQueries({
    queries: approvalNeededTargets.map((item) => ({
      queryKey: buildOrganizationQueryKey(organizationCode, 'mrApprover', item.mrInfoSeq),
      // 승인 필요 상세 판정 조회 기준
      // - reviewer + open + request 후보군에서
      // - 현재 사용자가 이미 승인했는지 확인
      queryFn: () =>
        getGitMergeRequestsRequestIdApprover(getApiClient(), {
          pathParams: { requestId: item.mrInfoSeq },
        }),
      staleTime: 0,
    })),
  });

  const approvalNeededApproverLoading = approvalNeededApproverQueries.some((query) => query.isLoading);

  const approvalNeededApproverInfoBySeq = useMemo(
    () => new Map(
      approvalNeededTargets.map((item, index) => [
        item.mrInfoSeq,
        getApproverInfo(approvalNeededApproverQueries[index]?.data),
      ]),
    ),
    [approvalNeededApproverQueries, approvalNeededTargets],
  );

  const approvalNeededList = useMemo(
    () => approvalNeededMrInfoList.flatMap((item) => {
      const approverInfo =
        typeof item.mrInfoSeq === 'number' ? approvalNeededApproverInfoBySeq.get(item.mrInfoSeq) : undefined;
      const currentUserHasApproved = hasCurrentUserApproved(currentUserCandidateIds, approverInfo);

      if (!shouldIncludeApprovalNeededItem({
        approveStatus: item.approveStatus,
        approverInfo,
        currentUserHasApproved,
      })) {
        return [];
      }

      return [{
        ...normalizeToListItem(item, tCommon),
        approvalProgress: approverInfo
          ? formatApprovalProgress(approverInfo)
          : undefined,
      }];
    }),
    [approvalNeededApproverInfoBySeq, approvalNeededMrInfoList, currentUserCandidateIds, tCommon],
  );

  const myMRLoading =
    myMRTab === 'approvalNeeded'
      ? reviewerLoading || approvalNeededApproverLoading
      : myMRTab === 'pendingApproval'
        ? requesterLoading || pendingApprovalApproverLoading
        : myMRTab === 'mergeable'
          ? requesterLoading || pendingApprovalApproverLoading || mergeableCheckLoading || mergeableSecurityLoading
          : requesterLoading;

  const myMRCounts = {
    rejected: rejectedList.length,
    pendingApproval: pendingApprovalList.length,
    mergeable: mergeableList.length,
    approvalNeeded: approvalNeededList.length,
  };

  const myMRList = useMemo(() => {
    switch (myMRTab) {
      case 'rejected': return rejectedList;
      case 'pendingApproval': return pendingApprovalList;
      case 'mergeable': return mergeableList;
      case 'approvalNeeded': return approvalNeededList;
      default: return rejectedList;
    }
  }, [myMRTab, rejectedList, pendingApprovalList, mergeableList, approvalNeededList]);

  // -------------------------------------------------------------------------
  // MR 목록 테이블: 전체 MR 조회 (searcher 없이)
  // -------------------------------------------------------------------------

  const { data: allMrListInfoItems = [], isLoading: mrListLoading } = useQuery({
    queryKey: buildOrganizationQueryKey(organizationCode, 'mrList', 'all', range),
    queryFn: () => fetchAllMrListInfoItems(range),
    staleTime: 0,
  });

  const mrListInfoItems = useMemo(() => (
    filterMrInfoItemsByTargetBranches(allMrListInfoItems, targetBranchFilterSet)
  ), [allMrListInfoItems, targetBranchFilterSet]);

  // base rows 변환
  const mrListBaseRows: SortableMRTableRow[] = useMemo(
    () => mrListInfoItems.map((item) => ({
      ...normalizeToTableRow(item, tCommon),
      updatedAtTimestamp: toTimestamp(item.requestDttm),
    })),
    [mrListInfoItems, tCommon],
  );

  const mrListPage = Math.max(1, rawMrListPage);

  // mrInfoSeq → MrInfoItem lookup map (enrichment에서 원본 아이템 조회용)
  const mrInfoItemMap = useMemo(() => {
    const map = new Map<number, MrInfoItem>();
    mrListInfoItems.forEach((item) => {
      if (item.mrInfoSeq) map.set(item.mrInfoSeq, item);
    });
    return map;
  }, [mrListInfoItems]);

  // 탭 카운트: base rows 기반 (enrichment 전 데이터로 계산)
  const mrListCounts = useMemo(() => {
    const counts = { open: 0, merged: 0, closed: 0, draft: 0, all: mrListBaseRows.length };
    mrListBaseRows.forEach((mr) => {
      const key = mr.mrState as keyof typeof counts;
      if (key in counts) counts[key]++;
    });
    return counts;
  }, [mrListBaseRows]);

  // 검색 키워드
  const [searchKeyword, setSearchKeyword] = useState('');
  const [updatedAtSortState, setUpdatedAtSortState] = useState(() => parseTableMRUpdatedAtSortState(null));
  const [tableFilters, setTableFilters] = useState<TableMRFilters>({
    author: [],
    approvalStatus: [],
  });

  // 필터링: base rows 기반 (탭 + 검색)
  const searchedTableData = useMemo(() => {
    let result = mrListBaseRows;
    if (mrListTab !== 'all') {
      result = result.filter((mr) => mr.mrState === mrListTab);
    }
    if (searchKeyword) {
      const keyword = searchKeyword.toLowerCase();
      result = result.filter((item) =>
        item.title.toLowerCase().includes(keyword) ||
        item.mrIid.toLowerCase().includes(keyword),
      );
    }
    return result;
  }, [mrListTab, mrListBaseRows, searchKeyword]);

  const sortedTableData = useMemo(
    () => sortTableMRRowsByUpdatedAt(searchedTableData, updatedAtSortState.order),
    [searchedTableData, updatedAtSortState.order],
  );

  const filteredTableData = useMemo(
    () => filterTableMRRows(sortedTableData, tableFilters),
    [sortedTableData, tableFilters],
  );

  useEffect(() => {
    if (mrListLoading) {
      return;
    }

    const maxPage = Math.max(1, Math.ceil(filteredTableData.length / MR_LIST_PAGE_SIZE));
    if (mrListPage > maxPage) {
      void setTabQuery({ listPage: 1 }, { history: 'replace' });
    }
  }, [filteredTableData.length, mrListLoading, mrListPage, setTabQuery]);

  // 현재 페이지 데이터 slice
  const currentPageBaseData = useMemo(() => {
    const startIndex = (mrListPage - 1) * MR_LIST_PAGE_SIZE;
    return filteredTableData.slice(startIndex, startIndex + MR_LIST_PAGE_SIZE);
  }, [filteredTableData, mrListPage]);

  // 현재 페이지의 원본 MrInfoItem 조회
  const currentPageInfoItems = useMemo(
    () => currentPageBaseData
      .map((row) => mrInfoItemMap.get(row.id))
      .filter((item): item is MrInfoItem => item != null),
    [currentPageBaseData, mrInfoItemMap],
  );

  const currentPageAuthorNames = useMemo(
    () => Array.from(new Set(
      currentPageInfoItems.map((item) => item.requester?.userNm?.trim()).filter(Boolean) as string[],
    )),
    [currentPageInfoItems],
  );

  const { data: avatarUrlByAuthorName = new Map<string, ResolvedProfileEntry>() } = useQuery({
    queryKey: buildOrganizationQueryKey(organizationCode, 'organization-mr-author-avatar', currentPageAuthorNames),
    enabled: currentPageAuthorNames.length > 0,
    staleTime: 0,
    queryFn: () => resolveProfilesByUserNames(currentPageAuthorNames, getApiClient()),
  });

  // ── Stage 2: 현재 페이지 항목에 대해서만 보조 데이터 조회 ──
  const mrListReady = !mrListLoading && mrListInfoItems.length > 0;

  // 파이프라인 상태: 현재 페이지의 고유 prjId별 호출
  const uniquePrjIds = useMemo(() => {
    const ids = new Set<string>();
    currentPageInfoItems.forEach((item) => {
      if (item.prjId) ids.add(item.prjId);
    });
    return Array.from(ids);
  }, [currentPageInfoItems]);

  const pipelineQueries = useQueries({
    queries: uniquePrjIds.map((prjId) => ({
      queryKey: buildOrganizationQueryKey(organizationCode, 'buildPipeline', prjId),
      queryFn: () =>
        getBuildPipelineProjectId(getApiClient(), {
          pathParams: { projectId: Number(prjId) },
        }),
      staleTime: 0,
      enabled: mrListReady,
    })),
  });

  // prjId → PipelineItem[] 맵 (브랜치 매칭용)
  const pipelinesByProject = useMemo(() => {
    const map: Record<string, PipelineItem[]> = {};
    uniquePrjIds.forEach((prjId, i) => {
      const data = pipelineQueries[i]?.data;
      const pipelines = (data?.result?.pipeline ?? []) as PipelineItem[];
      map[prjId] = pipelines;
    });
    return map;
  }, [uniquePrjIds, pipelineQueries]);

  // 승인 현황: 현재 페이지 항목만 호출
  const mrListApproverQueries = useQueries({
    queries: currentPageInfoItems.map((item) => {
      const seq = item.mrInfoSeq ?? 0;
      return {
        queryKey: buildOrganizationQueryKey(organizationCode, 'mrApprover', seq),
        queryFn: () =>
          getGitMergeRequestsRequestIdApprover(getApiClient(), {
            pathParams: { requestId: seq },
          }),
        staleTime: 0,
        enabled: mrListReady && seq > 0,
      };
    }),
  });

  // 코멘트 수: 현재 페이지 항목만 호출
  const mrListReviewCntQueries = useQueries({
    queries: currentPageInfoItems.map((item) => {
      const seq = item.mrInfoSeq ?? 0;
      return {
        queryKey: buildOrganizationQueryKey(organizationCode, 'mrReviewCnt', seq),
        queryFn: () =>
          getGitProjectsMergeReviewsCnt(getApiClient(), {
            pathParams: {},
            query: { mrInfoSeq: String(seq), parentId: '' },
          }),
        staleTime: 0,
        enabled: mrListReady && seq > 0,
      };
    }),
  });

  // 현재 표시 데이터에 enrichment 병합
  const currentPageTableData: MRTableRow[] = useMemo(() => {
    return currentPageBaseData.map((row, i) => {
      const item = currentPageInfoItems[i];
      const prjId = item?.prjId;
      const sourceBranch = item?.sourceBranchNm;

      // pipeline: prjId로 프로젝트 파이프라인 목록 → sourceBranchNm으로 매칭 → 최신(id 내림차순)
      let pipelineStatus: PipelineStatus = 'no_pipeline';
      let matched: PipelineItem[] = [];
      if (prjId && sourceBranch) {
        const pipelines = pipelinesByProject[prjId] ?? [];
        matched = pipelines
          .filter((p) => p.ref === sourceBranch)
          .sort((a, b) => Number(b.id ?? 0) - Number(a.id ?? 0));
        if (matched.length > 0) {
          pipelineStatus = toPipelineStatus(matched[0]);
        }
      }

      // approval progress
      const approverData = mrListApproverQueries[i]?.data;
      const approverInfo = getApproverInfo(approverData);
      const approvalProgress = approverInfo
        ? formatApprovalProgress(approverInfo)
        : undefined;
      const approvalStatus = item
        ? resolveApprovalStatus({
          approveStatus: item.approveStatus,
          approverInfo,
        })
        : row.approvalStatus;
      const reviewers = approverInfo?.mrApproveUsers
        ?.map((user) => user.userId?.trim())
        .filter((userId): userId is string => Boolean(userId))
        ?? row.reviewers;

      // comment count
      const reviewCntData = mrListReviewCntQueries[i]?.data;
      const commentCount = (
        reviewCntData as { result?: { mrReviewCnt?: number } }
      )?.result?.mrReviewCnt;

      return {
        ...row,
        authorAvatarUrl: getAvatarUrlByUserNameFromResolvedProfiles(
          avatarUrlByAuthorName,
          item?.requester?.userNm ?? row.author,
        ),
        reviewers,
        pipelineIid: matched[0] ? String(matched[0].id ?? '') : undefined,
        pipelineStatus,
        approvalStatus,
        approvalProgress,
        commentCount: commentCount ?? 0,
      };
    });
  }, [
    avatarUrlByAuthorName,
    currentPageBaseData,
    currentPageInfoItems,
    pipelinesByProject,
    mrListApproverQueries,
    mrListReviewCntQueries,
  ]);

  // 보조 데이터 로딩 진행률 (현재 페이지 기준, 0~100)
  const mrListEnrichPercent = useMemo(() => {
    if (!mrListReady) return 0;
    const totalQueries =
      pipelineQueries.length +
      mrListApproverQueries.length +
      mrListReviewCntQueries.length;
    if (totalQueries === 0) return 100;
    const done =
      pipelineQueries.filter((q) => !q.isLoading).length +
      mrListApproverQueries.filter((q) => !q.isLoading).length +
      mrListReviewCntQueries.filter((q) => !q.isLoading).length;
    return Math.round((done / totalQueries) * 100);
  }, [mrListReady, pipelineQueries, mrListApproverQueries, mrListReviewCntQueries]);

  const mrListEnrichLoading = mrListReady && mrListEnrichPercent < 100;

  const handleSetMrListPage = useCallback((page: number) => {
    void setTabQuery({ listPage: Math.max(1, page) }, { history: 'push' });
  }, [setTabQuery]);

  // 탭/검색 변경 시 페이지 리셋
  const handleSetMrListTab = (tab: MRListTabKey) => {
    void setTabQuery({ listTab: tab, listPage: 1 }, { history: 'push' });
  };

  const handleSetMyMRTab = (tab: MyMRTabKey) => {
    void setTabQuery({ myTab: tab }, { history: 'push' });
  };

  const handleSetSearchKeyword = (keyword: string) => {
    setSearchKeyword(keyword);
    if (mrListPage !== 1) {
      void setTabQuery({ listPage: 1 }, { history: 'replace' });
    }
  };

  const handleToggleUpdatedAtSort = useCallback(() => {
    setUpdatedAtSortState((current) => toggleTableMRUpdatedAtSortState(current));

    if (mrListPage !== 1) {
      void setTabQuery({ listPage: 1 }, { history: 'replace' });
    }
  }, [mrListPage, setTabQuery]);

  const handleChangeTableFilters = useCallback((nextFilters: TableMRFilters) => {
    setTableFilters(nextFilters);

    if (mrListPage !== 1) {
      void setTabQuery({ listPage: 1 }, { history: 'replace' });
    }
  }, [mrListPage, setTabQuery]);

  const handleSetRange = (nextRange: MRRangeKey) => {
    void setTabQuery({ range: nextRange });
  };

  const handleMergeMyMR = useCallback(async (requestId: number) => {
    if (!Number.isFinite(requestId) || requestId <= 0) {
      throw new Error('Invalid requestId');
    }

    await postGitProjectsMergeRequestsRequestIdApprove(getApiClient(), {
      pathParams: { requestId },
      body: { approver: 'reviewer' },
    });

    await Promise.all([
      queryClient.invalidateQueries({ queryKey: buildOrganizationQueryKey(organizationCode, 'myMRList') }),
      queryClient.invalidateQueries({ queryKey: buildOrganizationQueryKey(organizationCode, 'mrApprover') }),
      queryClient.invalidateQueries({ queryKey: buildOrganizationQueryKey(organizationCode, 'mrMergeCheck') }),
      queryClient.invalidateQueries({ queryKey: buildOrganizationQueryKey(organizationCode, 'mrList') }),
    ]);
  }, [organizationCode, queryClient]);

  const handleNotifyMyMR = useCallback(async (requestId: number) => {
    if (!Number.isFinite(requestId) || requestId <= 0) {
      throw new Error('Invalid requestId');
    }

    await getGitMergeRequestsRequestIdNoti(getApiClient(), {
      pathParams: { requestId: String(requestId) },
    });
  }, []);

  return {
    myMRTab,
    setMyMRTab: handleSetMyMRTab,
    mrListTab,
    setMrListTab: handleSetMrListTab,
    range,
    setRange: handleSetRange,
    myMRList,
    myMRLoading,
    mrListLoading,
    mrListEnrichLoading,
    mrListEnrichPercent,
    paginatedTableData: currentPageTableData,
    updatedAtSortOrder: updatedAtSortState.order,
    updatedAtSortActive: updatedAtSortState.active,
    tableFilters,
    myMRCounts,
    mrListCounts,
    searchKeyword,
    setSearchKeyword: handleSetSearchKeyword,
    mrListPage,
    mrListPageSize: MR_LIST_PAGE_SIZE,
    mrListTotalCount: filteredTableData.length,
    setMrListPage: handleSetMrListPage,
    toggleUpdatedAtSort: handleToggleUpdatedAtSort,
    changeTableFilters: handleChangeTableFilters,
    mergeMyMR: handleMergeMyMR,
    notifyMyMR: handleNotifyMyMR,
  };
}

export type { MyMRTabKey, MRListTabKey, MRRangeKey };
