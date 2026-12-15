'use client';

import { useEffect, useMemo, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import CenteredSpin from '@/components/common/centered-spin';
import { useTranslations } from 'next-intl';
import ProjectMilestoneDetailScreen from '@/components/projects/project-milestone-detail-screen';
import { createProjectMilestoneDetailScreenActions } from '@/components/projects/project-milestone-detail-screen/actions';
import { useUserRole } from '@/hooks/useUserRole';
import { useAuth } from '@/lib/providers/auth-provider';
import { parsePmsAssigneeIds } from '@/lib/projects/pms-form-helpers';
import { buildPmsMilestoneQueryString, parsePmsMilestoneRoute } from '@/lib/projects/pms-milestone-route';
import {
  buildPmsTaskDetailPath,
  buildPmsTicketQueryString,
} from '@/lib/projects/pms-ticket-route';
import {
  buildResolvedUserMapsById,
  resolveProfilesByUserIds,
} from '@/lib/utils/user-profile-avatar';
import {
  buildProjectMilestoneDetailPageData,
  fetchProjectMilestoneDetailResource,
  fetchProjectMilestoneDetailRouteContext,
} from './project-milestone-detail.runtime';

export default function ProjectMilestoneDetailPageContent() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isClientReady, setIsClientReady] = useState(false);
  const { isLoading: isAuthLoading } = useAuth();
  const { isManager } = useUserRole();
  const tNav = useTranslations('nav');
  const t = useTranslations('repository.projectPage.milestoneDetail');
  const tCommon = useTranslations('common');
  const organizationCode = params.organizationCode as string;
  const milestoneId = decodeURIComponent(params.milestoneId as string);
  const now = useMemo(() => new Date(), []);
  const canManageMilestone = !isAuthLoading && isManager;
  const openedFromListView = searchParams.get('view')?.trim() === 'list';
  const { explicitPmsId, shouldTryApi } = useMemo(
    () => parsePmsMilestoneRoute(milestoneId, searchParams),
    [milestoneId, searchParams],
  );

  useEffect(() => {
    setIsClientReady(true);
  }, []);

  const apiRouteContextQuery = useQuery({
    queryKey: ['pms-milestone-detail', 'route-context', milestoneId, explicitPmsId],
    queryFn: async () => fetchProjectMilestoneDetailRouteContext({
      routeMilestoneId: milestoneId,
      pmsId: explicitPmsId,
    }),
    enabled: isClientReady && shouldTryApi,
    staleTime: 0,
  });

  const apiDetailQuery = useQuery({
    queryKey: [
      'pms-milestone-detail',
      'detail',
      apiRouteContextQuery.data?.pmsId,
      apiRouteContextQuery.data?.milestoneId,
    ],
    queryFn: async () => fetchProjectMilestoneDetailResource(apiRouteContextQuery.data!),
    enabled: Boolean(apiRouteContextQuery.data),
    staleTime: 0,
  });

  const assigneeLookupUserIds = useMemo(() => {
    if (!apiDetailQuery.data) {
      return [];
    }

    const milestoneCreatorUserId = apiDetailQuery.data.milestone.createdByUserId?.trim();
    const milestoneTaskAssigneeIds = apiDetailQuery.data.tasks
        .filter((task) => task.milestoneId === apiDetailQuery.data?.milestone.milestoneId)
        .flatMap((task) => parsePmsAssigneeIds(task.assigneeId));

    return Array.from(new Set([
      ...milestoneTaskAssigneeIds,
      ...(milestoneCreatorUserId ? [milestoneCreatorUserId] : []),
    ]));
  }, [apiDetailQuery.data]);

  const userDetailsQuery = useQuery({
    queryKey: ['mgnt-users', 'milestone-detail-assignees', apiDetailQuery.data?.routeContext.pmsId, assigneeLookupUserIds],
    queryFn: async () => resolveProfilesByUserIds(assigneeLookupUserIds),
    enabled: Boolean(apiDetailQuery.data) && assigneeLookupUserIds.length > 0,
    staleTime: 0,
  });

  const { displayNameByUserId, avatarSrcByUserId } = useMemo(() => {
    return buildResolvedUserMapsById(userDetailsQuery.data ?? new Map());
  }, [userDetailsQuery.data]);

  const data = useMemo(() => {
    return buildProjectMilestoneDetailPageData({
      canManage: canManageMilestone,
      detailError: apiDetailQuery.error,
      detailResource: apiDetailQuery.data,
      milestoneId,
      now,
      organizationCode,
      resolvedAssigneeMaps: {
        displayNameByUserId,
        avatarSrcByUserId,
      },
      routeError: apiRouteContextQuery.error,
      tCommon,
      tDetail: t,
      tNav,
    });
  }, [
    canManageMilestone,
    apiDetailQuery.data,
    apiDetailQuery.error,
    apiRouteContextQuery.error,
    avatarSrcByUserId,
    displayNameByUserId,
    milestoneId,
    now,
    organizationCode,
    t,
    tCommon,
    tNav,
  ]);

  const actions = useMemo(() => {
    return createProjectMilestoneDetailScreenActions({
      onBack: async () => {
        if (openedFromListView) {
          router.push(`/og/${organizationCode}/projects/milestones${buildPmsMilestoneQueryString({
            pmsId: apiDetailQuery.data?.routeContext?.pmsId ?? explicitPmsId,
            view: 'list',
          })}`);
          return;
        }

        if (typeof window !== 'undefined' && window.history.length > 1) {
          router.back();
          return;
        }

        router.push(`/og/${organizationCode}/projects/milestones${buildPmsMilestoneQueryString({
          pmsId: apiDetailQuery.data?.routeContext?.pmsId ?? explicitPmsId,
        })}`);
      },
      onEdit: async () => {
        if (!canManageMilestone) {
          return;
        }

        const milestoneSearch = buildPmsMilestoneQueryString(apiDetailQuery.data?.routeContext);
        router.push(`/og/${organizationCode}/projects/milestones/${encodeURIComponent(milestoneId)}/edit${milestoneSearch}`);
      },
      onOpenTicket: async (ticketId) => {
        const matchedTask = apiDetailQuery.data?.tasks.find((task) => String(task.taskId) === ticketId);
        const ticketSearch = buildPmsTicketQueryString({
          pmsId: apiDetailQuery.data?.routeContext.pmsId,
          taskId: matchedTask?.taskId,
          mrInfoSeq: matchedTask?.mrInfoSeq,
        });
        router.push(`${buildPmsTaskDetailPath(organizationCode, ticketId)}${ticketSearch}`);
      },
    });
  }, [apiDetailQuery.data, canManageMilestone, explicitPmsId, milestoneId, openedFromListView, organizationCode, router]);

  if (!isClientReady) {
    return null;
  }

  if (
    shouldTryApi
    && (
      apiRouteContextQuery.isLoading
      || apiDetailQuery.isLoading
      || (assigneeLookupUserIds.length > 0 && userDetailsQuery.isLoading && !userDetailsQuery.data)
    )
  ) {
    return <CenteredSpin />;
  }

  return <ProjectMilestoneDetailScreen data={data} actions={actions} />;
}
