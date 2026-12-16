'use client';

import { useEffect, useMemo, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import CenteredSpin from '@/components/common/centered-spin';
import { useTranslations } from 'next-intl';
import ProjectMilestoneTicketDetailScreen from '@/components/projects/project-milestone-ticket-detail-screen';
import { createProjectMilestoneTicketDetailScreenActions } from '@/components/projects/project-milestone-ticket-detail-screen/actions';
import { parsePmsAssigneeIds } from '@/lib/projects/pms-form-helpers';
import { buildPmsMilestoneQueryString } from '@/lib/projects/pms-milestone-route';
import {
  buildPmsTaskEditPath,
  buildPmsTicketQueryString,
  parsePmsTicketRoute,
  toPositiveInteger,
} from '@/lib/projects/pms-ticket-route';
import { buildRepoBasePath, resolveRepoRouteInfoByProjectId } from '@/lib/utils/repo-route';
import {
  buildResolvedUserMapsById,
  resolveProfilesByUserIds,
} from '@/lib/utils/user-profile-avatar';
import {
  buildProjectMilestoneTicketDetailScreenData,
  fetchProjectMilestoneTicketDetailResource,
  fetchProjectMilestoneTicketRouteContext,
} from './project-milestone-ticket-detail.runtime';
import { getApiClient, getGitMergeRequestsRequestId } from '@/services/apis';
import { deletePmsTask } from '@/services/pms-api';
import { postPmsTicketComment } from '@/services/pms-ticket-detail-api';

export default function ProjectMilestoneTicketDetailPageContent() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const [isClientReady, setIsClientReady] = useState(false);
  const tNav = useTranslations('nav');
  const tDetail = useTranslations('repository.projectPage.milestoneBrowser.ticketDetail');
  const tMilestoneDetail = useTranslations('repository.projectPage.milestoneDetail');
  const tCommon = useTranslations('common');
  const organizationCode = params.organizationCode as string;
  const routeTaskId = decodeURIComponent((params.taskId as string | undefined) ?? (params.ticketId as string));
  const now = useMemo(() => new Date(), []);
  const {
    explicitPmsId,
    explicitTaskId,
    explicitMrInfoSeq,
    shouldTryApi,
  } = useMemo(
    () => parsePmsTicketRoute(routeTaskId, searchParams),
    [routeTaskId, searchParams],
  );

  useEffect(() => {
    setIsClientReady(true);
  }, []);

  const apiRouteContextQuery = useQuery({
    queryKey: ['pms-milestone-ticket-detail', 'route-context', routeTaskId, explicitPmsId, explicitTaskId, explicitMrInfoSeq],
    queryFn: async () => fetchProjectMilestoneTicketRouteContext({
      routeTicketId: routeTaskId,
      pmsId: explicitPmsId,
      taskId: explicitTaskId,
      mrInfoSeq: explicitMrInfoSeq,
    }),
    enabled: isClientReady && shouldTryApi,
    staleTime: 0,
  });

  const apiDetailQuery = useQuery({
    queryKey: [
      'pms-milestone-ticket-detail',
      'detail',
      apiRouteContextQuery.data?.pmsId,
      apiRouteContextQuery.data?.taskId,
      apiRouteContextQuery.data?.mrInfoSeq,
    ],
    queryFn: async () => fetchProjectMilestoneTicketDetailResource(apiRouteContextQuery.data!),
    enabled: Boolean(apiRouteContextQuery.data),
    staleTime: 0,
  });

  const assigneeLookupUserIds = useMemo(() => {
    if (!apiDetailQuery.data) {
      return [];
    }

    const taskCreatorUserId = apiDetailQuery.data.task.creatorUserId?.trim();
    const taskAssigneeIds = parsePmsAssigneeIds(apiDetailQuery.data.task.assigneeId);

    return Array.from(new Set([
      ...taskAssigneeIds,
      ...(taskCreatorUserId ? [taskCreatorUserId] : []),
    ]));
  }, [apiDetailQuery.data]);

  const userDetailsQuery = useQuery({
    queryKey: ['mgnt-users', 'milestone-ticket-detail-assignees', apiDetailQuery.data?.routeContext.pmsId, assigneeLookupUserIds],
    queryFn: async () => resolveProfilesByUserIds(assigneeLookupUserIds),
    enabled: Boolean(apiDetailQuery.data) && assigneeLookupUserIds.length > 0,
    staleTime: 0,
  });

  const resolvedUserById = useMemo(() => {
    return buildResolvedUserMapsById(userDetailsQuery.data ?? new Map()).resolvedUserById;
  }, [userDetailsQuery.data]);

  const data = useMemo(() => {
    return buildProjectMilestoneTicketDetailScreenData({
      detailResource: apiDetailQuery.data,
      detailError: apiDetailQuery.error ?? apiRouteContextQuery.error,
      organizationCode,
      now,
      resolvedUserById,
      tCommon,
      tDetail,
      tMilestoneDetail,
      tNav,
    });
  }, [
    apiDetailQuery.data,
    apiDetailQuery.error,
    apiRouteContextQuery.error,
    now,
    organizationCode,
    resolvedUserById,
    tCommon,
    tDetail,
    tMilestoneDetail,
    tNav,
  ]);

  const detailLinkSearchParams = useMemo(() => {
    return buildPmsTicketQueryString(apiDetailQuery.data?.routeContext);
  }, [apiDetailQuery.data]);
  const projectIdFromQuery = useMemo(() => toPositiveInteger(
    searchParams.get('projectId') ?? searchParams.get('prjId'),
  ), [searchParams]);

  const actions = useMemo(() => {
    return createProjectMilestoneTicketDetailScreenActions({
      onBack: async () => {
        router.back();
      },
      onEdit: async (nextTicketId) => {
        router.push(`${buildPmsTaskEditPath(organizationCode, nextTicketId)}${detailLinkSearchParams}`);
      },
      onDelete: async () => {
        const routeContext = apiDetailQuery.data?.routeContext;

        if (!routeContext) {
          throw new Error(tDetail('messages.deleteFailed'));
        }

        await deletePmsTask(routeContext.pmsId, routeContext.taskId);
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: ['pms-task-list'] }),
          queryClient.invalidateQueries({ queryKey: ['pms-project-tasks', routeContext.pmsId] }),
          queryClient.invalidateQueries({
            queryKey: ['pms-project-task-detail', routeContext.pmsId, routeContext.taskId],
          }),
          queryClient.invalidateQueries({ queryKey: ['pms-milestone-ticket-detail'] }),
        ]);
      },
      onAddComment: async (payload) => {
        const routeContext = apiDetailQuery.data?.routeContext;
        if (!routeContext) {
          throw new Error(tDetail('messages.actionFailed'));
        }

        await postPmsTicketComment({
          queryClient,
          pmsId: routeContext.pmsId,
          threadId: payload.threadId,
          taskId: routeContext.taskId,
          message: payload.text,
        });
      },
      onOpenTaskList: async () => {
        router.push(`/og/${organizationCode}/projects/tasks`);
      },
      onOpenMilestone: async (milestoneId) => {
        router.push(`/og/${organizationCode}/projects/milestones/${encodeURIComponent(milestoneId)}${buildPmsMilestoneQueryString({
          pmsId: apiDetailQuery.data?.routeContext.pmsId,
        })}`);
      },
      onOpenMergeRequest: async (mergeRequestId) => {
        const normalizedMergeRequestId = mergeRequestId.trim();
        if (!normalizedMergeRequestId || normalizedMergeRequestId === '-') {
          return;
        }
        const resolvedRequestId = toPositiveInteger(apiDetailQuery.data?.routeContext.mrInfoSeq)
          ?? toPositiveInteger(normalizedMergeRequestId);
        if (!resolvedRequestId) {
          return;
        }

        let resolvedLinkedProjectId = projectIdFromQuery;
        if (!resolvedLinkedProjectId) {
          try {
            const mrInfoResponse = await getGitMergeRequestsRequestId(getApiClient(), {
              pathParams: {
                requestId: resolvedRequestId,
              },
            });
            resolvedLinkedProjectId = toPositiveInteger(mrInfoResponse?.result?.mrInfo?.prjId);
          } catch {
            resolvedLinkedProjectId = undefined;
          }
        }

        if (!resolvedLinkedProjectId) {
          return;
        }

        const routeInfo = await resolveRepoRouteInfoByProjectId(resolvedLinkedProjectId, organizationCode);
        if (!routeInfo) {
          return;
        }

        const basePath = buildRepoBasePath(organizationCode, routeInfo);
        const query = new URLSearchParams();
        query.set('branch', 'dev');
        router.push(`${basePath}/merge-requests/${encodeURIComponent(String(resolvedRequestId))}?${query.toString()}`);
      },
    });
  }, [
    apiDetailQuery.data,
    detailLinkSearchParams,
    organizationCode,
    projectIdFromQuery,
    queryClient,
    router,
    tDetail,
  ]);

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

  return <ProjectMilestoneTicketDetailScreen data={data} actions={actions} />;
}
