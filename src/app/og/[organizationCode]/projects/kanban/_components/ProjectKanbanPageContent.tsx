'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { App } from 'antd';
import { useTranslations } from 'next-intl';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import ProjectKanbanScreen from '@/components/projects/project-kanban-screen';
import { buildProjectTicketDetailPanelDataFromPmsTicketResource } from '@/components/projects/project-ticket-detail-panel/model';
import type { ProjectTaskCreateFormValues } from '@/components/projects/project-task-create-screen/types';
import type {
  ProjectKanbanScreenData,
} from '@/components/projects/project-kanban-screen/types';
import { parsePmsAssigneeIds } from '@/lib/projects/pms-form-helpers';
import { buildPmsMilestoneProjectLabel } from '@/lib/projects/pms-milestone-runtime';
import { buildPmsMilestoneDetailPath, buildPmsMilestoneQueryString } from '@/lib/projects/pms-milestone-route';
import { toPositiveInteger } from '@/lib/projects/pms-ticket-route';
import {
  normalizePmsTaskPriority,
} from '@/lib/projects/pms-task-normalizer';
import {
  buildMilestonePriorityToneOptions,
  buildMilestoneTicketTypeOptions,
  buildPmsTaskAssigneeOptions,
  buildPmsTaskColumnOptions,
} from '@/lib/projects/pms-task-options';
import { normalizeProjectTaskTypeCode } from '@/lib/projects/task-type';
import { buildRepoBasePath, resolveRepoRouteInfoByProjectId } from '@/lib/utils/repo-route';
import {
  buildResolvedUserMapsById,
  resolveProfilesByUserIds,
  resolveProfilesByUserNames,
} from '@/lib/utils/user-profile-avatar';
import { getApiClient, getGitMergeRequestsRequestId } from '@/services/apis';
import { buildProjectSelectOptions } from '@/lib/projects/project-kanban-select';
import {
  createPmsTicketDetailResource,
  fetchPmsTicketActivityData,
} from '@/services/pms-ticket-detail-api';
import { createProjectKanbanPageActions } from '../_actions/project-kanban.actions';
import ProjectKanbanTaskDrawers from './ProjectKanbanTaskDrawers';
import {
  buildApprovedProjects,
  buildCardEntryByKey,
  buildCardsByColumnId,
  buildKanbanColumns,
  buildSelectedCardDetail,
  DEFAULT_FILTER_KEY,
  MAX_COLUMN_TITLE_LENGTH,
  MAX_KANBAN_COLUMN_COUNT,
  NO_PROJECT_KEY,
  type ProjectKanbanSortKey,
  type ProjectKanbanTaskEditState,
} from './project-kanban.model';
import {
  fetchProjectKanbanColumns,
  fetchProjectKanbanMembers,
  fetchProjectKanbanMilestones,
  fetchProjectKanbanProjects,
  fetchProjectKanbanTaskDetail,
  fetchProjectKanbanTasks,
  resolveProjectKanbanErrorMessage,
} from './project-kanban.runtime';

export default function ProjectKanbanPageContent() {
  const queryClient = useQueryClient();
  const { message: messageApi } = App.useApp();
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const tNav = useTranslations('nav');
  const tKanban = useTranslations('repository.projectPage.kanban');
  const tTaskCreate = useTranslations('repository.projectPage.taskCreate');
  const tTaskEdit = useTranslations('repository.projectPage.taskEdit');
  const tTicketDetail = useTranslations('repository.projectPage.milestoneBrowser.ticketDetail');
  const tMilestoneDetail = useTranslations('repository.projectPage.milestoneDetail');
  const tCommon = useTranslations('common');
  const organizationCode = String(params.organizationCode ?? '').trim();
  const queryProjectId = searchParams.get('projectId')?.trim()
    || searchParams.get('selectedProjectKey')?.trim()
    || '';

  const [selectedProjectKey, setSelectedProjectKey] = useState(NO_PROJECT_KEY);
  const [selectedFilterKey, setSelectedFilterKey] = useState<ProjectKanbanSortKey>(DEFAULT_FILTER_KEY);
  const [visibleCardCountByColumn, setVisibleCardCountByColumn] = useState<Record<string, number>>({});
  const [isDraftBoardOpen, setIsDraftBoardOpen] = useState(false);
  const [draftBoardTitle, setDraftBoardTitle] = useState('');
  const [isBoardCreating, setIsBoardCreating] = useState(false);
  const [isCardMovePending, setIsCardMovePending] = useState(false);
  const [movingCardKey, setMovingCardKey] = useState<string | undefined>(undefined);
  const [editingColumnId, setEditingColumnId] = useState<number | undefined>(undefined);
  const [editingColumnTitle, setEditingColumnTitle] = useState('');
  const [selectedCardKey, setSelectedCardKey] = useState<string | undefined>(undefined);
  const [taskCreateInitialValues, setTaskCreateInitialValues] =
    useState<Partial<ProjectTaskCreateFormValues> | undefined>(undefined);
  const [taskEditState, setTaskEditState] = useState<ProjectKanbanTaskEditState | undefined>(undefined);
  const taskCreateCancelHandlerRef = useRef<(() => void) | null>(null);
  const taskEditCancelHandlerRef = useRef<(() => void) | null>(null);

  const {
    data: projectItems = [],
    error: projectError,
  } = useQuery({
    queryKey: ['pms-projects', 'kanban'],
    queryFn: fetchProjectKanbanProjects,
    staleTime: 0,
  });

  const approvedProjects = useMemo(() => {
    return buildApprovedProjects(projectItems);
  }, [projectItems]);

  useEffect(() => {
    if (selectedProjectKey === NO_PROJECT_KEY) {
      return;
    }

    const isValidSelection = approvedProjects.some((project) => String(project.pmsId) === selectedProjectKey);
    if (!isValidSelection) {
      setSelectedProjectKey(NO_PROJECT_KEY);
    }
  }, [approvedProjects, selectedProjectKey]);

  useEffect(() => {
    if (!queryProjectId) {
      return;
    }

    const isValidQueryProject = approvedProjects.some(
      (project) => String(project.pmsId) === queryProjectId,
    );

    if (isValidQueryProject && selectedProjectKey !== queryProjectId) {
      setSelectedProjectKey(queryProjectId);
    }
  }, [approvedProjects, queryProjectId, selectedProjectKey]);

  useEffect(() => {
    if (selectedProjectKey === NO_PROJECT_KEY && !queryProjectId && approvedProjects.length) {
      setSelectedProjectKey(String(approvedProjects[0].pmsId));
    }
  }, [approvedProjects, queryProjectId, selectedProjectKey]);

  const selectedProject = useMemo(() => {
    return approvedProjects.find((project) => String(project.pmsId) === selectedProjectKey);
  }, [approvedProjects, selectedProjectKey]);

  const selectedProjectId = selectedProject?.pmsId;

  const tasksQuery = useQuery({
    queryKey: ['pms-project-tasks', selectedProjectId],
    queryFn: async () => fetchProjectKanbanTasks(selectedProjectId ?? 0),
    staleTime: 0,
    enabled: typeof selectedProjectId === 'number' && selectedProjectId > 0,
  });

  const columnsQuery = useQuery({
    queryKey: ['pms-project-columns', selectedProjectId],
    queryFn: async () => fetchProjectKanbanColumns(selectedProjectId ?? 0),
    staleTime: 0,
    enabled: typeof selectedProjectId === 'number' && selectedProjectId > 0,
  });

  const membersQuery = useQuery({
    queryKey: ['pms-project-members', selectedProjectId, 'kanban-detail'],
    queryFn: async () => fetchProjectKanbanMembers(selectedProjectId ?? 0),
    staleTime: 0,
    enabled: typeof selectedProjectId === 'number' && selectedProjectId > 0,
  });

  const milestonesQuery = useQuery({
    queryKey: ['pms-project-milestones', selectedProjectId, 'kanban-detail'],
    queryFn: async () => fetchProjectKanbanMilestones(selectedProjectId ?? 0),
    staleTime: 0,
    enabled: typeof selectedProjectId === 'number' && selectedProjectId > 0,
  });

  const taskItems = useMemo(() => tasksQuery.data ?? [], [tasksQuery.data]);
  const columnItems = useMemo(() => columnsQuery.data ?? [], [columnsQuery.data]);
  const memberItems = useMemo(() => membersQuery.data ?? [], [membersQuery.data]);
  const milestoneItems = useMemo(() => milestonesQuery.data ?? [], [milestonesQuery.data]);
  const assigneeLookupUserIds = useMemo(() => {
    return Array.from(new Set(taskItems.flatMap((task) => parsePmsAssigneeIds(task.assigneeId))));
  }, [taskItems]);
  const assigneeUserNameById = useMemo(() => {
    const nextMap = new Map<string, string>();

    memberItems.forEach((member) => {
      const userId = member.userId.trim();
      const userName = member.userNm?.trim();
      if (!userId || !userName || nextMap.has(userId)) {
        return;
      }
      nextMap.set(userId, userName);
    });

    return nextMap;
  }, [memberItems]);
  const assigneeLookupUserNames = useMemo(() => {
    return Array.from(new Set(
      assigneeLookupUserIds
        .map((userId) => assigneeUserNameById.get(userId)?.trim())
        .filter((userName): userName is string => Boolean(userName)),
    ));
  }, [assigneeLookupUserIds, assigneeUserNameById]);

  const userDetailsQuery = useQuery({
    queryKey: [
      'mgnt-users',
      'kanban-assignees',
      selectedProjectId,
      assigneeLookupUserIds,
      assigneeLookupUserNames,
    ],
    queryFn: async () => {
      const profilesByUserId = await resolveProfilesByUserIds(assigneeLookupUserIds);
      if (assigneeLookupUserNames.length === 0) {
        return profilesByUserId;
      }

      const unresolvedUserIds = assigneeLookupUserIds.filter((userId) => {
        const profile = profilesByUserId.get(userId);
        if (profile?.avatarUrl) {
          return false;
        }

        return Boolean(assigneeUserNameById.get(userId));
      });

      if (unresolvedUserIds.length === 0) {
        return profilesByUserId;
      }

      const profilesByUserName = await resolveProfilesByUserNames(assigneeLookupUserNames);
      if (profilesByUserName.size === 0) {
        return profilesByUserId;
      }

      const mergedProfiles = new Map(profilesByUserId);
      unresolvedUserIds.forEach((userId) => {
        const userName = assigneeUserNameById.get(userId)?.trim();
        if (!userName) {
          return;
        }

        const profileByUserName = profilesByUserName.get(userName.toLowerCase());
        if (!profileByUserName?.avatarUrl) {
          return;
        }

        mergedProfiles.set(userId, {
          ...profileByUserName,
          lookupKey: userId,
          userId,
          userNm: profileByUserName.userNm?.trim() || userName,
        });
      });

      return mergedProfiles;
    },
    enabled: typeof selectedProjectId === 'number' && selectedProjectId > 0 && assigneeLookupUserIds.length > 0,
    staleTime: 0,
  });

  const {
    displayNameByUserId,
    avatarSrcByUserId,
    resolvedUserById,
  } = useMemo(() => {
    return buildResolvedUserMapsById(userDetailsQuery.data ?? new Map());
  }, [userDetailsQuery.data]);

  const cardsByColumnId = useMemo(() => {
    return buildCardsByColumnId(selectedProject, taskItems, tMilestoneDetail, {
      displayNameByUserId,
      avatarSrcByUserId,
    });
  }, [avatarSrcByUserId, displayNameByUserId, selectedProject, tMilestoneDetail, taskItems]);

  const cardEntryByKey = useMemo(() => {
    return buildCardEntryByKey(cardsByColumnId);
  }, [cardsByColumnId]);

  const selectedCardEntry = selectedCardKey ? cardEntryByKey.get(selectedCardKey) : undefined;
  const selectedTaskId = selectedCardEntry?.task.taskId;

  const selectedTaskQuery = useQuery({
    queryKey: ['pms-project-task-detail', selectedProjectId, selectedTaskId],
    queryFn: async () => fetchProjectKanbanTaskDetail({
      pmsId: selectedProjectId ?? 0,
      taskId: selectedTaskId ?? 0,
    }),
    staleTime: 0,
    enabled: typeof selectedProjectId === 'number'
      && selectedProjectId > 0
      && typeof selectedTaskId === 'number'
      && selectedTaskId > 0,
  });

  const selectedTask = selectedTaskQuery.data ?? selectedCardEntry?.task;

  const selectedTicketActivityQuery = useQuery({
    queryKey: [
      'pms-project-ticket-activity',
      selectedTask?.taskId,
      selectedTask?.updatedAt,
    ],
    queryFn: async () => fetchPmsTicketActivityData({
      taskId: selectedTask?.taskId ?? 0,
      project: selectedProject,
      task: selectedTask,
    }),
    enabled: typeof selectedProjectId === 'number'
      && selectedProjectId > 0
      && typeof selectedTask?.taskId === 'number'
      && selectedTask.taskId > 0
      && Boolean(selectedCardKey),
    staleTime: 0,
  });

  useEffect(() => {
    if (!selectedCardKey) {
      return;
    }

    if (!cardEntryByKey.has(selectedCardKey)) {
      setSelectedCardKey(undefined);
    }
  }, [cardEntryByKey, selectedCardKey]);

  const selectedCardDetail = useMemo(() => {
    return buildSelectedCardDetail({
      columnItems,
      memberItems,
      milestoneItems,
      selectedCardEntry,
      selectedProject,
      selectedTask: selectedTaskQuery.data,
      resolvedUserById,
      tKanban,
      tMilestoneDetail,
      taskItems,
    });
  }, [columnItems, memberItems, milestoneItems, resolvedUserById, selectedCardEntry, selectedProject, selectedTaskQuery.data, tKanban, tMilestoneDetail, taskItems]);

  const ticketDetailPanel = useMemo(() => {
    if (!selectedProject || !selectedTask || typeof selectedProjectId !== 'number') {
      return undefined;
    }

    const resource = createPmsTicketDetailResource({
      routeContext: {
        pmsId: selectedProjectId,
        taskId: selectedTask.taskId,
        mrInfoSeq: selectedTask.mrInfoSeq,
      },
      projectResource: {
        project: selectedProject,
        members: memberItems,
        milestones: milestoneItems,
        tasks: taskItems,
        columns: columnItems,
      },
      task: selectedTask,
      activity: selectedTicketActivityQuery.data ?? {
        threads: [],
        inlineDiffContextByThreadId: {},
      },
    });

    const panel = buildProjectTicketDetailPanelDataFromPmsTicketResource({
      resource,
      tDetail: tTicketDetail,
      tMilestoneDetail,
      tCommon,
      resolvedUserById,
    });
    const sortedColumns = [...columnItems].sort((left, right) => left.orderNo - right.orderNo);
    const progressStatus = typeof selectedTask.statusColumnId === 'number'
      ? String(selectedTask.statusColumnId)
      : undefined;

    return {
      ...panel,
      editForm: {
        projectLabel: buildPmsMilestoneProjectLabel(selectedProject),
        title: selectedTask.title,
        description: selectedTask.description ?? '',
        ticketType: normalizeProjectTaskTypeCode(selectedTask.type),
        progressStatus,
        priority: normalizePmsTaskPriority(selectedTask.priority),
        assigneeIds: parsePmsAssigneeIds(selectedTask.assigneeId),
        ticketTypeOptions: buildMilestoneTicketTypeOptions(tMilestoneDetail),
        progressStatusOptions: buildPmsTaskColumnOptions(sortedColumns),
        priorityOptions: buildMilestonePriorityToneOptions(tMilestoneDetail),
        assigneeOptions: buildPmsTaskAssigneeOptions(memberItems, {
          displayNameByUserId,
        }),
      },
    };
  }, [
    columnItems,
    displayNameByUserId,
    memberItems,
    milestoneItems,
    resolvedUserById,
    selectedProject,
    selectedProjectId,
    selectedTask,
    selectedTicketActivityQuery.data,
    tCommon,
    tMilestoneDetail,
    tTicketDetail,
    taskItems,
  ]);

  const columns = useMemo(() => {
    return buildKanbanColumns({
      cardsByColumnId,
      columnItems,
      draftBoardTitle,
      editingColumnId,
      editingColumnTitle,
      isDraftBoardOpen,
      selectedFilterKey,
      selectedProjectId,
      tKanban,
      visibleCardCountByColumn,
    });
  }, [cardsByColumnId, columnItems, draftBoardTitle, editingColumnId, editingColumnTitle, isDraftBoardOpen, selectedFilterKey, selectedProjectId, tKanban, visibleCardCountByColumn]);

  const errorMessage = useMemo(() => {
    return resolveProjectKanbanErrorMessage({
      projectError,
      columnError: columnsQuery.error,
      taskError: tasksQuery.error,
      fallbackMessage: tKanban('actionFailed'),
    });
  }, [columnsQuery.error, projectError, tKanban, tasksQuery.error]);

  const data = useMemo<ProjectKanbanScreenData>(() => {
    return {
      breadcrumbItems: [
        { label: tNav('projects') },
        { label: tKanban('title') },
      ],
      title: tKanban('title'),
      projectSelectPlaceholder: tKanban('projectSelectPlaceholder'),
      projectEmptyMessage: tKanban('projectEmptyMessage'),
      filterSelectPlaceholder: tKanban('filterSelectPlaceholder'),
      assigneeLabel: tKanban('assigneeLabel'),
      createCardAriaLabel: tKanban('createCardAriaLabel'),
      emptyGuideMessage: tKanban('emptyGuideMessage'),
      boardEmptyTitle: tKanban('boardEmptyTitle'),
      boardEmptyDescription: tKanban('boardEmptyDescription'),
      boardLimitMessage: tKanban('boardLimitMessage'),
      columnTitlePlaceholder: tKanban('columnTitlePlaceholder'),
      columnTitleMaxLength: MAX_COLUMN_TITLE_LENGTH,
      columnTitleGuideMessage: tKanban('columnTitleGuideMessage'),
      addBoardLabel: tKanban('addBoardLabel'),
      loadMoreLabel: tKanban('loadMoreLabel'),
      selectedProjectKey,
      selectedFilterKey,
      projectOptions: buildProjectSelectOptions(approvedProjects),
      filterOptions: [
        { key: 'created_desc', label: tKanban('filters.createdDesc') },
        { key: 'created_asc', label: tKanban('filters.createdAsc') },
        { key: 'priority_desc', label: tKanban('filters.priorityDesc') },
        { key: 'priority_asc', label: tKanban('filters.priorityAsc') },
      ],
      columns,
      canAddBoard: Boolean(selectedProjectId)
        && columnItems.length < MAX_KANBAN_COLUMN_COUNT
        && !isDraftBoardOpen,
      hasDraftBoard: isDraftBoardOpen,
      draftBoardTitle,
      isBoardCreating,
      isLoading: Boolean(selectedProjectId) && (
        columnsQuery.isLoading
        || tasksQuery.isLoading
        || (assigneeLookupUserIds.length > 0 && userDetailsQuery.isLoading && !userDetailsQuery.data)
      ),
      isCardMovePending,
      movingCardKey,
      activeCardKey: selectedCardKey,
      isDetailOpen: Boolean(selectedCardKey) && !taskEditState,
      selectedCard: selectedCardDetail,
      ticketDetailPanel,
      isDetailLoading: Boolean(selectedCardKey) && (selectedTaskQuery.isLoading || selectedTicketActivityQuery.isLoading),
      detailErrorMessage: selectedTaskQuery.error instanceof Error
        ? selectedTaskQuery.error.message
        : selectedTicketActivityQuery.error instanceof Error
          ? selectedTicketActivityQuery.error.message
          : selectedTaskQuery.error || selectedTicketActivityQuery.error
            ? tKanban('detailLoadFailed')
            : undefined,
      errorMessage,
    };
  }, [
    approvedProjects,
    assigneeLookupUserIds.length,
    columnItems.length,
    columns,
    columnsQuery.isLoading,
    draftBoardTitle,
    errorMessage,
    isBoardCreating,
    isCardMovePending,
    isDraftBoardOpen,
    movingCardKey,
    selectedCardDetail,
    selectedCardKey,
    selectedFilterKey,
    selectedProjectId,
    selectedProjectKey,
    selectedTicketActivityQuery.error,
    selectedTicketActivityQuery.isLoading,
    selectedTaskQuery.error,
    selectedTaskQuery.isLoading,
    taskEditState,
    ticketDetailPanel,
    tKanban,
    tNav,
    tasksQuery.isLoading,
    userDetailsQuery.data,
    userDetailsQuery.isLoading,
  ]);

  const actions = useMemo(
    () => ({
      ...createProjectKanbanPageActions({
        cardEntryByKey,
        columnItems,
        draftBoardTitle,
        editingColumnTitle,
        isDraftBoardOpen,
        messageApi,
        queryClient,
        selectedProjectId,
        selectedTask: selectedTaskQuery.data,
        setDraftBoardTitle,
        setEditingColumnId,
        setEditingColumnTitle,
        setIsBoardCreating,
        setIsCardMovePending,
        setIsDraftBoardOpen,
        setMovingCardKey,
        setSelectedCardKey,
        setSelectedFilterKey,
        setSelectedProjectKey,
        setTaskCreateInitialValues,
        setTaskEditState,
        setVisibleCardCountByColumn,
        tKanban,
        taskCreateCancelHandlerRef,
        taskEditCancelHandlerRef,
      }),
      onOpenTicketPanelMilestone: (milestoneId: string) => {
        const path = buildPmsMilestoneDetailPath(organizationCode, milestoneId);
        router.push(path + buildPmsMilestoneQueryString({ pmsId: selectedProjectId }));
      },
      onOpenTicketPanelMergeRequest: async (mergeRequestId: string) => {
        const normalizedMergeRequestId = mergeRequestId.trim();
        if (!normalizedMergeRequestId || normalizedMergeRequestId === '-') {
          return;
        }

        const resolvedRequestId = toPositiveInteger(selectedTaskQuery.data?.mrInfoSeq)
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
    }),
    [
      organizationCode,
      columnItems,
      cardEntryByKey,
      draftBoardTitle,
      editingColumnTitle,
      isDraftBoardOpen,
      messageApi,
      queryClient,
      router,
      selectedProjectId,
      selectedTaskQuery.data,
      tKanban,
    ],
  );

  return (
    <>
      <ProjectKanbanScreen data={data} actions={actions} />

      <ProjectKanbanTaskDrawers
        createTitle={tTaskCreate('title')}
        editTitle={tTaskEdit('title')}
        taskCreateCancelHandlerRef={taskCreateCancelHandlerRef}
        taskCreateInitialValues={taskCreateInitialValues}
        taskEditCancelHandlerRef={taskEditCancelHandlerRef}
        taskEditState={taskEditState}
        onCloseTaskCreate={() => {
          setTaskCreateInitialValues(undefined);
        }}
        onCloseTaskEdit={() => {
          setTaskEditState(undefined);
        }}
      />
    </>
  );
}
