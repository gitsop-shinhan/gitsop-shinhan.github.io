'use client';

import { useMemo } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import CenteredSpin from '@/components/common/centered-spin';
import { useTranslations } from 'next-intl';
import ProjectMilestoneTicketFormScreen from '@/components/projects/project-milestone-ticket-form-screen';
import { createProjectMilestoneTicketFormScreenActions } from '@/components/projects/project-milestone-ticket-form-screen/actions';
import {
  buildResolvedUserMapsById,
  resolveProfilesByUserIds,
} from '@/lib/utils/user-profile-avatar';
import {
  buildPmsTaskDetailPath,
  buildPmsTicketQueryString,
  parsePmsTicketRoute,
} from '@/lib/projects/pms-ticket-route';
import {
  buildProjectMilestoneTicketEditScreenData,
  fetchProjectMilestoneTicketEditResource,
  fetchProjectMilestoneTicketEditRouteContext,
  submitProjectMilestoneTicketEdit,
} from './project-milestone-ticket-edit.runtime';

export default function ProjectMilestoneTicketEditPageContent() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const tNav = useTranslations('nav');
  const tEdit = useTranslations('repository.projectPage.milestoneTicketEdit');
  const tDetail = useTranslations('repository.projectPage.milestoneBrowser.ticketDetail');
  const tMilestoneDetail = useTranslations('repository.projectPage.milestoneDetail');
  const organizationCode = params.organizationCode as string;
  const routeTaskId = decodeURIComponent((params.taskId as string | undefined) ?? (params.ticketId as string));
  const {
    explicitPmsId,
    explicitTaskId,
    explicitMrInfoSeq,
    shouldTryApi,
  } = useMemo(
    () => parsePmsTicketRoute(routeTaskId, searchParams),
    [routeTaskId, searchParams],
  );

  const apiRouteContextQuery = useQuery({
    queryKey: ['pms-milestone-ticket-edit', 'route-context', routeTaskId, explicitPmsId, explicitTaskId, explicitMrInfoSeq],
    queryFn: async () => fetchProjectMilestoneTicketEditRouteContext({
      routeTicketId: routeTaskId,
      pmsId: explicitPmsId,
      taskId: explicitTaskId,
      mrInfoSeq: explicitMrInfoSeq,
    }),
    enabled: shouldTryApi,
    staleTime: 0,
  });

  const apiDetailQuery = useQuery({
    queryKey: [
      'pms-milestone-ticket-edit',
      'detail',
      apiRouteContextQuery.data?.pmsId,
      apiRouteContextQuery.data?.taskId,
      apiRouteContextQuery.data?.mrInfoSeq,
    ],
    queryFn: async () => fetchProjectMilestoneTicketEditResource(apiRouteContextQuery.data!),
    enabled: Boolean(apiRouteContextQuery.data),
    staleTime: 0,
  });

  const apiDetailLinkSearchParams = useMemo(() => {
    return buildPmsTicketQueryString(apiDetailQuery.data?.routeContext);
  }, [apiDetailQuery.data]);

  const memberUserIds = useMemo(
    () => Array.from(new Set((apiDetailQuery.data?.members ?? []).map((member) => member.userId).filter(Boolean))),
    [apiDetailQuery.data?.members],
  );

  const userDetailsQuery = useQuery({
    queryKey: ['mgnt-users', 'milestone-ticket-edit-members', apiDetailQuery.data?.routeContext.pmsId, memberUserIds],
    queryFn: async () => resolveProfilesByUserIds(memberUserIds),
    enabled: Boolean(apiDetailQuery.data) && memberUserIds.length > 0,
    staleTime: 0,
  });

  const displayNameByUserId = useMemo(() => {
    return buildResolvedUserMapsById(userDetailsQuery.data ?? new Map()).displayNameByUserId;
  }, [userDetailsQuery.data]);

  const data = useMemo(() => {
    return buildProjectMilestoneTicketEditScreenData({
      detailError: apiDetailQuery.error,
      detailLinkSearchParams: apiDetailLinkSearchParams,
      detailResource: apiDetailQuery.data,
      displayNameByUserId,
      organizationCode,
      routeError: apiRouteContextQuery.error,
      tDetail,
      tEdit,
      tMilestoneDetail,
      tNav,
    });
  }, [
    apiDetailLinkSearchParams,
    apiDetailQuery.data,
    apiDetailQuery.error,
    apiRouteContextQuery.error,
    displayNameByUserId,
    organizationCode,
    tDetail,
    tEdit,
    tMilestoneDetail,
    tNav,
  ]);

  const actions = useMemo(() => {
    return createProjectMilestoneTicketFormScreenActions({
      onCancel: async () => {
        const detailSearchParams = apiDetailQuery.data ? apiDetailLinkSearchParams : '';
        const targetTicketId = apiDetailQuery.data ? String(apiDetailQuery.data.routeContext.taskId) : routeTaskId;
        router.push(`${buildPmsTaskDetailPath(organizationCode, targetTicketId)}${detailSearchParams}`);
      },
      onProjectChange: async () => {},
      onSubmit: async (values) => {
        if (!apiDetailQuery.data) {
          throw new Error(tEdit('notFound'));
        }

        const updatedTask = await submitProjectMilestoneTicketEdit({
          detailResource: apiDetailQuery.data,
          values,
        });

        return { ticketId: String(updatedTask.taskId) };
      },
      onSuccess: async (nextTicketId) => {
        const detailSearchParams = apiDetailQuery.data
          ? buildPmsTicketQueryString({
              pmsId: apiDetailQuery.data.routeContext.pmsId,
              taskId: Number(nextTicketId),
              mrInfoSeq: apiDetailQuery.data.routeContext.mrInfoSeq,
            })
          : '';
        router.push(`${buildPmsTaskDetailPath(organizationCode, nextTicketId)}${detailSearchParams}`);
      },
    });
  }, [
    apiDetailLinkSearchParams,
    apiDetailQuery.data,
    organizationCode,
    router,
    routeTaskId,
    tEdit,
  ]);

  if (
    shouldTryApi
    && (
      apiRouteContextQuery.isLoading
      || apiDetailQuery.isLoading
      || (memberUserIds.length > 0 && userDetailsQuery.isLoading && !userDetailsQuery.data)
    )
  ) {
    return <CenteredSpin />;
  }

  return <ProjectMilestoneTicketFormScreen data={data} actions={actions} />;
}
