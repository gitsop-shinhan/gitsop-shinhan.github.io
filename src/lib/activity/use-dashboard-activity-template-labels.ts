'use client';

import { useMemo } from 'react';
import { useQueries, useQuery } from '@tanstack/react-query';
import { resolveLinkedTicketSummaryLabel } from '@/lib/merge-requests/linked-ticket-summary-label';
import { resolveProjectOptionLabel } from '@/lib/projects/project-display';
import {
  buildDashboardActivityTicketLookupKey,
} from '@/lib/activity/dashboard-activity-context';
import {
  collectMilestoneTaskIds,
  fetchMilestoneTemplateLabelMapsByTaskIds,
} from '@/lib/activity/milestone-template-labels';
import type { DashboardActivityApiItem } from '@/lib/activity/dashboard';
import {
  fetchPmsProjectDetail,
  fetchPmsTaskDetailByTaskId,
} from '@/services/pms-api';

const toPositiveInteger = (value: unknown) => {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return undefined;
  }
  return Math.floor(parsed);
};

const normalizeObject = (value?: string) => String(value ?? '').trim().toUpperCase();

export const useDashboardActivityTemplateLabels = (
  activityList: DashboardActivityApiItem[],
) => {
  const pmsProjectIds = useMemo(() => {
    const ids = new Set<number>();

    activityList.forEach((item) => {
      const object = normalizeObject(item.object);
      if (object !== 'PROJECT') {
        return;
      }

      const projectId = toPositiveInteger(item.projectId);
      if (projectId) {
        ids.add(projectId);
      }
    });

    return [...ids];
  }, [activityList]);

  const pmsTicketTaskIds = useMemo(() => {
    const ids = new Set<number>();

    activityList.forEach((item) => {
      const object = normalizeObject(item.object);
      if (object !== 'TICKET' && object !== 'TICKET_COMMENT') {
        return;
      }

      const taskId = toPositiveInteger(item.taskId);
      if (taskId) {
        ids.add(taskId);
      }
    });

    return [...ids];
  }, [activityList]);

  const pmsMilestoneTaskIds = useMemo(
    () => collectMilestoneTaskIds(activityList),
    [activityList],
  );

  const pmsProjectQueries = useQueries({
    queries: pmsProjectIds.map((projectId) => ({
      queryKey: ['dashboardActivityPmsProjectLabel', projectId],
      queryFn: () => fetchPmsProjectDetail(projectId),
      staleTime: 60 * 1000,
    })),
  });

  const pmsTicketQueries = useQueries({
    queries: pmsTicketTaskIds.map((taskId) => ({
      queryKey: ['dashboardActivityPmsTicketLabels', taskId],
      queryFn: async () => {
        const task = await fetchPmsTaskDetailByTaskId(taskId);
        const project = await fetchPmsProjectDetail(task.pmsId);

        return {
          taskId: task.taskId,
          projectId: task.pmsId,
          projectLabel: resolveProjectOptionLabel(project),
          ticketLabel: resolveLinkedTicketSummaryLabel({
            taskTitle: task.title,
            taskId: task.taskId,
          }) ?? `TICKET-${String(task.taskId)}`,
        };
      },
      enabled: taskId > 0,
      staleTime: 60 * 1000,
    })),
  });

  const pmsMilestoneLabelsQuery = useQuery({
    queryKey: ['dashboardActivityMilestoneLabels', ...pmsMilestoneTaskIds],
    queryFn: () => fetchMilestoneTemplateLabelMapsByTaskIds(pmsMilestoneTaskIds),
    enabled: pmsMilestoneTaskIds.length > 0,
    staleTime: 60 * 1000,
  });

  const projectLabels = useMemo(() => (
    pmsProjectIds.reduce<Record<number, string>>((acc, projectId, index) => {
      const project = pmsProjectQueries[index]?.data;
      if (!project) {
        return acc;
      }

      acc[projectId] = resolveProjectOptionLabel(project);
      return acc;
    }, {})
  ), [pmsProjectIds, pmsProjectQueries]);

  const ticketLabels = useMemo(() => (
    pmsTicketTaskIds.reduce<Record<number, string>>((acc, taskId, index) => {
      const ticket = pmsTicketQueries[index]?.data;
      const lookupKey = buildDashboardActivityTicketLookupKey({ taskId });
      if (!ticket || !lookupKey) {
        return acc;
      }

      acc[lookupKey] = ticket.ticketLabel;
      return acc;
    }, {})
  ), [pmsTicketQueries, pmsTicketTaskIds]);

  const ticketProjectLabelsByTaskId = useMemo(() => (
    pmsTicketTaskIds.reduce<Record<number, string>>((acc, taskId, index) => {
      const ticket = pmsTicketQueries[index]?.data;
      const lookupKey = buildDashboardActivityTicketLookupKey({ taskId });
      if (!ticket || !lookupKey) {
        return acc;
      }

      acc[lookupKey] = ticket.projectLabel;
      return acc;
    }, {})
  ), [pmsTicketQueries, pmsTicketTaskIds]);

  const ticketProjectIdsByTaskId = useMemo(() => (
    pmsTicketTaskIds.reduce<Record<number, number>>((acc, taskId, index) => {
      const ticket = pmsTicketQueries[index]?.data;
      const lookupKey = buildDashboardActivityTicketLookupKey({ taskId });
      if (!ticket || !lookupKey || !Number.isFinite(ticket.projectId) || ticket.projectId <= 0) {
        return acc;
      }

      acc[lookupKey] = ticket.projectId;
      return acc;
    }, {})
  ), [pmsTicketQueries, pmsTicketTaskIds]);

  const isLoading = pmsProjectQueries.some((query) => query.isLoading)
    || pmsTicketQueries.some((query) => query.isLoading)
    || pmsMilestoneLabelsQuery.isLoading;

  return {
    projectLabels,
    ticketLabels,
    ticketProjectLabelsByTaskId,
    ticketProjectIdsByTaskId,
    pmsProjectIdsByTaskId: pmsMilestoneLabelsQuery.data?.pmsProjectIdsByTaskId ?? {},
    pmsLabelsByTaskId: pmsMilestoneLabelsQuery.data?.pmsLabelsByTaskId ?? {},
    milestoneLabelsByTaskId: pmsMilestoneLabelsQuery.data?.milestoneLabelsByTaskId ?? {},
    milestoneIdsByTaskId: pmsMilestoneLabelsQuery.data?.milestoneIdsByTaskId ?? {},
    isLoading,
  };
};
