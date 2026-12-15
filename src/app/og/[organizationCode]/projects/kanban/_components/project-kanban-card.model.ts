import type { ProjectTaskCreateFormValues } from '@/components/projects/project-task-create-screen/types';
import type {
  ProjectKanbanAvatar,
  ProjectKanbanActivityItem,
  ProjectKanbanAssigneeDetail,
  ProjectKanbanCard,
  ProjectKanbanMilestoneDetail,
  ProjectKanbanSelectedCardDetail,
} from '@/components/projects/project-kanban-screen/types';
import { parsePmsAssigneeIds } from '@/lib/projects/pms-form-helpers';
import { normalizePmsTaskPriority } from '@/lib/projects/pms-task-normalizer';
import { resolveProjectOptionLabel } from '@/lib/projects/project-display';
import { normalizeProjectTaskTypeCode } from '@/lib/projects/task-type';
import type {
  PmsKanbanColumnItem,
  PmsProjectItem,
  PmsProjectMemberItem,
  PmsTaskItem,
} from '@/services/pms-api';
import {
  type ProjectKanbanCardEntry,
  type ProjectKanbanTranslateFn,
} from './project-kanban.constants';
import { isClosedProjectKanbanColumn } from './project-kanban-column.model';

const avatarPalette = [
  { backgroundColor: '#f7a519', textColor: '#ffffff' },
  { backgroundColor: '#52c41a', textColor: '#ffffff' },
  { backgroundColor: '#587fff', textColor: '#ffffff' },
  { backgroundColor: '#13c2c2', textColor: '#ffffff' },
  { backgroundColor: '#eb2f96', textColor: '#ffffff' },
] as const;

type BuildSelectedCardDetailParams = {
  columnItems: PmsKanbanColumnItem[];
  memberItems: PmsProjectMemberItem[];
  milestoneItems: Array<{
    milestoneId: number;
    name: string;
    startDate: string;
    endDate: string;
  }>;
  selectedCardEntry?: ProjectKanbanCardEntry;
  selectedProject?: PmsProjectItem;
  selectedTask?: PmsTaskItem;
  resolvedUserById?: Map<string, {
    name: string;
    avatarSrc?: string;
  }>;
  tKanban: ProjectKanbanTranslateFn;
  tMilestoneDetail: ProjectKanbanTranslateFn;
  taskItems: PmsTaskItem[];
};

type ProjectKanbanResolvedAssigneeMaps = {
  displayNameByUserId?: Map<string, string>;
  avatarSrcByUserId?: Map<string, string>;
};

const parseTimestamp = (value?: string) => {
  if (!value) {
    return undefined;
  }

  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) ? timestamp : undefined;
};

const compareTimestampDesc = (left?: string, right?: string) => {
  return (parseTimestamp(right) ?? 0) - (parseTimestamp(left) ?? 0);
};

const isSameTimestamp = (left?: string, right?: string) => {
  if (!left || !right) {
    return false;
  }

  return parseTimestamp(left) === parseTimestamp(right);
};

const toPositiveDayDiff = (value?: string) => {
  if (!value) {
    return undefined;
  }

  const targetDate = new Date(value);
  if (Number.isNaN(targetDate.getTime())) {
    return undefined;
  }

  const today = new Date();
  const normalizedToday = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  const normalizedTarget = new Date(
    targetDate.getFullYear(),
    targetDate.getMonth(),
    targetDate.getDate(),
  ).getTime();

  const diffMs = normalizedToday - normalizedTarget;
  if (diffMs <= 0) {
    return undefined;
  }

  return Math.floor(diffMs / (1000 * 60 * 60 * 24));
};

export const compareText = (left: string, right: string) => {
  return left.localeCompare(right, undefined, { numeric: true, sensitivity: 'base' });
};

const parseAssignees = (assigneeId: string): string[] => {
  return parsePmsAssigneeIds(assigneeId);
};

const getAvatarColor = (seed: string) => {
  const hash = seed
    .split('')
    .reduce((acc, char) => (acc * 31 + char.charCodeAt(0)) >>> 0, 0);
  return avatarPalette[hash % avatarPalette.length];
};

const toAssigneeAvatar = (
  userId: string,
  displayName?: string,
  avatarSrc?: string,
): ProjectKanbanAvatar => {
  const normalized = userId.trim();
  const resolvedName = displayName?.trim() || normalized;

  if (avatarSrc) {
    return {
      key: `assignee-${normalized}`,
      type: 'photo',
      name: resolvedName,
      photoSrc: avatarSrc,
    };
  }

  const { backgroundColor, textColor } = getAvatarColor(normalized);
  const label = resolvedName.slice(0, 1).toUpperCase();

  return {
    key: `assignee-${normalized}`,
    type: 'initial',
    name: resolvedName,
    label,
    backgroundColor,
    textColor,
  };
};

const resolveAssigneeDisplayName = (
  userId: string,
  options?: {
    memberItems?: PmsProjectMemberItem[];
    resolvedUserById?: Map<string, { name: string }>;
    displayNameByUserId?: Map<string, string>;
  },
) => {
  const normalizedUserId = userId.trim();
  const matchedMember = options?.memberItems?.find((member) => member.userId.trim() === normalizedUserId);

  return options?.resolvedUserById?.get(normalizedUserId)?.name
    ?? options?.displayNameByUserId?.get(normalizedUserId)
    ?? matchedMember?.userNm?.trim()
    ?? normalizedUserId
    ?? '-';
};

const buildAssigneeSummary = (
  assigneeIds: string[],
  options?: {
    displayNameByUserId?: Map<string, string>;
    resolvedUserById?: Map<string, { name: string }>;
  },
) => {
  if (assigneeIds.length === 0) {
    return '-';
  }

  if (assigneeIds.length === 1) {
    return resolveAssigneeDisplayName(assigneeIds[0], options);
  }

  return `${resolveAssigneeDisplayName(assigneeIds[0], options)} +${assigneeIds.length - 1}`;
};

const taskLabels = (task: PmsTaskItem, t: ProjectKanbanTranslateFn) => ({
  taskTypeLabel: t(`ticketType.${normalizeProjectTaskTypeCode(task.type).toLowerCase()}`),
  priorityLabel: t(`priority.${normalizePmsTaskPriority(task.priority)}`),
});

const mapTaskToCard = (
  project: PmsProjectItem,
  task: PmsTaskItem,
  tMilestoneDetail: ProjectKanbanTranslateFn,
  resolvedAssigneeMaps?: ProjectKanbanResolvedAssigneeMaps,
): ProjectKanbanCard => {
  const projectCode = (project.pmsCode || `PMS-${project.pmsId}`).toUpperCase();
  const assigneeIds = parseAssignees(task.assigneeId);
  const { taskTypeLabel, priorityLabel } = taskLabels(task, tMilestoneDetail);
  const visibleAssigneeIds = assigneeIds.slice(0, 2);

  return {
    key: `task-${project.pmsId}-${task.taskId || task.orderNo || 0}`,
    taskId: task.taskId,
    columnId: task.statusColumnId,
    taskCode: task.taskId > 0 ? `${projectCode}-${task.taskId}` : projectCode,
    taskName: task.title || '-',
    categoryLabel: taskTypeLabel,
    priorityLabel,
    assignees: visibleAssigneeIds.map((userId) => toAssigneeAvatar(
      userId,
      resolveAssigneeDisplayName(userId, {
        displayNameByUserId: resolvedAssigneeMaps?.displayNameByUserId,
      }),
      resolvedAssigneeMaps?.avatarSrcByUserId?.get(userId),
    )),
    assigneeSummary: buildAssigneeSummary(assigneeIds, {
      displayNameByUserId: resolvedAssigneeMaps?.displayNameByUserId,
    }),
    extraAssigneeCount: assigneeIds.length > visibleAssigneeIds.length
      ? assigneeIds.length - visibleAssigneeIds.length
      : undefined,
    commentCount: 0,
    description: task.description || '',
  };
};

const toAssigneeDetail = (
  userId: string,
  memberItems: PmsProjectMemberItem[],
  resolvedUserById?: Map<string, {
    name: string;
    avatarSrc?: string;
  }>,
): ProjectKanbanAssigneeDetail => {
  const normalizedUserId = userId.trim();
  const resolvedAssignee = resolvedUserById?.get(normalizedUserId);
  const displayName = resolveAssigneeDisplayName(normalizedUserId, {
    memberItems,
    resolvedUserById,
  });

  return {
    key: `detail-assignee-${normalizedUserId || displayName}`,
    name: displayName,
    userId: normalizedUserId || displayName,
    avatar: toAssigneeAvatar(
      normalizedUserId || displayName,
      displayName,
      resolvedAssignee?.avatarSrc,
    ),
  };
};

const buildTaskActivityItems = (
  task: PmsTaskItem,
  columnTitle: string,
  tKanban: ProjectKanbanTranslateFn,
): ProjectKanbanActivityItem[] => {
  const items: ProjectKanbanActivityItem[] = [];

  if (task.lastMovedAt) {
    items.push({
      key: `activity-moved-${task.taskId}`,
      type: 'system',
      title: tKanban('detailActivity.moved', { column: columnTitle }),
      timestamp: task.lastMovedAt,
    });
  }

  if (
    task.updatedAt
    && !isSameTimestamp(task.updatedAt, task.createdAt)
    && !isSameTimestamp(task.updatedAt, task.lastMovedAt)
  ) {
    items.push({
      key: `activity-updated-${task.taskId}`,
      type: 'system',
      title: tKanban('detailActivity.updated'),
      timestamp: task.updatedAt,
    });
  }

  if (task.createdAt) {
    items.push({
      key: `activity-created-${task.taskId}`,
      type: 'system',
      title: tKanban('detailActivity.created'),
      timestamp: task.createdAt,
    });
  }

  return [...items].sort((left, right) => compareTimestampDesc(left.timestamp, right.timestamp));
};

export const buildTaskFormInitialValues = (
  projectId: number,
  task: PmsTaskItem,
): Partial<ProjectTaskCreateFormValues> => {
  return {
    projectId: String(projectId),
    taskType: normalizeProjectTaskTypeCode(task.type),
    progressStatus: typeof task.statusColumnId === 'number' ? String(task.statusColumnId) : undefined,
    priority: task.priority?.trim().toUpperCase() || undefined,
    taskName: task.title || '',
    description: task.description || '',
    assigneeId: parseAssignees(task.assigneeId),
  };
};

export const applyMovedTaskSnapshot = (
  task: PmsTaskItem,
  toColumnId: number,
  orderNo: number,
  movedAt: string,
): PmsTaskItem => {
  return {
    ...task,
    statusColumnId: toColumnId,
    orderNo,
    lastMovedAt: movedAt,
    updatedAt: movedAt,
  };
};

export const updateTaskListAfterMove = (
  tasks: PmsTaskItem[] | undefined,
  taskId: number,
  toColumnId: number,
  orderNo: number,
  movedAt: string,
) => {
  if (!tasks) {
    return tasks;
  }

  return tasks.map((task) => (
    task.taskId === taskId
      ? applyMovedTaskSnapshot(task, toColumnId, orderNo, movedAt)
      : task
  ));
};

export const buildApprovedProjects = (projectItems: PmsProjectItem[]) => {
  return projectItems
    .filter((project) => project.status === 'APPROVED' && project.pmsId > 0)
    .sort((left, right) => compareText(resolveProjectOptionLabel(left), resolveProjectOptionLabel(right)));
};

export const buildCardsByColumnId = (
  selectedProject: PmsProjectItem | undefined,
  taskItems: PmsTaskItem[],
  tMilestoneDetail: ProjectKanbanTranslateFn,
  resolvedAssigneeMaps?: ProjectKanbanResolvedAssigneeMaps,
) => {
  const result = new Map<number, ProjectKanbanCardEntry[]>();
  if (!selectedProject) {
    return result;
  }

  for (const task of taskItems) {
    const columnId = task.statusColumnId;
    if (!columnId) {
      continue;
    }

    const current = result.get(columnId) ?? [];
    current.push({
      task,
      card: mapTaskToCard(selectedProject, task, tMilestoneDetail, resolvedAssigneeMaps),
    });
    result.set(columnId, current);
  }

  return result;
};

export const buildCardEntryByKey = (cardsByColumnId: Map<number, ProjectKanbanCardEntry[]>) => {
  const result = new Map<string, ProjectKanbanCardEntry>();

  for (const entries of cardsByColumnId.values()) {
    for (const entry of entries) {
      result.set(entry.card.key, entry);
    }
  }

  return result;
};

export const buildSelectedCardDetail = ({
  columnItems,
  memberItems,
  milestoneItems,
  selectedCardEntry,
  selectedProject,
  selectedTask,
  resolvedUserById,
  tKanban,
  tMilestoneDetail,
  taskItems,
}: BuildSelectedCardDetailParams): ProjectKanbanSelectedCardDetail | undefined => {
  if (!selectedProject || !selectedCardEntry) {
    return undefined;
  }

  const task = selectedTask ?? selectedCardEntry.task;
  const card = selectedCardEntry.card;
  const columnsById = new Map<number, PmsKanbanColumnItem>(
    columnItems.map((column) => [column.columnId, column]),
  );
  const closedColumnIds = new Set(
    columnItems
      .filter((column) => isClosedProjectKanbanColumn(column))
      .map((column) => column.columnId),
  );
  const assigneeIds = parseAssignees(task.assigneeId);
  const resolvedAssignees = assigneeIds.map((userId) => (
    toAssigneeDetail(userId, memberItems, resolvedUserById)
  ));
  const columnTitle = columnsById.get(task.statusColumnId ?? 0)?.name || '-';

  let milestoneDetail: ProjectKanbanMilestoneDetail | undefined;

  if (typeof task.milestoneId === 'number' && task.milestoneId > 0) {
    const matchedMilestone = milestoneItems.find((milestone) => milestone.milestoneId === task.milestoneId);
    if (matchedMilestone) {
      const milestoneTaskItems = taskItems.filter((item) => item.milestoneId === matchedMilestone.milestoneId);
      const completedTaskCount = milestoneTaskItems.filter((item) => {
        return typeof item.statusColumnId === 'number' && closedColumnIds.has(item.statusColumnId);
      }).length;
      const totalTaskCount = milestoneTaskItems.length;
      const progressPercent = totalTaskCount > 0
        ? Math.round((completedTaskCount / totalTaskCount) * 100)
        : 0;
      const overdueDays = progressPercent < 100 ? toPositiveDayDiff(matchedMilestone.endDate) : undefined;
      let statusLabel = tKanban('detailMilestoneStatus.notStarted');

      if (progressPercent >= 100) {
        statusLabel = tKanban('detailMilestoneStatus.completed');
      } else if (progressPercent > 0) {
        statusLabel = tKanban('detailMilestoneStatus.inProgress');
      }

      milestoneDetail = {
        milestoneId: matchedMilestone.milestoneId,
        name: matchedMilestone.name || `Milestone ${String(matchedMilestone.milestoneId)}`,
        statusLabel,
        progressPercent,
        startDate: matchedMilestone.startDate,
        endDate: matchedMilestone.endDate,
        overdueText: typeof overdueDays === 'number'
          ? tKanban('detailMilestoneOverdue', { days: overdueDays })
          : undefined,
      };
    }
  }

  return {
    key: card.key,
    taskId: task.taskId,
    projectName: resolveProjectOptionLabel(selectedProject),
    columnTitle,
    taskCode: card.taskCode,
    taskName: task.title?.trim() || card.taskName,
    ...taskLabels(task, tMilestoneDetail),
    assigneeSummary: buildAssigneeSummary(assigneeIds, { resolvedUserById }),
    description: task.description?.trim() || '',
    assignees: resolvedAssignees,
    createdAt: task.createdAt,
    updatedAt: task.updatedAt,
    lastMovedAt: task.lastMovedAt,
    linkedMergeRequestId: task.mrInfoSeq ? String(task.mrInfoSeq) : undefined,
    milestone: milestoneDetail,
    activityItems: buildTaskActivityItems(task, columnTitle, tKanban),
  };
};
