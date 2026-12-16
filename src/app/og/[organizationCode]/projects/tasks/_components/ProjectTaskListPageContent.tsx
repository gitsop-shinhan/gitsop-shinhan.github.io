'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import ProjectTaskListScreen from '@/components/projects/project-task-list-screen';
import type {
  ProjectTaskListFilters,
  ProjectTaskListScreenData,
  ProjectTaskPriority,
  ProjectTaskProgressStatus,
  ProjectTaskSearchCriteria,
  ProjectTaskType,
} from '@/components/projects/project-task-list-screen/types';
import {
  buildPmsTaskListPath,
  resolvePmsTaskListToast,
  toPositiveInteger,
} from '@/lib/projects/pms-ticket-route';
import {
  buildResolvedUserMapsById,
  resolveProfilesByUserIds,
} from '@/lib/utils/user-profile-avatar';
import { fetchPmsProjectMilestones } from '@/services/pms-api';
import { PROJECT_TASK_TYPE_CODES } from '@/lib/projects/task-type';
import { createProjectTaskListPageActions } from '../_actions/project-task-list.actions';
import {
  EMPTY_TASK_LIST_FILTERS,
  buildProjectTaskSearchSuggestions,
  createProjectTaskFilterOptions,
  matchesProjectTaskSearchCriteria,
} from './project-task-list.model';
import {
  buildProjectTaskAssignee,
  fetchProjectTaskListRows,
} from './project-task-list.runtime';

export default function ProjectTaskListPageContent() {
  const queryClient = useQueryClient();
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const tNav = useTranslations('nav');
  const tTask = useTranslations('repository.projectPage.taskList');
  const organizationCode = params.organizationCode as string;

  const [searchCriteria, setSearchCriteria] = useState<ProjectTaskSearchCriteria>({});
  const [filters, setFilters] = useState<ProjectTaskListFilters>(EMPTY_TASK_LIST_FILTERS);
  const [toastType, setToastType] = useState<'created' | null>(null);
  const toastHandledRef = useRef(false);

  useEffect(() => {
    const toast = resolvePmsTaskListToast(searchParams);
    if (toastHandledRef.current || toast !== 'created') {
      return;
    }

    toastHandledRef.current = true;
    setToastType('created');

    const nextSearchParams = new URLSearchParams(searchParams.toString());
    nextSearchParams.delete('toast');
    const nextQuery = nextSearchParams.toString();
    const nextPath = buildPmsTaskListPath(organizationCode);

    router.replace(nextQuery ? `${nextPath}?${nextQuery}` : nextPath, { scroll: false });
  }, [organizationCode, router, searchParams]);

  const taskTypeLabelMap = useMemo<Record<ProjectTaskType, string>>(() => ({
    TASK: tTask('taskTypes.task'),
    BUG: tTask('taskTypes.bug'),
    EPIC: tTask('taskTypes.epic'),
  }), [tTask]);

  const priorityLabelMap = useMemo<Record<ProjectTaskPriority, string>>(() => ({
    low: tTask('priority.low'),
    medium: tTask('priority.medium'),
    high: tTask('priority.high'),
  }), [tTask]);

  const progressStatusFallbackLabelMap = useMemo<Record<ProjectTaskProgressStatus, string>>(() => ({
    in_progress: tTask('progressStatus.inProgress'),
    completed: tTask('progressStatus.completed'),
    not_started: tTask('progressStatus.notStarted'),
  }), [tTask]);

  const {
    data: rawTaskRows = [],
    isError,
    error,
    status,
  } = useQuery({
    queryKey: ['pms-task-list'],
    queryFn: async () => fetchProjectTaskListRows(),
    staleTime: 0,
  });

  const pmsId = toPositiveInteger(searchParams.get('pmsId'));
  const milestoneId = toPositiveInteger(searchParams.get('milestoneId'));
  const showCompletedMilestone = Boolean(pmsId && milestoneId && searchParams.get('status') === 'completed');
  const { data: milestones } = useQuery({
    queryKey: ['pms-project-milestones', pmsId],
    queryFn: () => fetchPmsProjectMilestones(pmsId ?? 0),
    enabled: showCompletedMilestone,
  });
  const scopedRows = useMemo(() => showCompletedMilestone
    ? rawTaskRows.filter((row) => (
      row.pmsId === pmsId && row.milestoneId === milestoneId && row.progressStatus === 'completed'
    ))
    : rawTaskRows, [milestoneId, pmsId, rawTaskRows, showCompletedMilestone]);
  const completedMilestoneLabel = showCompletedMilestone
    ? [
      rawTaskRows.find((row) => row.pmsId === pmsId)?.projectName,
      milestones?.find((milestone) => milestone.milestoneId === milestoneId)?.name ?? '#' + milestoneId,
      progressStatusFallbackLabelMap.completed,
    ].filter(Boolean).join(' · ')
    : undefined;

  const assigneeLookupUserIds = useMemo(
    () => Array.from(new Set(scopedRows.flatMap((row) => row.assignee.userIds))),
    [scopedRows],
  );

  const userDetailsQuery = useQuery({
    queryKey: ['mgnt-users', 'task-list-assignees', assigneeLookupUserIds],
    queryFn: async () => resolveProfilesByUserIds(assigneeLookupUserIds),
    enabled: assigneeLookupUserIds.length > 0,
    staleTime: 0,
  });

  const { displayNameByUserId, avatarSrcByUserId } = useMemo(() => {
    return buildResolvedUserMapsById(userDetailsQuery.data ?? new Map());
  }, [userDetailsQuery.data]);

  const taskRows = useMemo(() => {
    return scopedRows.map((row) => ({
      ...row,
      progressStatusLabel: row.progressStatusLabel.trim() || progressStatusFallbackLabelMap[row.progressStatus],
      assignee: buildProjectTaskAssignee(row.assignee.userIds.join(','), {
        displayNameByUserId,
        avatarSrcByUserId,
      }),
    }));
  }, [avatarSrcByUserId, displayNameByUserId, progressStatusFallbackLabelMap, scopedRows]);

  const searchFilteredRows = useMemo(() => {
    return taskRows.filter((row) => matchesProjectTaskSearchCriteria(row, searchCriteria));
  }, [
    searchCriteria,
    taskRows,
  ]);

  const searchSuggestions = useMemo(() => {
    return {
      projectNames: buildProjectTaskSearchSuggestions(taskRows.map((row) => row.projectName)),
      taskNames: buildProjectTaskSearchSuggestions(taskRows.map((row) => row.taskName)),
      assignees: buildProjectTaskSearchSuggestions(taskRows.map((row) => row.assignee.name)),
      progressStatuses: buildProjectTaskSearchSuggestions(taskRows.map((row) => row.progressStatusLabel)),
    };
  }, [taskRows]);

  const filterOptions = useMemo<ProjectTaskListScreenData['filterOptions']>(() => ({
    projectName: createProjectTaskFilterOptions(searchFilteredRows),
    taskType: PROJECT_TASK_TYPE_CODES.map((value) => ({
      value,
      label: taskTypeLabelMap[value],
    })),
    priority: (['high', 'medium', 'low'] as const).map((value) => ({
      value,
      label: priorityLabelMap[value],
    })),
    progressStatus: buildProjectTaskSearchSuggestions(searchFilteredRows.map((row) => row.progressStatusLabel)).map((value) => ({
      value,
      label: value,
    })),
  }), [
    priorityLabelMap,
    searchFilteredRows,
    taskTypeLabelMap,
  ]);

  const data = useMemo<ProjectTaskListScreenData>(() => {
    return {
      breadcrumbItems: [
        { label: tNav('projects') },
        { label: tTask('title') },
      ],
      title: tTask('title'),
      createButtonLabel: tTask('createButtonLabel'),
      completedMilestoneLabel,
      createdToastMessage: toastType === 'created' ? tTask('detailActivity.created') : undefined,
      isLoading: status === 'pending'
        || (assigneeLookupUserIds.length > 0 && userDetailsQuery.isLoading && !userDetailsQuery.data),
      searchPlaceholder: tTask('searchPlaceholder'),
      emptyDescription: tTask('empty'),
      searchCriteria,
      searchSuggestions,
      rows: searchFilteredRows,
      filters,
      filterOptions,
      errorMessage: isError
        ? (error instanceof Error ? error.message : tTask('actionFailed'))
        : undefined,
    };
  }, [
    assigneeLookupUserIds.length,
    completedMilestoneLabel,
    error,
    filterOptions,
    filters,
    isError,
    searchCriteria,
    searchFilteredRows,
    searchSuggestions,
    status,
    tNav,
    tTask,
    toastType,
    userDetailsQuery.data,
    userDetailsQuery.isLoading,
  ]);

  const actions = useMemo(() => createProjectTaskListPageActions({
    navigate: (href) => router.push(href),
    organizationCode,
    queryClient,
    setFilters,
    setSearchCriteria,
  }), [organizationCode, queryClient, router]);

  return <ProjectTaskListScreen data={data} actions={actions} />;
}
