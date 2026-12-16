'use client';

import { Button, Flex, Typography, Spin } from 'antd';
import { DownOutlined, UpOutlined } from '@/components/common/icons';
import { useCallback, useEffect, useMemo, useState } from 'react';
import ShiCard_Git, { type ShiCardGitFavoriteProps } from '@/components/common/shi-card/git';
import CursorTooltip from '@/components/common/cursor-tooltip';
import ShiDashboardMrMain from '@/components/common/shi-dashboardmr-main';
import ShiDashboardMrSub from '@/components/common/shi-dashboardmr-sub';
import DashboardActivityThreadPanel from '@/components/dashboard/dashboard-activity-thread-panel';
import DashboardPersonalPanel, { createDashboardPersonalPanelActions } from '@/components/dashboard/dashboard-personal-panel';
import JuryWelcomeModal from '@/components/dashboard/jury-welcome-modal';
import { useQuery, useQueries } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter, useParams } from 'next/navigation';
import { resolveActivityObjectPath } from '@/lib/activity/navigation';
import type { DashboardActivityApiItem } from '@/lib/activity/dashboard';
import { mapDashboardActivityThreads, sortDashboardActivityThreads } from '@/lib/activity/dashboard';
import { buildDashboardActivityScopeQuery } from '@/lib/activity/dashboard-query';
import { useActivityListWithLatestReviewComments } from '@/lib/activity/use-latest-review-comments';
import { useDashboardActivityPipelines } from '@/lib/activity/use-dashboard-activity-pipelines';
import { useDashboardActivitySecuritySummary } from '@/lib/activity/use-dashboard-activity-security-summary';
import { useDashboardActivitySecurityPipelines } from '@/lib/activity/use-dashboard-activity-security-pipelines';
import { useDashboardActivityTemplateLabels } from '@/lib/activity/use-dashboard-activity-template-labels';
import { useDashboardActivityInlineDiffContext } from '@/lib/activity/use-dashboard-activity-inline-diff-context';
import { useActivityListWithResolvedUsers } from '@/lib/activity/use-activity-user-enrichment';
import { useFavorites } from '@/hooks/useFavorites';
import { useAuth } from '@/lib/providers/auth-provider';
import { getCurrentUserIdentityFromAuthUser } from '@/lib/auth/user-identity';
import { buildFavoriteHref } from '@/lib/utils/favorite-route';
import { buildRepoDisplayLabel, resolveRepoRouteInfoByProjectId } from '@/lib/utils/repo-route';
import {
  getApiClient,
  getGitMergeRequests,
  getGitMergeRequestsRequestIdApprover,
  getGitProjectProjectIdMergeRequestsRequestIdCheck,
  getMngtSec,
  getUserActivity,
} from '@/services/apis';
import { MR_APPROVE_STATUS, MR_STATUS } from '@/lib/constants/mr-status';
import {
  getApprovedApproverCount,
  getApproverInfo,
  getRequestedApproverCount,
  hasCurrentUserApproved,
  isPendingApprovalByCounts,
} from '@/lib/utils/merge-request-dashboard';
import {
  resolveMrApprovalsSatisfied,
  resolveMrMergeEligibility,
} from '@/lib/merge-requests/mr-merge-eligibility';
import { resolveMrSecurityResolutionFromResponse } from '@/lib/merge-requests/mr-security-resolution';
import { isRinoSecEnabled } from '@/lib/utils/merge-request-plugins';
import { notices } from '@/demo/notices';
import { fetchDashboardMyProjectSummary } from '@/services/dashboard-my-task-api';
import { fetchGamificationDailyStats, fetchMyForestPanelData } from '@/services/gaming-api';
import styles from './page.module.css';

const { Title, Text } = Typography;
const MR_CARD_LOADING_VALUE = '\u00A0';

const toMrLoadingItems = (items: Array<{ label: string; value: string }>) => (
  items.map((item) => ({ ...item, value: MR_CARD_LOADING_VALUE }))
);

interface DashboardMrInfo {
  mrInfoSeq?: number;
  mrStatus?: string;
  approveStatus?: string;
  prjId?: string;
  prjNm?: string;
  sourceBranchNm?: string;
  targetBranchNm?: string;
  requestDttm?: string;
  pluginsInfo?: Record<string, { use?: boolean; data?: unknown } | boolean | null | undefined>;
}

// 카드 1 원천 데이터 조회
// 조건: searcher=requester + mrStatus=O
const requesterMRFetcher = () =>
  getGitMergeRequests(getApiClient(), {
    pathParams: {},
    query: {
      searcher: 'requester',
      mrStatus: MR_STATUS.OPEN,
      page: '1',
      perPage: '9999',
    },
  });

// 카드 3 원천 데이터 조회
// 조건: searcher=requester + range=1m (최근 30일 내 내가 생성한 MR)
const requesterRecentMRFetcher = () =>
  getGitMergeRequests(getApiClient(), {
    pathParams: {},
    query: { searcher: 'requester', page: '1', perPage: '9999', range: '1m' },
  });

// 카드 2 원천 데이터 조회
// 조건: searcher=reviewer + mrStatus=O(open) + approveStatus=R(승인 대기)
const reviewerPendingMRFetcher = () =>
  getGitMergeRequests(getApiClient(), {
    pathParams: {},
    query: {
      searcher: 'reviewer',
      mrStatus: MR_STATUS.OPEN,
      approveStatus: MR_APPROVE_STATUS.REQUEST,
      page: '1',
      perPage: '9999',
    },
  });

// 날짜 포맷
const getFormattedDate = (t: ReturnType<typeof useTranslations<'dashboard'>>) => {
  const now = new Date();
  const weekdayKeys = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'] as const;
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const date = now.getDate();
  const day = t(`weekdays.${weekdayKeys[now.getDay()]}`);
  return t('dateFormat', { year, month, date, day });
};

// 인사말
const getGreeting = (t: ReturnType<typeof useTranslations<'dashboard'>>) => {
  const hour = new Date().getHours();
  if (hour < 12) return t('greeting.morning');
  if (hour < 18) return t('greeting.afternoon');
  return t('greeting.evening');
};

// ===== 메인 페이지 =====
export default function DashboardPage() {
  const locale = useLocale();
  const t = useTranslations('dashboard');
  const tActivity = useTranslations('activity');
  const tCommon = useTranslations('common');
  const router = useRouter();
  const params = useParams();
  const { user, isLoading: isAuthLoading, showJuryWelcome, startReview } = useAuth();
  const organizationCode = params.organizationCode as string;
  const displayName = user?.name || '-';
  const greetingName = locale === 'ko' ? `${displayName}님` : displayName.split(' ')[0];
  const currentUserIdentity = getCurrentUserIdentityFromAuthUser((user ?? null) as Record<string, unknown> | null);
  const currentUserCandidateIds = currentUserIdentity?.candidateIds ?? [];
  const { favoriteProjects, toggleFavorite } = useFavorites();
  const [isFavoritesExpanded, setIsFavoritesExpanded] = useState(false);
  const dashboardActivityScopeQuery = useMemo(
    () => buildDashboardActivityScopeQuery({
      primaryTab: 'all',
      currentUserId: currentUserIdentity?.userId,
    }),
    [currentUserIdentity?.userId],
  );
  const dashboardPersonalPanelActions = useMemo(() => createDashboardPersonalPanelActions({
    goToMergeRequests: () => {
      router.push(`/og/${organizationCode}/merge-requests`);
    },
    goToRepositories: () => {
      router.push(`/og/${organizationCode}/groups`);
    },
    loadGamificationDailyStats: fetchGamificationDailyStats,
    loadForestData: fetchMyForestPanelData,
    loadNoticeList: async () => notices,
    loadNoticeDetail: async (id) => notices.find((notice) => notice.id === id),
  }), [organizationCode, router]);

  useEffect(() => {
    if (favoriteProjects.length <= 5 && isFavoritesExpanded) {
      setIsFavoritesExpanded(false);
    }
  }, [favoriteProjects.length, isFavoritesExpanded]);

  const buildMergeRequestsPath = (myTab: 'rejected' | 'pendingApproval' | 'mergeable' | 'approvalNeeded') => (
    `/og/${organizationCode}/merge-requests?myTab=${myTab}&listTab=open`
  );

  const handleMergeableCardClick = () => {
    router.push(buildMergeRequestsPath('mergeable'));
  };

  const handleApprovalNeededCardClick = () => {
    router.push(buildMergeRequestsPath('approvalNeeded'));
  };

  const handleMyCreatedCardClick = () => {
    router.push(buildMergeRequestsPath('pendingApproval'));
  };

  const handleTaskCardClick = () => {
    router.push(`/og/${organizationCode}/projects`);
  };

  const handleActivityViewAll = useCallback(() => {
    router.push(`/og/${organizationCode}/dashboard/activity`);
  }, [organizationCode, router]);

  const handleActivityObjectClick = useCallback(async (payload: {
    token: string;
    mrInfoSeq: string;
    projectId?: number;
    taskId?: number;
    milestoneId?: number;
    branchName?: string;
  }) => {
    const nextPath = await resolveActivityObjectPath({
      organizationCode,
      projectId: payload.projectId,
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
  }, [organizationCode, router]);

  // 카드 1 조회 기준
  // - searcher=requester
  // - mrStatus=O
  // - approveStatus=RP
  // - range 없음
  const { data: requesterMRData, isLoading: requesterLoading } = useQuery({
    queryKey: ['dashboardRequesterMR', organizationCode],
    queryFn: requesterMRFetcher,
  });

  // 카드 3 조회 기준
  // - searcher=requester
  // - range=1m
  const { data: requesterRecentMRData, isLoading: requesterRecentLoading } = useQuery({
    queryKey: ['dashboardRequesterRecentMR', organizationCode],
    queryFn: requesterRecentMRFetcher,
  });

  // 카드 2 조회 기준
  // - searcher=reviewer
  // - mrStatus=O
  // - approveStatus=R
  // - range 없음
  const { data: reviewerMRData, isLoading: reviewerLoading } = useQuery({
    queryKey: ['dashboardReviewerPendingMR', organizationCode],
    queryFn: reviewerPendingMRFetcher,
  });

  const {
    data: myProjectSummary,
    isLoading: myProjectLoading,
  } = useQuery({
    queryKey: ['dashboardMyProjectSummary', organizationCode],
    queryFn: fetchDashboardMyProjectSummary,
  });

  // 최근 활동 API 호출
  // 조건: /user/activity?page=1&pageSize=20 (projectId/mrInfoSeq 필터 없음)
  const {
    data: activityData,
    isLoading: activityLoading,
    isError: activityError,
  } = useQuery({
    queryKey: ['dashboardUserActivity', organizationCode, dashboardActivityScopeQuery.userId ?? ''],
    enabled: !isAuthLoading && Boolean(dashboardActivityScopeQuery.userId),
    queryFn: () =>
      getUserActivity(getApiClient(), {
        pathParams: {},
        query: {
          ...dashboardActivityScopeQuery,
          orderby: 'desc',
          page: '1',
          pageSize: '20',
        },
      }),
  });

  const requesterMrInfoList: DashboardMrInfo[] = requesterMRData?.result?.mrInfoList ?? [];
  const requesterRecentMrInfoList: DashboardMrInfo[] = requesterRecentMRData?.result?.mrInfoList ?? [];
  const reviewerMrInfoList: DashboardMrInfo[] = reviewerMRData?.result?.mrInfoList ?? [];

  // 카드 1 총계
  // 조건:
  // 1) searcher=requester 데이터 기준
  // 2) mrStatus=O(open)
  const mergeableMRs = requesterMrInfoList.filter(
    (item) => item.mrStatus === MR_STATUS.OPEN,
  );

  const mergeableApproverTargets = mergeableMRs.filter(
    (item): item is DashboardMrInfo & { mrInfoSeq: number } =>
      typeof item.mrInfoSeq === 'number' && item.mrInfoSeq > 0,
  );

  const mergeableApproverQueries = useQueries({
    queries: mergeableApproverTargets.map((item) => ({
      queryKey: ['dashboardMergeableApprovers', organizationCode, item.mrInfoSeq],
      queryFn: () =>
        getGitMergeRequestsRequestIdApprover(getApiClient(), {
          pathParams: { requestId: item.mrInfoSeq },
        }),
      staleTime: 0,
    })),
  });

  const mergeableApproverLoading = mergeableApproverQueries.some((query) => query.isLoading);

  const mergeableApproverInfoBySeq = new Map(
    mergeableApproverTargets.map((item, index) => [
      item.mrInfoSeq,
      getApproverInfo(mergeableApproverQueries[index]?.data),
    ]),
  );

  // 카드 1 하위 분류(rebase/충돌)용 체크 API 대상
  // 조건: MR 체크 API 호출에 필요한 mrInfoSeq, prjId가 모두 있는 건만 사용
  const mergeableCheckTargets = mergeableMRs.filter(
    (item): item is DashboardMrInfo & { mrInfoSeq: number; prjId: string } =>
      typeof item.mrInfoSeq === 'number'
      && item.mrInfoSeq > 0
      && typeof item.prjId === 'string'
      && item.prjId.trim().length > 0,
  );

  const mergeableCheckQueries = useQueries({
    queries: mergeableCheckTargets.map((item) => ({
      queryKey: ['dashboardMergeCheck', organizationCode, item.prjId, item.mrInfoSeq],
      // 카드 1 상세 판정 조회 기준
      // - 카드 1 후보군에서
      // - rebase / conflict 상태만 추가 판정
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

  const mergeableSecurityTargets = mergeableCheckTargets.filter((item) => isRinoSecEnabled(item.pluginsInfo));

  const mergeableSecurityQueries = useQueries({
    queries: mergeableSecurityTargets.map((item) => ({
      queryKey: ['dashboardMergeSecurity', organizationCode, item.prjId, item.mrInfoSeq],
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

  const mergeableCheckBySeq = new Map(
    mergeableCheckTargets.map((item, index) => [
      item.mrInfoSeq,
      mergeableCheckQueries[index]?.data?.result?.mr,
    ]),
  );

  const mergeableSecurityAllowedBySeq = new Map(
    mergeableSecurityTargets.map((item, index) => [
      item.mrInfoSeq,
      resolveMrSecurityResolutionFromResponse(mergeableSecurityQueries[index]?.data).mergeAllowed === true,
    ]),
  );

  const mergeableCounts = mergeableMRs.reduce(
    (acc, item) => {
      const mergeCheckMr =
        typeof item.mrInfoSeq === 'number' ? mergeableCheckBySeq.get(item.mrInfoSeq) : undefined;
      const approverInfo =
        typeof item.mrInfoSeq === 'number' ? mergeableApproverInfoBySeq.get(item.mrInfoSeq) : undefined;
      const eligibility = resolveMrMergeEligibility({
        approvalsSatisfied: resolveMrApprovalsSatisfied({
          approveStatus: item.approveStatus,
          approverInfo,
        }),
        approveStatus: item.approveStatus,
        canCurrentUserMerge: currentUserCandidateIds.length > 0,
        isSecurityMergeApproved: !isRinoSecEnabled(item.pluginsInfo)
          || (typeof item.mrInfoSeq === 'number' && mergeableSecurityAllowedBySeq.get(item.mrInfoSeq) === true),
        mergeCheck: mergeCheckMr,
      });

      if (eligibility.isCountedAsMergeable) {
        acc.ready += 1;
        return acc;
      }

      if (eligibility.isMergeBlockedByConflict || eligibility.mergeStatus === 'cannot_be_merged') {
        acc.conflict += 1;
        return acc;
      }

      if (eligibility.rebaseRequired || eligibility.rebaseInProgress) {
        acc.rebase += 1;
      }

      return acc;
    },
    { ready: 0, rebase: 0, conflict: 0 },
  );

  const mergeableTotal = mergeableCounts.ready;
  const mergeableItems = [
    { label: t('mrStatus.rebaseRequiredMr'), value: `${mergeableCounts.rebase}${t('mrStatus.unit')}` },
    { label: t('mrStatus.conflictMr'), value: `${mergeableCounts.conflict}${t('mrStatus.unit')}` },
  ];

  // 카드 2 2차 필터 대상
  // 조건: approver API 조회를 위해 mrInfoSeq가 유효한 MR만 사용
  const approvalNeededTargets = reviewerMrInfoList.filter(
    (item): item is DashboardMrInfo & { mrInfoSeq: number } =>
      typeof item.mrInfoSeq === 'number' && item.mrInfoSeq > 0,
  );

  const approvalNeededApproverQueries = useQueries({
    queries: approvalNeededTargets.map((item) => ({
      queryKey: ['dashboardApprovers', organizationCode, item.mrInfoSeq],
      // 카드 2 상세 판정 조회 기준
      // - 카드 2 후보군에서
      // - 현재 사용자가 이미 승인했는지 확인
      queryFn: () =>
        getGitMergeRequestsRequestIdApprover(getApiClient(), {
          pathParams: { requestId: item.mrInfoSeq },
        }),
      staleTime: 0,
    })),
  });

  const approvalNeededApproverLoading = approvalNeededApproverQueries.some((query) => query.isLoading);
  const approvalNeededApproverInfoBySeq = new Map(
    approvalNeededTargets.map((item, index) => [
      item.mrInfoSeq,
      getApproverInfo(approvalNeededApproverQueries[index]?.data),
    ]),
  );

  const approvalNeededMRs = reviewerMrInfoList.filter((item) => {
    const approverInfo =
      typeof item.mrInfoSeq === 'number' ? approvalNeededApproverInfoBySeq.get(item.mrInfoSeq) : undefined;

    if (!approverInfo) {
      return true;
    }

    return !hasCurrentUserApproved(currentUserCandidateIds, approverInfo);
  });

  const fourteenDaysMs = 14 * 24 * 60 * 60 * 1000;
  const now = Date.now();
  // 카드 2 하위 분류 조건
  // - 2주 미만: requestDttm 기준 now와의 차이가 14일 미만
  // - 2주 이상: 전체 - 2주 미만
  // - requestDttm이 없으면 2주 미만으로 분류
  const lessThanTwoWeeks = approvalNeededMRs.filter((item) => {
    if (!item.requestDttm) {
      return true;
    }
    return now - new Date(item.requestDttm).getTime() < fourteenDaysMs;
  }).length;
  const moreThanTwoWeeks = approvalNeededMRs.length - lessThanTwoWeeks;

  const approvalNeededTotal = approvalNeededMRs.length;
  const approvalNeededItems = [
    { label: t('mrStatus.lessThan2Weeks'), value: `${lessThanTwoWeeks}${t('mrStatus.unit')}` },
    { label: t('mrStatus.moreThan2Weeks'), value: `${moreThanTwoWeeks}${t('mrStatus.unit')}` },
  ];

  const createdPendingTargets = requesterRecentMrInfoList.filter(
    (item): item is DashboardMrInfo & { mrInfoSeq: number } =>
      item.mrStatus === MR_STATUS.OPEN
      && typeof item.mrInfoSeq === 'number'
      && item.mrInfoSeq > 0,
  );

  const createdPendingApproverQueries = useQueries({
    queries: createdPendingTargets.map((item) => ({
      queryKey: ['dashboardCreatedMrApprovers', organizationCode, item.mrInfoSeq],
      // 카드 3 상세 판정 조회 기준
      // - 카드 3 원천 데이터 중 open MR에 대해
      // - 승인 요청자 수 / 승인 완료자 수를 계산
      queryFn: () =>
        getGitMergeRequestsRequestIdApprover(getApiClient(), {
          pathParams: { requestId: item.mrInfoSeq },
        }),
      staleTime: 0,
    })),
  });

  const createdPendingApproverLoading = createdPendingApproverQueries.some((query) => query.isLoading);
  const createdPendingApproverInfoBySeq = new Map(
    createdPendingTargets.map((item, index) => [
      item.mrInfoSeq,
      getApproverInfo(createdPendingApproverQueries[index]?.data),
    ]),
  );

  // 카드 3 하위 "승인 대기중인 MR" 조건
  // - searcher=requester + range=1m 데이터 기준(최근 30일)
  // - mrStatus=O(open)
  // - 승인 요청자 수 > 승인 완료자 수
  // - 또는 승인 요청자 수 = 0 and 승인 완료자 수 = 0
  const createdPendingMRs = requesterRecentMrInfoList.filter((item) => {
    if (item.mrStatus !== MR_STATUS.OPEN) {
      return false;
    }

    const approverInfo =
      typeof item.mrInfoSeq === 'number' ? createdPendingApproverInfoBySeq.get(item.mrInfoSeq) : undefined;

    if (!approverInfo) {
      return item.approveStatus === MR_APPROVE_STATUS.REQUEST;
    }

    const requestedApproverCount = getRequestedApproverCount(approverInfo);
    const approvedApproverCount = getApprovedApproverCount(approverInfo);
    return isPendingApprovalByCounts(requestedApproverCount, approvedApproverCount);
  });

  // 카드 3 하위 "승인 반려된 MR" 조건
  // - searcher=requester + range=1m 데이터 기준(최근 30일)
  // - approveStatus=R1 (mrStatus 제한 없이 집계)
  const createdRejectedMRs = requesterRecentMrInfoList.filter(
    (item) => item.approveStatus === MR_APPROVE_STATUS.REJECTED,
  );
  // 카드 3 총계
  // - searcher=requester + range=1m 데이터 전체 건수(최근 30일 내가 생성한 MR)
  const myCreatedTotal = requesterRecentMrInfoList.length;
  const myCreatedItems = [
    { label: t('mrStatus.pendingApprovalMr'), value: `${createdPendingMRs.length}${t('mrStatus.unit')}` },
    { label: t('mrStatus.rejectedMr'), value: `${createdRejectedMRs.length}${t('mrStatus.unit')}` },
  ];

  const isMrLoading = requesterLoading
    || requesterRecentLoading
    || reviewerLoading
    || mergeableApproverLoading
    || mergeableCheckLoading
    || mergeableSecurityLoading
    || approvalNeededApproverLoading
    || createdPendingApproverLoading;

  const myProjectTotal = myProjectSummary?.projectCount ?? 0;
  const myProjectItems = [
    {
      label: t('mrStatus.inProgress'),
      value: `${myProjectSummary?.inProgressCount ?? 0}${t('mrStatus.unit')}`,
    },
  ];
  const mergeableDisplayCount = isMrLoading ? MR_CARD_LOADING_VALUE : `${mergeableTotal}${t('mrStatus.unit')}`;
  const mergeableDisplayItems = isMrLoading ? toMrLoadingItems(mergeableItems) : mergeableItems;
  const approvalNeededDisplayCount = isMrLoading ? MR_CARD_LOADING_VALUE : `${approvalNeededTotal}${t('mrStatus.unit')}`;
  const approvalNeededDisplayItems = isMrLoading ? toMrLoadingItems(approvalNeededItems) : approvalNeededItems;
  const myCreatedDisplayCount = isMrLoading ? MR_CARD_LOADING_VALUE : `${myCreatedTotal}${t('mrStatus.unit')}`;
  const myCreatedDisplayItems = isMrLoading ? toMrLoadingItems(myCreatedItems) : myCreatedItems;
  const myProjectDisplayCount = myProjectLoading ? MR_CARD_LOADING_VALUE : `${myProjectTotal}${t('mrStatus.unit')}`;
  const myProjectDisplayItems = myProjectLoading ? toMrLoadingItems(myProjectItems) : myProjectItems;

  const isFavoritesExpandable = favoriteProjects.length > 5;
  const displayedFavoriteProjects = isFavoritesExpandable && isFavoritesExpanded
    ? favoriteProjects
    : favoriteProjects.slice(0, 5);

  const favorites = displayedFavoriteProjects.map((project) => {
    const favType = project.favoriteType ?? 'repo';
    const title = project.name || '-';
    const favoriteHref = buildFavoriteHref(organizationCode, project.favoriteRoute);
    const favoriteKey = project.id > 0
      ? `${favType}-${project.id}`
      : `${favType}-${favoriteHref}`;

    if (favType === 'root' || favType === 'sub') {
      const favorite: ShiCardGitFavoriteProps = {
        variant: favType,
        iconSize: 17,
        title,
        favoriteAriaLabel: tCommon('favorites'),
        onClick: () => router.push(favoriteHref),
        onFavoriteClick: (event) => toggleFavorite(event, project),
      };

      return { favoriteKey, favorite };
    }

    const favorite: ShiCardGitFavoriteProps = {
      variant: 'repository',
      iconSize: 17,
      title,
      favoriteAriaLabel: tCommon('favorites'),
      onClick: () => router.push(favoriteHref),
      onFavoriteClick: (event) => toggleFavorite(event, project),
    };

    return { favoriteKey, favorite };
  });

  const activityList = activityData?.result?.activityList;
  const activityListWithLatestReviewComments = useActivityListWithLatestReviewComments(
    (activityList as DashboardActivityApiItem[] | undefined) ?? [],
  );
  const {
    activityList: activityListWithResolvedUsers,
    isLoading: isActivityUsersLoading,
  } = useActivityListWithResolvedUsers(activityListWithLatestReviewComments);
  const {
    projectLabels: pmsProjectLabelByProjectId,
    ticketLabels: pmsTicketLabelByTaskId,
    ticketProjectLabelsByTaskId: pmsTicketProjectLabelByTaskId,
    ticketProjectIdsByTaskId: pmsTicketProjectIdByTaskId,
    pmsProjectIdsByTaskId,
    pmsLabelsByTaskId,
    milestoneLabelsByTaskId,
    milestoneIdsByTaskId,
    isLoading: isActivityTemplateLabelsLoading,
  } = useDashboardActivityTemplateLabels(activityListWithResolvedUsers);
  const {
    latestPipelineByProjectId,
    isLoading: isActivityPipelinesLoading,
  } = useDashboardActivityPipelines(activityListWithResolvedUsers);
  const {
    branchNameByProjectIdAndMrInfoSeq: securityBranchNameByProjectIdAndMrInfoSeq,
    securitySummaryByProjectIdAndMrInfoSeq,
    isLoading: isSecuritySummaryLoading,
  } = useDashboardActivitySecuritySummary(activityListWithResolvedUsers);
  const {
    securityPipelineByProjectId,
    isLoading: isSecurityPipelineLoading,
  } = useDashboardActivitySecurityPipelines(activityListWithResolvedUsers);

  const activityProjectIds = useMemo(() => {
    const uniqueProjectIds = new Set<number>();
    activityListWithLatestReviewComments.forEach((item) => {
      const projectId = Number(item.projectId);
      if (Number.isFinite(projectId) && projectId > 0) {
        uniqueProjectIds.add(projectId);
      }
    });
    return [...uniqueProjectIds];
  }, [activityListWithLatestReviewComments]);

  const activityProjectRouteQueries = useQueries({
    queries: activityProjectIds.map((projectId) => ({
      queryKey: ['dashboardActivityProjectRoute', organizationCode, projectId],
      queryFn: () => resolveRepoRouteInfoByProjectId(projectId, organizationCode),
      staleTime: 0,
    })),
  });

  const repositoryLabelByProjectId = useMemo(() => (
    activityProjectIds.reduce<Record<number, string>>((acc, projectId, index) => {
      const routeInfo = activityProjectRouteQueries[index]?.data;
      if (routeInfo) {
        acc[projectId] = buildRepoDisplayLabel(routeInfo);
      }
      return acc;
    }, {})
  ), [activityProjectIds, activityProjectRouteQueries]);

  const activityThreads = useMemo(
    () => mapDashboardActivityThreads(activityListWithResolvedUsers, {
      repositoryLabelByProjectId,
      pmsProjectLabelByProjectId,
      pmsTicketLabelByTaskId,
      pmsTicketProjectLabelByTaskId,
      pmsTicketProjectIdByTaskId: pmsTicketProjectIdByTaskId,
      pmsProjectIdByMilestoneTaskId: pmsProjectIdsByTaskId,
      pmsLabelByTaskId: pmsLabelsByTaskId,
      milestoneLabelByTaskId: milestoneLabelsByTaskId,
      milestoneIdByTaskId: milestoneIdsByTaskId,
      latestPipelineByProjectId,
      securityPipelineByProjectId,
      securityBranchNameByProjectIdAndMrInfoSeq,
      securitySummaryByProjectIdAndMrInfoSeq,
      summaryVariant: 'withRepository',
    }),
    [
      activityListWithResolvedUsers,
      pmsProjectLabelByProjectId,
      pmsTicketLabelByTaskId,
      pmsTicketProjectLabelByTaskId,
      pmsTicketProjectIdByTaskId,
      pmsProjectIdsByTaskId,
      pmsLabelsByTaskId,
      milestoneLabelsByTaskId,
      milestoneIdsByTaskId,
      latestPipelineByProjectId,
      securityPipelineByProjectId,
      securityBranchNameByProjectIdAndMrInfoSeq,
      securitySummaryByProjectIdAndMrInfoSeq,
      repositoryLabelByProjectId,
    ],
  );

  const sortedActivityThreads = useMemo(() => {
    return sortDashboardActivityThreads(activityThreads, 'time');
  }, [activityThreads]);
  const inlineDiffContextByThreadId = useDashboardActivityInlineDiffContext(sortedActivityThreads);

  return (
    <div className={`${styles.container} content-1604-fixed`}>
      <JuryWelcomeModal open={showJuryWelcome} onStart={startReview} />
      <CursorTooltip tips={{
        search: { body: t.rich('tooltips.search', { strong: text => <strong>{text}</strong> }) },
        quickLinks: { title: t('tooltips.quickLinksTitle'), body: t('tooltips.quickLinks') },
        mergeRequests: { title: t('tooltips.mergeRequestsTitle'), body: t('tooltips.mergeRequests') },
        activity: {
          title: t('tooltips.activityTitle'),
          body: t.rich('tooltips.activity', { strong: text => <strong>{text}</strong> }),
        },
      }} />
      {/* 인사말 영역 */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <Text className={styles.dateText}>{locale === 'ko' ? getFormattedDate(t) : new Date().toLocaleDateString('en-US', { dateStyle: 'long' })}</Text>
          <Title level={2} style={{ marginTop: 0, marginBottom: 0 }}>
            {getGreeting(t)}, {greetingName}!
          </Title>
        </div>
      </div>

      {/* 메인 바디 (좌/우 2컬럼) */}
      <div className={styles.mainBody}>
        {/* 좌측 컬럼 */}
        <div className={styles.leftColumn}>
          {/* MR 카드 4개 */}
          <div className={`${styles.mrSection} ${styles.moduleReveal} ${styles.revealCards}`}>
            <div className={`${styles.mrCardWrap} ${styles.mrCardWrapMain}`} data-cursor-tip="mergeRequests">
              <ShiDashboardMrMain
                title={t('mrStatus.mergeableTitle')}
                count={mergeableDisplayCount}
                items={mergeableDisplayItems}
                className={isMrLoading ? styles.mrCardLoading : undefined}
                onCardClick={isMrLoading ? undefined : handleMergeableCardClick}
                onArrowClick={isMrLoading ? undefined : handleMergeableCardClick}
              />
              {isMrLoading ? (
                <div className={`${styles.mrCardLoadingOverlay} ${styles.mrCardLoadingOverlayMain}`} aria-hidden>
                  <Spin />
                </div>
              ) : null}
            </div>
            <div className={styles.mrCardWrap} data-cursor-tip="mergeRequests">
              <ShiDashboardMrSub
                title={t('mrStatus.approvalNeededTitle')}
                count={approvalNeededDisplayCount}
                items={approvalNeededDisplayItems}
                className={isMrLoading ? styles.mrCardLoading : undefined}
                onCardClick={isMrLoading ? undefined : handleApprovalNeededCardClick}
                onArrowClick={isMrLoading ? undefined : handleApprovalNeededCardClick}
              />
              {isMrLoading ? (
                <div className={styles.mrCardLoadingOverlay} aria-hidden>
                  <Spin />
                </div>
              ) : null}
            </div>
            <div className={styles.mrCardWrap} data-cursor-tip="mergeRequests">
              <ShiDashboardMrSub
                title={t('mrStatus.myCreatedTitle')}
                count={myCreatedDisplayCount}
                items={myCreatedDisplayItems}
                className={isMrLoading ? styles.mrCardLoading : undefined}
                onCardClick={isMrLoading ? undefined : handleMyCreatedCardClick}
                onArrowClick={isMrLoading ? undefined : handleMyCreatedCardClick}
              />
              {isMrLoading ? (
                <div className={styles.mrCardLoadingOverlay} aria-hidden>
                  <Spin />
                </div>
              ) : null}
            </div>
            <div className={styles.mrCardWrap}>
              <ShiDashboardMrSub
                title={t('mrStatus.myTaskTitle')}
                count={myProjectDisplayCount}
                items={myProjectDisplayItems}
                className={myProjectLoading ? styles.mrCardLoading : undefined}
                onCardClick={myProjectLoading ? undefined : handleTaskCardClick}
                onArrowClick={myProjectLoading ? undefined : handleTaskCardClick}
              />
              {myProjectLoading ? (
                <div className={styles.mrCardLoadingOverlay} aria-hidden>
                  <Spin />
                </div>
              ) : null}
            </div>
          </div>

          {/* 즐겨찾기 */}
          <div className={`${styles.favoritesSectionShell} ${styles.moduleReveal} ${styles.revealFavorites}`}>
            <Flex align='center' justify='space-between' gap={16} className={styles.favoritesSectionHeader}>
              <Title level={4} className={`${styles.sectionTitle} ${styles.favoritesSectionTitle}`}>
                {t('favoriteRepos.title')}
              </Title>
              {favoriteProjects.length > 5 && (
                <Button
                  type='default'
                  shape='round'
                  icon={isFavoritesExpanded ? <UpOutlined /> : <DownOutlined />}
                  iconPlacement='end'
                  aria-expanded={isFavoritesExpanded}
                  className={styles.favoritesActionButton}
                  onClick={() => {
                    setIsFavoritesExpanded((prev) => !prev);
                  }}
                >
                  {isFavoritesExpanded ? t('favoriteRepos.collapseAll') : t('favoriteRepos.viewAll')}
                </Button>
              )}
            </Flex>
            <div className={styles.favoritesSectionBody}>
              {favorites.length > 0 ? (
                <div className={styles.favoritesGrid}>
                  {favorites.map(({ favoriteKey, favorite }) => (
                    <ShiCard_Git key={favoriteKey} size="dashboard" {...favorite} />
                  ))}
                  {favorites.length < 5 && (
                    <ShiCard_Git
                      size="dashboard"
                      variant="add"
                      addLabel={t('favoriteRepos.addFavorite')}
                      onClick={() => router.push(`/og/${organizationCode}/groups`)}
                    />
                  )}
                </div>
              ) : (
                <div className={styles.favoritesGrid}>
                  <ShiCard_Git
                    size="dashboard"
                    variant="add"
                    addLabel={t('favoriteRepos.addFavorite')}
                    onClick={() => router.push(`/og/${organizationCode}/groups`)}
                  />
                </div>
              )}
            </div>
          </div>

          {/* 최근 활동 (기존 유지) */}
          <div className={`${styles.bottomSection} ${styles.moduleReveal} ${styles.revealActivities}`}>
            <DashboardActivityThreadPanel
              className={styles.recentActivitySection}
              title={t('activity.title')}
              status={(
                isAuthLoading
                || activityLoading
                || isActivityUsersLoading
                || isActivityTemplateLabelsLoading
                || isActivityPipelinesLoading
                || isSecurityPipelineLoading
                || isSecuritySummaryLoading
              ) ? 'loading' : activityError ? 'error' : 'ready'}
              threads={sortedActivityThreads}
              inlineDiffContextByThreadId={inlineDiffContextByThreadId}
              emptyMessage={tActivity('noActivity')}
              errorMessage={tCommon('error.description')}
              viewAllLabel={t('activity.viewAll')}
              currentUserCandidateIds={currentUserCandidateIds}
              actions={{
                onViewAll: handleActivityViewAll,
                onActivityObjectClick: handleActivityObjectClick,
              }}
            />
            <DashboardPersonalPanel
              className={styles.myForestSection}
              userId={currentUserIdentity?.userId}
              title={t('forest.title')}
              switchLabel={t('forest.switch')}
              noticeLabel={t('forest.notice')}
              emptyMessage={t('forest.emptyMessage')}
              errorMessage={t('forest.errorMessage')}
              noticeModalLabels={{
                title: t('forest.noticeModal.title'),
                listEmptyMessage: t('forest.noticeModal.listEmptyMessage'),
                listErrorMessage: t('forest.noticeModal.listErrorMessage'),
                detailErrorMessage: t('forest.noticeModal.detailErrorMessage'),
                backButtonAriaLabel: t('forest.noticeModal.backButtonAriaLabel'),
              }}
              actions={dashboardPersonalPanelActions}
            />
          </div>
        </div>

      </div>
    </div>
  );
}
