'use client';

import { useCallback, useMemo, useState } from 'react';
import { useInfiniteQuery, useQueries } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import DashboardActivityFeedScreen from '@/components/dashboard/dashboard-activity-feed-screen';
import type { ActivityObjectClickPayload } from '@/components/common/reviews/review-thread-list/types';
import { resolveActivityObjectPath } from '@/lib/activity/navigation';
import type { DashboardActivityApiItem } from '@/lib/activity/dashboard';
import { buildDashboardActivityScopeQuery } from '@/lib/activity/dashboard-query';
import { mapDashboardActivityThreads, sortDashboardActivityThreads } from '@/lib/activity/dashboard';
import {
  filterDashboardActivityThreads,
  type DashboardActivityPrimaryTabKey,
  type DashboardActivitySecondaryFilterKey,
} from '@/lib/activity/dashboard-filters';
import { useActivityListWithLatestReviewComments } from '@/lib/activity/use-latest-review-comments';
import { useDashboardActivityPipelines } from '@/lib/activity/use-dashboard-activity-pipelines';
import { useDashboardActivitySecuritySummary } from '@/lib/activity/use-dashboard-activity-security-summary';
import { useDashboardActivitySecurityPipelines } from '@/lib/activity/use-dashboard-activity-security-pipelines';
import { useDashboardActivityTemplateLabels } from '@/lib/activity/use-dashboard-activity-template-labels';
import { useDashboardActivityInlineDiffContext } from '@/lib/activity/use-dashboard-activity-inline-diff-context';
import { useActivityListWithResolvedUsers } from '@/lib/activity/use-activity-user-enrichment';
import { getCurrentUserIdentityFromAuthUser } from '@/lib/auth/user-identity';
import { useAuth } from '@/lib/providers/auth-provider';
import { buildRepoDisplayLabel, resolveRepoRouteInfoByProjectId } from '@/lib/utils/repo-route';
import { buildOrganizationQueryKey } from '@/lib/cache/organization-query';
import { getApiClient, getUserActivity } from '@/services/apis';
import { useRouter } from 'next/navigation';

interface DashboardActivityPageContentProps {
  organizationCode: string;
}

const ACTIVITY_PAGE_SIZE = 50;

export default function DashboardActivityPageContent({
  organizationCode,
}: DashboardActivityPageContentProps) {
  const tDashboard = useTranslations('dashboard');
  const tActivity = useTranslations('activity');
  const tCommon = useTranslations('common');
  const tNav = useTranslations('nav');
  const router = useRouter();
  const { user, isLoading: isAuthLoading } = useAuth();
  const [activePrimaryTab, setActivePrimaryTab] = useState<DashboardActivityPrimaryTabKey>('all');
  const [activeSecondaryFilter, setActiveSecondaryFilter] = useState<DashboardActivitySecondaryFilterKey>('all');
  const [queryRefreshNonce, setQueryRefreshNonce] = useState(0);
  const currentUserIdentity = getCurrentUserIdentityFromAuthUser((user ?? null) as Record<string, unknown> | null);
  const currentUserCandidateIds = useMemo(
    () => currentUserIdentity?.candidateIds ?? [],
    [currentUserIdentity?.candidateIds],
  );
  const primaryTabs = useMemo(() => ([
    { key: 'all' as const, label: tDashboard('activity.activityPage.primaryTabs.all') },
    { key: 'git' as const, label: tDashboard('activity.activityPage.primaryTabs.git') },
    { key: 'project' as const, label: tDashboard('activity.activityPage.primaryTabs.project') },
  ]), [tDashboard]);

  const secondaryFiltersByPrimary = useMemo(() => ({
    all: [] as Array<{ key: DashboardActivitySecondaryFilterKey; label: string }>,
    git: [
      { key: 'all' as const, label: tDashboard('activity.activityPage.secondaryFilters.all') },
      { key: 'mr' as const, label: tDashboard('activity.activityPage.secondaryFilters.mr') },
      { key: 'pipeline' as const, label: tDashboard('activity.activityPage.secondaryFilters.pipeline') },
      { key: 'branch' as const, label: tDashboard('activity.activityPage.secondaryFilters.branch') },
      { key: 'security' as const, label: tDashboard('activity.activityPage.secondaryFilters.security') },
      { key: 'comment' as const, label: tDashboard('activity.activityPage.secondaryFilters.comment') },
    ],
    project: [
      { key: 'all' as const, label: tDashboard('activity.activityPage.secondaryFilters.all') },
      { key: 'task' as const, label: tDashboard('activity.activityPage.secondaryFilters.task') },
      { key: 'milestone' as const, label: tDashboard('activity.activityPage.secondaryFilters.milestone') },
      { key: 'comment' as const, label: tDashboard('activity.activityPage.secondaryFilters.comment') },
    ],
  }), [tDashboard]);

  const secondaryFilters = secondaryFiltersByPrimary[activePrimaryTab];
  const resolvedSecondaryFilter = secondaryFilters.some((filter) => filter.key === activeSecondaryFilter)
    ? activeSecondaryFilter
    : secondaryFilters[0]?.key;
  const activityScopeQuery = useMemo(
    () => buildDashboardActivityScopeQuery({
      primaryTab: activePrimaryTab,
      secondaryFilter: resolvedSecondaryFilter,
      currentUserId: currentUserIdentity?.userId,
    }),
    [activePrimaryTab, currentUserIdentity?.userId, resolvedSecondaryFilter],
  );

  const {
    data,
    isLoading,
    isError,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  } = useInfiniteQuery({
    queryKey: [
      'dashboardUserActivityFeed',
      organizationCode,
      activePrimaryTab,
      resolvedSecondaryFilter ?? '',
      activityScopeQuery.userId ?? '',
      activityScopeQuery.object ?? '',
      activityScopeQuery.action ?? '',
      queryRefreshNonce,
    ],
    enabled: !isAuthLoading && Boolean(currentUserIdentity?.userId),
    staleTime: 0,
    gcTime: 0,
    refetchOnMount: 'always',
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      getUserActivity(getApiClient(), {
        pathParams: {},
        query: {
          ...activityScopeQuery,
          orderby: 'desc',
          page: String(pageParam),
          pageSize: String(ACTIVITY_PAGE_SIZE),
        },
      }),
    getNextPageParam: (lastPage, allPages) => {
      const activityList = (lastPage?.result?.activityList ?? []) as DashboardActivityApiItem[];
      if (activityList.length < ACTIVITY_PAGE_SIZE) {
        return undefined;
      }
      return allPages.length + 1;
    },
  });

  const activityList = useMemo(
    () => (data?.pages ?? []).flatMap((page) => (page?.result?.activityList ?? []) as DashboardActivityApiItem[]),
    [data?.pages],
  );
  const activityListWithLatestReviewComments = useActivityListWithLatestReviewComments(activityList);
  const {
    activityList: activityListWithResolvedUsers,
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
  } = useDashboardActivityTemplateLabels(activityListWithResolvedUsers);
  const {
    latestPipelineByProjectId,
  } = useDashboardActivityPipelines(activityListWithResolvedUsers);
  const {
    branchNameByProjectIdAndMrInfoSeq: securityBranchNameByProjectIdAndMrInfoSeq,
    securitySummaryByProjectIdAndMrInfoSeq,
  } = useDashboardActivitySecuritySummary(activityListWithResolvedUsers);
  const {
    securityPipelineByProjectId,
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
      queryKey: buildOrganizationQueryKey(organizationCode, 'dashboardActivityProjectRoute', projectId),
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

  const sortedActivityThreads = useMemo(
    () => sortDashboardActivityThreads(activityThreads, 'time'),
    [activityThreads],
  );

  const filteredThreads = useMemo(
    () => filterDashboardActivityThreads(sortedActivityThreads, {
      primaryTab: activePrimaryTab,
      secondaryFilter: resolvedSecondaryFilter,
    }),
    [activePrimaryTab, resolvedSecondaryFilter, sortedActivityThreads],
  );
  const inlineDiffContextByThreadId = useDashboardActivityInlineDiffContext(filteredThreads);

  const handleActivityObjectClick = useCallback(async (payload: ActivityObjectClickPayload) => {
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

  const panelStatus = (
    isAuthLoading
    || (isLoading && activityList.length === 0)
  )
    ? 'loading'
    : isError && activityList.length === 0
      ? 'error'
      : 'ready';

  const isLoadMoreError = isError && activityList.length > 0;

  return (
    <DashboardActivityFeedScreen
      data={{
        breadcrumbItems: [
          {
            label: tNav('home'),
            href: `/og/${organizationCode}`,
          },
          {
            label: tDashboard('activity.activityPage.title'),
          },
        ],
        title: tDashboard('activity.activityPage.title'),
        primaryTabs,
        activePrimaryTab,
        secondaryFilters,
        activeSecondaryFilter: resolvedSecondaryFilter,
        threads: filteredThreads,
        inlineDiffContextByThreadId,
        emptyMessage: tActivity('noActivity'),
        errorMessage: tCommon('error.description'),
        retryLabel: tCommon('retry'),
        currentUserCandidateIds,
        panelStatus,
        infinite: {
          hasNextPage: Boolean(hasNextPage),
          isInitialLoading: isLoading && activityList.length === 0,
          isFetchingNextPage,
          isLoadMoreError,
        },
      }}
      actions={{
        onSelectPrimaryTab: (tabKey) => {
          setQueryRefreshNonce((prev) => prev + 1);
          if (tabKey !== activePrimaryTab) {
            setActivePrimaryTab(tabKey);
            setActiveSecondaryFilter(secondaryFiltersByPrimary[tabKey][0]?.key ?? 'all');
          }
        },
        onSelectSecondaryFilter: (filterKey) => {
          setQueryRefreshNonce((prev) => prev + 1);
          if (filterKey !== resolvedSecondaryFilter) {
            setActiveSecondaryFilter(filterKey);
          }
        },
        onLoadMore: async () => {
          if (!hasNextPage || isFetchingNextPage) {
            return;
          }
          await fetchNextPage();
        },
        onActivityObjectClick: handleActivityObjectClick,
      }}
    />
  );
}
