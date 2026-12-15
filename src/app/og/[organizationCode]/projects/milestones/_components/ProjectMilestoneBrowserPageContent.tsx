'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { App } from 'antd';
import CenteredSpin from '@/components/common/centered-spin';
import { useTranslations } from 'next-intl';
import ProjectMilestoneBrowserScreen from '@/components/projects/project-milestone-browser-screen';
import {
  buildProjectMilestoneDetailScreenDataFromPms,
} from '@/components/projects/project-milestone-detail-screen/model';
import {
  buildProjectMilestoneBrowserTicketDetailPanelDataFromPms,
} from '@/components/projects/project-milestone-browser-screen/ticket-detail.model';
import type {
  ProjectMilestoneListSearchCriteria,
} from '@/components/projects/project-milestone-browser-screen/types';
import {
  getDateDiffInDays,
  getTimelineWindow,
  type MilestoneStatus,
  type MilestoneTimelineScale,
} from '@/lib/projects/milestone-model';
import {
  hasValidMilestoneDateRange,
  partitionMilestoneSummariesByScheduleValidity,
} from '@/lib/projects/milestone-date';
import { useUserRole } from '@/hooks/useUserRole';
import { useAuth } from '@/lib/providers/auth-provider';
import { buildMilestoneTimelineHeaderFromRange } from '@/lib/projects/milestone-timeline-header';
import { parsePmsAssigneeIds } from '@/lib/projects/pms-form-helpers';
import {
  buildMilestonePriorityToneOptions,
  buildMilestoneTicketTypeOptions,
  buildPmsTaskAssigneeOptions,
  buildPmsTaskColumnOptions,
} from '@/lib/projects/pms-task-options';
import {
  normalizePmsTaskPriority,
} from '@/lib/projects/pms-task-normalizer';
import {
  buildPmsMilestoneProjectLabel,
  buildPmsMilestoneSummaries,
} from '@/lib/projects/pms-milestone-runtime';
import { toPositiveInteger } from '@/lib/projects/pms-ticket-route';
import { resolveProjectOptionLabel } from '@/lib/projects/project-display';
import { normalizeProjectTaskTypeCode } from '@/lib/projects/task-type';
import { buildRepoBasePath, resolveRepoRouteInfoByProjectId } from '@/lib/utils/repo-route';
import {
  buildResolvedUserMapsById,
  resolveProfilesByUserIds,
} from '@/lib/utils/user-profile-avatar';
import { getApiClient, getGitMergeRequestsRequestId } from '@/services/apis';
import { createProjectMilestoneBrowserPageActions } from '../_actions/project-milestone-browser.actions';
import {
  fetchMilestoneBrowserProjectResource,
  fetchMilestoneBrowserProjects,
  fetchMilestoneBrowserTicketDetailResource,
} from './project-milestone-browser.runtime';
import {
  buildMilestoneListSearchSuggestions,
  buildVisibleMilestoneListRows,
  MILESTONE_BROWSER_LIST_PAGE_SIZE,
  matchesMilestoneListSearchCriteria,
} from './project-milestone-browser-list.model';
import {
  buildMilestoneTimelineRows,
} from './project-milestone-browser-timeline.model';

const formatDateAsIsoDay = (value: Date) => {
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, '0');
  const day = String(value.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const shiftDateByDays = (baseDate: Date, dayOffset: number) => {
  const next = new Date(baseDate);
  next.setDate(next.getDate() + dayOffset);
  return next;
};

const DEFAULT_TIMELINE_WINDOW_EXPANSION = {
  prevChunks: 1,
  nextChunks: 1,
};

const getDefaultTimelineWindowExpansion = () => ({
  ...DEFAULT_TIMELINE_WINDOW_EXPANSION,
});

const resolveMilestoneBrowserViewMode = (value: string | null | undefined): 'timeline' | 'list' => {
  return value === 'list' ? 'list' : 'timeline';
};

export default function ProjectMilestoneBrowserPageContent() {
  const { message: messageApi } = App.useApp();
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { isLoading: isAuthLoading } = useAuth();
  const { isManager } = useUserRole();
  const tNav = useTranslations('nav');
  const t = useTranslations('repository.projectPage.milestoneBrowser');
  const tMilestoneDetail = useTranslations('repository.projectPage.milestoneDetail');
  const tTicketDetail = useTranslations('repository.projectPage.milestoneBrowser.ticketDetail');
  const tCommon = useTranslations('common');
  const organizationCode = params.organizationCode as string;
  const queryProjectId = searchParams.get('projectId')?.trim()
    || searchParams.get('selectedProjectKey')?.trim()
    || '';
  const queryViewMode = resolveMilestoneBrowserViewMode(searchParams.get('view')?.trim());
  const now = useMemo(() => new Date(), []);
  const canManageMilestone = !isAuthLoading && isManager;
  const blockedInvalidProjectIdsRef = useRef(new Set<string>());
  const lastStableProjectIdRef = useRef<string | undefined>(undefined);

  const [selectedProjectId, setSelectedProjectId] = useState<string>();
  const [selectedViewMode, setSelectedViewMode] = useState<'timeline' | 'list'>(queryViewMode);
  const [timelineScale, setTimelineScale] = useState<MilestoneTimelineScale>('month');
  const [timelineStatusFilter, setTimelineStatusFilter] = useState('all');
  const [referenceDate, setReferenceDate] = useState<Date>(now);
  const [timelineWindowExpansion, setTimelineWindowExpansion] = useState(getDefaultTimelineWindowExpansion);
  const [timelineSearchCriteria, setTimelineSearchCriteria] = useState<ProjectMilestoneListSearchCriteria>({});
  const [listSearchCriteria, setListSearchCriteria] = useState<ProjectMilestoneListSearchCriteria>({});
  const [listStatusFilters, setListStatusFilters] = useState<MilestoneStatus[]>([]);
  const [visibleCount, setVisibleCount] = useState(MILESTONE_BROWSER_LIST_PAGE_SIZE);
  const [selectedMilestoneId, setSelectedMilestoneId] = useState<string>();
  const [selectedTicketId, setSelectedTicketId] = useState<string>();

  const projectsQuery = useQuery({
    queryKey: ['pms-projects', 'milestones-browser'],
    queryFn: fetchMilestoneBrowserProjects,
    staleTime: 0,
  });

  const approvedProjects = useMemo(() => {
    return projectsQuery.data ?? [];
  }, [projectsQuery.data]);

  const selectedProjectNumericId = useMemo(() => {
    const parsed = Number(selectedProjectId);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
  }, [selectedProjectId]);

  const projectResourceQuery = useQuery({
    queryKey: ['pms-milestones', 'project-resource', selectedProjectNumericId],
    queryFn: async () => fetchMilestoneBrowserProjectResource(selectedProjectNumericId ?? 0),
    enabled: typeof selectedProjectNumericId === 'number' && selectedProjectNumericId > 0,
    staleTime: 0,
  });

  const selectedTicketTask = useMemo(() => {
    if (!selectedTicketId) {
      return undefined;
    }

    return projectResourceQuery.data?.tasks.find((task) => String(task.taskId) === selectedTicketId);
  }, [projectResourceQuery.data?.tasks, selectedTicketId]);

  const assigneeLookupUserIds = useMemo(() => {
    const taskAssigneeUserIds = (projectResourceQuery.data?.tasks ?? [])
      .flatMap((task) => parsePmsAssigneeIds(task.assigneeId));
    const milestoneCreatorUserIds = (projectResourceQuery.data?.milestones ?? [])
      .map((milestone) => milestone.createdByUserId?.trim())
      .filter((userId): userId is string => Boolean(userId));

    return Array.from(new Set([
      ...taskAssigneeUserIds,
      ...milestoneCreatorUserIds,
    ]));
  }, [projectResourceQuery.data?.milestones, projectResourceQuery.data?.tasks]);

  const userDetailsQuery = useQuery({
    queryKey: ['mgnt-users', 'milestone-browser-assignees', selectedProjectNumericId, assigneeLookupUserIds],
    queryFn: async () => resolveProfilesByUserIds(assigneeLookupUserIds),
    enabled: typeof selectedProjectNumericId === 'number'
      && selectedProjectNumericId > 0
      && assigneeLookupUserIds.length > 0,
    staleTime: 0,
  });

  const {
    displayNameByUserId,
    avatarSrcByUserId,
    resolvedUserById,
  } = useMemo(() => {
    return buildResolvedUserMapsById(userDetailsQuery.data ?? new Map());
  }, [userDetailsQuery.data]);

  const selectedTicketDetailQuery = useQuery({
    queryKey: [
      'pms-milestones',
      'ticket-detail',
      selectedProjectNumericId,
      projectResourceQuery.dataUpdatedAt,
      selectedTicketTask?.taskId,
      selectedTicketTask?.mrInfoSeq,
      selectedTicketTask?.updatedAt,
    ],
    queryFn: async () => fetchMilestoneBrowserTicketDetailResource({
      pmsId: selectedProjectNumericId ?? 0,
      projectResource: projectResourceQuery.data!,
      task: selectedTicketTask!,
    }),
    enabled: typeof selectedProjectNumericId === 'number'
      && selectedProjectNumericId > 0
      && Boolean(projectResourceQuery.data)
      && typeof selectedTicketTask?.taskId === 'number'
      && selectedTicketTask.taskId > 0,
    staleTime: 0,
  });

  useEffect(() => {
    if (selectedProjectId && !approvedProjects.some((project) => String(project.pmsId) === selectedProjectId)) {
      if (lastStableProjectIdRef.current === selectedProjectId) {
        lastStableProjectIdRef.current = undefined;
      }
      setSelectedProjectId(undefined);
    }
  }, [approvedProjects, selectedProjectId]);

  useEffect(() => {
    if (!queryProjectId) {
      return;
    }

    const isValidQueryProject = approvedProjects.some((project) => String(project.pmsId) === queryProjectId);
    if (
      isValidQueryProject
      && selectedProjectId !== queryProjectId
      && !blockedInvalidProjectIdsRef.current.has(queryProjectId)
    ) {
      setSelectedProjectId(queryProjectId);
    }
  }, [approvedProjects, queryProjectId, selectedProjectId]);

  useEffect(() => {
    setSelectedViewMode((current) => (current === queryViewMode ? current : queryViewMode));
  }, [queryViewMode]);

  useEffect(() => {
    const nextParams = new URLSearchParams(searchParams.toString());
    if (selectedViewMode === 'list') {
      nextParams.set('view', 'list');
    } else {
      nextParams.delete('view');
    }

    const currentQuery = searchParams.toString();
    const nextQuery = nextParams.toString();
    if (currentQuery === nextQuery) {
      return;
    }

    router.replace(
      `/og/${organizationCode}/projects/milestones${nextQuery ? `?${nextQuery}` : ''}`,
      { scroll: false },
    );
  }, [organizationCode, router, searchParams, selectedViewMode]);

  useEffect(() => {
    if (selectedProjectId || queryProjectId) {
      return;
    }

    if (typeof window === 'undefined') {
      return;
    }

    const project = approvedProjects.find(item => !blockedInvalidProjectIdsRef.current.has(String(item.pmsId)));
    if (project) setSelectedProjectId(String(project.pmsId));
  }, [approvedProjects, queryProjectId, selectedProjectId]);

  useEffect(() => {
    setVisibleCount(MILESTONE_BROWSER_LIST_PAGE_SIZE);
  }, [listSearchCriteria, listStatusFilters, selectedProjectId]);

  useEffect(() => {
    setTimelineWindowExpansion(getDefaultTimelineWindowExpansion());
  }, [selectedProjectId]);

  const projectOptions = useMemo(() => {
    return approvedProjects.map((project) => ({
      value: String(project.pmsId),
      label: buildPmsMilestoneProjectLabel(project),
    }));
  }, [approvedProjects]);

  const activeProject = useMemo(() => {
    if (!selectedProjectId) {
      return undefined;
    }

    return approvedProjects.find((project) => String(project.pmsId) === selectedProjectId);
  }, [approvedProjects, selectedProjectId]);

  useEffect(() => {
    if (!selectedProjectId || !projectResourceQuery.data) {
      return;
    }

    const invalidMilestones = projectResourceQuery.data.milestones.filter((milestone) => (
      !hasValidMilestoneDateRange(milestone.startDate, milestone.endDate)
    ));

    if (invalidMilestones.length === 0) {
      lastStableProjectIdRef.current = selectedProjectId;
      return;
    }

    blockedInvalidProjectIdsRef.current.add(selectedProjectId);

    const invalidMilestoneLabels = invalidMilestones.slice(0, 5).map((milestone) => `ML-${milestone.milestoneId}`);
    const remainingCount = invalidMilestones.length - invalidMilestoneLabels.length;
    const activeProjectLabel = activeProject ? resolveProjectOptionLabel(activeProject) : selectedProjectId;

    messageApi.warning(
      `일정 데이터가 올바르지 않은 마일스톤이 있어 프로젝트를 열지 않았습니다. 프로젝트: ${activeProjectLabel} / 마일스톤: ${invalidMilestoneLabels.join(', ')}${remainingCount > 0 ? ` 외 ${remainingCount}건` : ''}`,
    );

    setTimelineSearchCriteria({});
    setListSearchCriteria({});
    setListStatusFilters([]);
    setReferenceDate(now);
    setTimelineWindowExpansion(getDefaultTimelineWindowExpansion());
    setSelectedMilestoneId(undefined);
    setSelectedTicketId(undefined);
    setSelectedProjectId(
      lastStableProjectIdRef.current && lastStableProjectIdRef.current !== selectedProjectId
        ? lastStableProjectIdRef.current
        : undefined,
    );
  }, [
    activeProject,
    messageApi,
    now,
    projectResourceQuery.data,
    selectedProjectId,
  ]);

  const summaries = useMemo(() => {
    if (!projectResourceQuery.data) {
      return [];
    }

    return buildPmsMilestoneSummaries(projectResourceQuery.data, now, {
      displayNameByUserId,
      avatarSrcByUserId,
    });
  }, [avatarSrcByUserId, displayNameByUserId, now, projectResourceQuery.data]);

  const { validSummaries: validTimelineSummaries } = useMemo(() => {
    return partitionMilestoneSummariesByScheduleValidity(summaries);
  }, [summaries]);

  const filteredListSummaries = useMemo(() => {
    return summaries.filter((summary) => {
      if (listStatusFilters.length > 0 && !listStatusFilters.includes(summary.status)) {
        return false;
      }

      return matchesMilestoneListSearchCriteria(summary, listSearchCriteria);
    });
  }, [listSearchCriteria, listStatusFilters, summaries]);

  const listSearchSuggestions = useMemo(() => {
    return buildMilestoneListSearchSuggestions(summaries);
  }, [summaries]);

  const filteredTimelineSummaries = useMemo(() => {
    return validTimelineSummaries.filter((summary) => {
      if (timelineStatusFilter !== 'all' && summary.status !== timelineStatusFilter) {
        return false;
      }

      return matchesMilestoneListSearchCriteria(summary, timelineSearchCriteria);
    });
  }, [timelineSearchCriteria, timelineStatusFilter, validTimelineSummaries]);

  useEffect(() => {
    if (!selectedMilestoneId) {
      return;
    }

    if (!summaries.some((summary) => summary.milestone.id === selectedMilestoneId)) {
      setSelectedMilestoneId(undefined);
    }
  }, [selectedMilestoneId, summaries]);

  useEffect(() => {
    if (!selectedTicketId) {
      return;
    }

    const selectedTicket = projectResourceQuery.data?.tasks.find((task) => String(task.taskId) === selectedTicketId);
    if (!selectedTicket) {
      setSelectedTicketId(undefined);
    }
  }, [projectResourceQuery.data?.tasks, selectedTicketId]);

  const timelineHeader = useMemo(
    () => {
      const baseWindow = getTimelineWindow(timelineScale, referenceDate);
      const baseSpanDays = Math.max(1, getDateDiffInDays(baseWindow.startDate, baseWindow.endDate) + 1);
      const expandedStartDate = shiftDateByDays(
        baseWindow.startDate,
        -(timelineWindowExpansion.prevChunks * baseSpanDays),
      );
      const expandedEndDate = shiftDateByDays(
        baseWindow.endDate,
        timelineWindowExpansion.nextChunks * baseSpanDays,
      );

      return buildMilestoneTimelineHeaderFromRange(
        timelineScale,
        expandedStartDate,
        expandedEndDate,
        now,
      );
    },
    [now, referenceDate, timelineScale, timelineWindowExpansion.nextChunks, timelineWindowExpansion.prevChunks],
  );

  const timelineRows = useMemo(() => {
    return buildMilestoneTimelineRows(
      filteredTimelineSummaries,
      timelineHeader.startDate,
      timelineHeader.endDate,
      (count) => t('timeline.completedTickets', { count }),
    );
  }, [filteredTimelineSummaries, t, timelineHeader.endDate, timelineHeader.startDate]);

  const visibleListRows = useMemo(() => {
    return buildVisibleMilestoneListRows(filteredListSummaries, visibleCount);
  }, [filteredListSummaries, visibleCount]);

  const detailPanel = useMemo(() => {
    if (!selectedMilestoneId || !projectResourceQuery.data) {
      return undefined;
    }

    const selectedMilestone = projectResourceQuery.data.milestones
      .find((milestone) => String(milestone.milestoneId) === selectedMilestoneId);
    if (!selectedMilestone) {
      return undefined;
    }

    const detail = buildProjectMilestoneDetailScreenDataFromPms({
      resource: projectResourceQuery.data,
      milestoneId: selectedMilestoneId,
      organizationCode,
      tNav,
      tDetail: tMilestoneDetail,
      tCommon,
      now,
      resolvedAssigneeMaps: {
        displayNameByUserId,
        avatarSrcByUserId,
      },
    });

    if (detail.errorMessage) {
      return undefined;
    }

    const sortedColumns = [...projectResourceQuery.data.columns].sort((left, right) => left.orderNo - right.orderNo);

    return {
      milestoneId: selectedMilestoneId,
      detail,
      ticketProgressStatusOptions: buildPmsTaskColumnOptions(sortedColumns),
      editForm: canManageMilestone
        ? {
            projectLabel: buildPmsMilestoneProjectLabel(projectResourceQuery.data.project),
            name: selectedMilestone.name,
            description: selectedMilestone.description ?? '',
            ticketIds: projectResourceQuery.data.tasks
              .filter((task) => String(task.milestoneId) === selectedMilestoneId)
              .map((task) => `${String(projectResourceQuery.data.project.pmsId)}:${String(task.taskId)}`),
            ticketOptions: projectResourceQuery.data.tasks.map((task) => ({
              value: `${String(projectResourceQuery.data.project.pmsId)}:${String(task.taskId)}`,
              label: task.title || `TICKET-${String(task.taskId)}`,
              secondaryLabel: `TICKET-${String(task.taskId)}`,
            })),
            startDate: selectedMilestone.startDate,
            endDate: selectedMilestone.endDate,
          }
        : undefined,
    };
  }, [
    avatarSrcByUserId,
    canManageMilestone,
    displayNameByUserId,
    now,
    organizationCode,
    projectResourceQuery.data,
    selectedMilestoneId,
    tCommon,
    tMilestoneDetail,
    tNav,
  ]);

  const ticketDetailPanel = useMemo(() => {
    if (!selectedTicketDetailQuery.data) {
      return undefined;
    }

    const panel = buildProjectMilestoneBrowserTicketDetailPanelDataFromPms({
      resource: selectedTicketDetailQuery.data,
      tDetail: tTicketDetail,
      tMilestoneDetail,
      tCommon,
      now,
      resolvedUserById,
    });

    const { project, task, members, columns } = selectedTicketDetailQuery.data;
    const sortedColumns = [...columns].sort((left, right) => left.orderNo - right.orderNo);
    const progressStatus = typeof task.statusColumnId === 'number'
      ? String(task.statusColumnId)
      : undefined;

    return {
      ...panel,
      editForm: {
        projectLabel: buildPmsMilestoneProjectLabel(project),
        title: task.title,
        description: task.description ?? '',
        ticketType: normalizeProjectTaskTypeCode(task.type),
        progressStatus,
        priority: normalizePmsTaskPriority(task.priority),
        assigneeIds: parsePmsAssigneeIds(task.assigneeId),
        ticketTypeOptions: buildMilestoneTicketTypeOptions(tMilestoneDetail),
        progressStatusOptions: buildPmsTaskColumnOptions(sortedColumns),
        priorityOptions: buildMilestonePriorityToneOptions(tMilestoneDetail),
        assigneeOptions: buildPmsTaskAssigneeOptions(members, {
          displayNameByUserId,
        }),
      },
    };
  }, [
    displayNameByUserId,
    now,
    resolvedUserById,
    selectedTicketDetailQuery.data,
    tCommon,
    tMilestoneDetail,
    tTicketDetail,
  ]);

  const data = useMemo(() => ({
    breadcrumbItems: [
      { label: tNav('projects') },
      { label: tNav('milestones') },
    ],
    title: t('title'),
    canManage: canManageMilestone,
    projectOptions,
    selectedProjectId,
    activeProjectTitle: activeProject ? buildPmsMilestoneProjectLabel(activeProject) : undefined,
    createButtonLabel: t('createButtonLabel'),
    viewModeOptions: [
      { value: 'timeline', label: t('viewMode.timeline') },
      { value: 'list', label: t('viewMode.list') },
    ],
    selectedViewMode,
    listSearchCriteria,
    listSearchSuggestions,
    listSearchPlaceholder: t('listSearchPlaceholder'),
    listStatusOptions: [
      { value: 'in_progress', label: t('status.inProgress') },
      { value: 'not_started', label: t('status.notStarted') },
      { value: 'completed', label: t('status.completed') },
    ],
    listStatusFilters,
    exportButtonLabel: t('exportButtonLabel'),
    emptyDescription: t('empty'),
    listRows: visibleListRows,
    listInfinite: {
      hasNextPage: visibleCount < filteredListSummaries.length,
      isInitialLoading: projectsQuery.isLoading || projectResourceQuery.isLoading,
      isFetchingNextPage: false,
      isLoadMoreError: false,
    },
    detailPanel,
    ticketDetailPanel,
    timeline: {
      projectTitle: activeProject ? buildPmsMilestoneProjectLabel(activeProject) : t('emptyProjectTitle'),
      searchCriteria: timelineSearchCriteria,
      searchPlaceholder: t('listSearchPlaceholder'),
      statusOptions: [
        { value: 'all', label: t('timeline.statusOptions.all') },
        { value: 'in_progress', label: t('status.inProgress') },
        { value: 'not_started', label: t('status.notStarted') },
        { value: 'completed', label: t('status.completed') },
      ],
      selectedStatus: timelineStatusFilter,
      scaleOptions: [
        { value: 'month', label: t('timeline.scale.month') },
        { value: 'quarter', label: t('timeline.scale.quarter') },
        { value: 'year', label: t('timeline.scale.year') },
      ],
      selectedScale: timelineScale,
      todayButtonLabel: t('timeline.todayButtonLabel'),
      previousButtonLabel: t('timeline.previousButtonLabel'),
      nextButtonLabel: t('timeline.nextButtonLabel'),
      periodLabel: timelineHeader.periodLabel,
      headerGroups: timelineHeader.headerGroups,
      headerCells: timelineHeader.headerCells,
      windowStartDate: formatDateAsIsoDay(timelineHeader.startDate),
      windowEndDate: formatDateAsIsoDay(timelineHeader.endDate),
      rows: timelineRows,
      todayOffsetPercent: timelineHeader.todayOffsetPercent,
    },
    errorMessage: (() => {
      const error = projectsQuery.error ?? projectResourceQuery.error;
      return error instanceof Error ? error.message : undefined;
    })(),
  }), [
    activeProject,
    canManageMilestone,
    filteredListSummaries.length,
    listSearchCriteria,
    listSearchSuggestions,
    listStatusFilters,
    projectOptions,
    projectResourceQuery.error,
    projectResourceQuery.isLoading,
    projectsQuery.error,
    projectsQuery.isLoading,
    selectedProjectId,
    selectedViewMode,
    t,
    tNav,
    timelineHeader.headerCells,
    timelineHeader.headerGroups,
    timelineHeader.endDate,
    timelineHeader.periodLabel,
    timelineHeader.startDate,
    timelineHeader.todayOffsetPercent,
    timelineRows,
    timelineScale,
    timelineSearchCriteria,
    timelineStatusFilter,
    visibleCount,
    detailPanel,
    ticketDetailPanel,
    visibleListRows,
  ]);

  const actions = useMemo(() => {
    return {
      ...createProjectMilestoneBrowserPageActions({
        filteredListSummaries,
        navigate: (href) => router.push(href),
        canManageMilestones: canManageMilestone,
        organizationCode,
        projectMilestones: projectResourceQuery.data?.milestones,
        projectTasks: projectResourceQuery.data?.tasks,
        queryClient,
        selectedProjectNumericId,
        selectedViewMode,
        setListSearchCriteria,
        setListStatusFilters,
        setReferenceDate,
        setTimelineWindowExpansion,
        setSelectedMilestoneId,
        setSelectedProjectId,
        setSelectedTicketId,
        setSelectedViewMode,
        setTimelineScale,
        setTimelineSearchCriteria,
        setTimelineStatusFilter,
        setVisibleCount,
        tMilestoneBrowser: t,
        timelineScale,
      }),
      onOpenTicketPanelMergeRequest: async (mergeRequestId: string) => {
        const normalizedMergeRequestId = mergeRequestId.trim();
        if (!normalizedMergeRequestId || normalizedMergeRequestId === '-') {
          return;
        }

        const resolvedRequestId = toPositiveInteger(selectedTicketTask?.mrInfoSeq)
          ?? toPositiveInteger(normalizedMergeRequestId);
        if (!resolvedRequestId) {
          return;
        }

        let resolvedLinkedProjectId: number | undefined;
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
    };
  }, [
    canManageMilestone,
    filteredListSummaries,
    organizationCode,
    projectResourceQuery.data?.milestones,
    projectResourceQuery.data?.tasks,
    queryClient,
    router,
    selectedProjectNumericId,
    selectedViewMode,
    selectedTicketTask?.mrInfoSeq,
    timelineScale,
    t,
  ]);

  if (
    projectsQuery.isLoading
    || (selectedProjectId && projectResourceQuery.isLoading && !projectResourceQuery.data)
    || (
      selectedProjectId
      && assigneeLookupUserIds.length > 0
      && userDetailsQuery.isLoading
      && !userDetailsQuery.data
    )
  ) {
    return <CenteredSpin />;
  }

  return (
    <ProjectMilestoneBrowserScreen
      data={data}
      actions={actions}
    />
  );
}
