import type {
  ProjectTaskPriority,
  ProjectTaskProgressStatus,
  ProjectTaskRow,
  ProjectTaskStatusColumnOption,
} from '@/components/projects/project-task-list-screen/types';
import {
  normalizePmsTaskPriority,
  resolvePmsTaskProgressStatus,
} from '@/lib/projects/pms-task-normalizer';
import { parsePmsAssigneeIds } from '@/lib/projects/pms-form-helpers';
import { normalizeProjectTaskTypeCode } from '@/lib/projects/task-type';
import {
  fetchPmsProjectColumns,
  fetchPmsProjectTasks,
  fetchPmsProjects,
  type PmsKanbanColumnItem,
  type PmsProjectItem,
  type PmsTaskItem,
} from '@/services/pms-api';

const compareText = (left: string, right: string) => {
  return left.localeCompare(right, undefined, { numeric: true, sensitivity: 'base' });
};

type ProjectTaskAssigneeDisplayMaps = {
  displayNameByUserId?: Map<string, string>;
  avatarSrcByUserId?: Map<string, string>;
};

type ProjectTaskListEntry = {
  row: ProjectTaskRow;
  taskId: number;
  taskCode: string;
  createdAt?: string;
};

const resolveProjectTaskAssigneeName = (
  userId: string,
  displayMaps?: ProjectTaskAssigneeDisplayMaps,
) => {
  return displayMaps?.displayNameByUserId?.get(userId) ?? userId;
};

const sortProjectTaskAssigneeUserIds = (
  userIds: string[],
  displayMaps?: ProjectTaskAssigneeDisplayMaps,
) => {
  return [...userIds].sort((left, right) => {
    const nameDiff = compareText(
      resolveProjectTaskAssigneeName(left, displayMaps),
      resolveProjectTaskAssigneeName(right, displayMaps),
    );
    if (nameDiff !== 0) {
      return nameDiff;
    }

    return compareText(left, right);
  });
};

const resolveProjectTaskCreatedOrder = (
  entry: Pick<ProjectTaskListEntry, 'taskId' | 'createdAt'>,
) => {
  const createdTimestamp = entry.createdAt ? Date.parse(entry.createdAt) : NaN;
  if (Number.isFinite(createdTimestamp)) {
    return createdTimestamp;
  }

  return entry.taskId;
};

const buildProjectTaskStatusColumnOptions = (
  columns: PmsKanbanColumnItem[],
): ProjectTaskStatusColumnOption[] => {
  return [...columns]
    .sort((left, right) => left.orderNo - right.orderNo)
    .filter((column) => Number.isFinite(column.columnId))
    .map((column) => ({
      columnId: column.columnId,
      label: column.name?.trim() || String(column.columnId),
      progressStatus: resolvePmsTaskProgressStatus(column.columnId, columns) as ProjectTaskProgressStatus,
    }));
};

export const sortProjectTaskListEntries = <T extends {
  taskId: number;
  taskCode: string;
  createdAt?: string;
}>(entries: T[]) => {
  return [...entries].sort((left, right) => {
    const createdOrderDiff = resolveProjectTaskCreatedOrder(right) - resolveProjectTaskCreatedOrder(left);
    if (createdOrderDiff !== 0) {
      return createdOrderDiff;
    }

    return compareText(left.taskCode, right.taskCode);
  });
};

export const buildProjectTaskAssignee = (
  assigneeId: string,
  displayMaps?: ProjectTaskAssigneeDisplayMaps,
): ProjectTaskRow['assignee'] => {
  const userIds = sortProjectTaskAssigneeUserIds(
    parsePmsAssigneeIds(assigneeId),
    displayMaps,
  );
  if (userIds.length === 0) {
    return {
      type: 'single',
      name: '-',
      userIds: [],
    };
  }

  const primaryUserId = userIds[0]!;
  const primaryName = resolveProjectTaskAssigneeName(primaryUserId, displayMaps);
  const avatarImageSrc = displayMaps?.avatarSrcByUserId?.get(primaryUserId);

  if (userIds.length === 1) {
    return {
      type: 'single',
      name: primaryName,
      userIds,
      avatarImageSrc,
    };
  }

  return {
    type: 'group',
    name: primaryName,
    extraCount: userIds.length - 1,
    userIds,
    avatarImageSrc,
  };
};

const mapTaskRow = (
  project: PmsProjectItem,
  task: PmsTaskItem,
  columns: PmsKanbanColumnItem[],
): ProjectTaskRow => {
  const projectName = project.pmsName || '-';
  const taskName = task.title || '-';
  const taskCode = task.taskId > 0 ? `TICKET-${task.taskId}` : '-';
  const statusColumnOptions = buildProjectTaskStatusColumnOptions(columns);
  const statusColumnId = typeof task.statusColumnId === 'number' ? task.statusColumnId : undefined;
  const progressStatus = resolvePmsTaskProgressStatus(task.statusColumnId, columns) as ProjectTaskProgressStatus;
  const fallbackStatusColumnLabel = task.statusColumnName?.trim();
  const currentStatusColumnLabel = columns.find((column) => column.columnId === statusColumnId)?.name?.trim()
    || fallbackStatusColumnLabel
    || '';
  const currentStatusColumnOption = (typeof statusColumnId === 'number' && currentStatusColumnLabel)
    ? [{
        columnId: statusColumnId,
        label: currentStatusColumnLabel,
        progressStatus,
      }]
    : [];

  return {
    key: `task-${project.pmsId}-${task.taskId || taskCode}`,
    pmsId: project.pmsId,
    taskId: task.taskId,
    milestoneId: task.milestoneId,
    mrInfoSeq: task.mrInfoSeq,
    projectName,
    taskName,
    taskCode,
    taskType: normalizeProjectTaskTypeCode(task.type),
    priority: normalizePmsTaskPriority(task.priority) as ProjectTaskPriority,
    statusColumnId,
    progressStatus,
    progressStatusLabel: currentStatusColumnLabel,
    statusColumnOptions: statusColumnOptions.length > 0 ? statusColumnOptions : currentStatusColumnOption,
    assignee: buildProjectTaskAssignee(task.assigneeId),
  };
};

const fetchTaskRowsByProject = async (
  project: PmsProjectItem,
): Promise<ProjectTaskListEntry[]> => {
  if (!project.pmsId || project.pmsId <= 0) {
    return [];
  }

  const [tasksResult, columnsResult] = await Promise.allSettled([
    fetchPmsProjectTasks(project.pmsId),
    fetchPmsProjectColumns(project.pmsId),
  ]);

  if (tasksResult.status === 'rejected') {
    throw tasksResult.reason;
  }

  const tasks = tasksResult.value;
  const columns = columnsResult.status === 'fulfilled' ? columnsResult.value : [];

  return tasks.map((task) => {
    const row = mapTaskRow(project, task, columns);
    return {
      row,
      taskId: task.taskId,
      taskCode: row.taskCode,
      createdAt: task.createdAt,
    };
  });
};

export const fetchProjectTaskListRows = async (): Promise<ProjectTaskRow[]> => {
  const projects = await fetchPmsProjects();
  const targetProjects = projects.filter((project) => project.status === 'APPROVED');

  if (targetProjects.length === 0) {
    return [];
  }

  const settled = await Promise.allSettled(
    targetProjects.map((project) => fetchTaskRowsByProject(project)),
  );

  const entries = settled.flatMap((result) => (result.status === 'fulfilled' ? result.value : []));
  if (entries.length === 0) {
    const firstError = settled.find((result) => result.status === 'rejected');
    if (firstError && firstError.status === 'rejected') {
      throw firstError.reason;
    }
  }

  return sortProjectTaskListEntries(entries).map((entry) => entry.row);
};
