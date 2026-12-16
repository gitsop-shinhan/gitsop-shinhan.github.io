import type {
  MilestonePriority,
  MilestoneSummary,
  MilestoneTicket,
  MilestoneTicketProgressStatus,
} from '@/lib/projects/milestone-model';
import {
  compareMilestones,
  getMilestoneAssigneeNames,
  getMilestoneProgressPercent,
  getMilestoneStatus,
} from '@/lib/projects/milestone-model';
import {
  normalizePmsTaskPriority,
  resolvePmsTaskProgressStatus,
} from '@/lib/projects/pms-task-normalizer';
import { normalizeProjectTaskTypeCode } from '@/lib/projects/task-type';
import { parsePmsAssigneeIds } from './pms-form-helpers';
import type {
  PmsKanbanColumnItem,
  PmsMilestoneItem,
  PmsProjectItem,
  PmsProjectMemberItem,
  PmsTaskItem,
} from '@/services/pms-api';

export type PmsMilestoneProjectResource = {
  project: PmsProjectItem;
  members: PmsProjectMemberItem[];
  milestones: PmsMilestoneItem[];
  tasks: PmsTaskItem[];
  columns: PmsKanbanColumnItem[];
};

type PmsResolvedAssigneeMaps = {
  displayNameByUserId?: Map<string, string>;
  avatarSrcByUserId?: Map<string, string>;
};

const toSortableTimestamp = (value?: string) => {
  if (!value) {
    return undefined;
  }

  const timestamp = new Date(value).getTime();
  if (Number.isNaN(timestamp)) {
    return undefined;
  }

  return timestamp;
};

export const buildPmsMilestoneProjectLabel = (project: PmsProjectItem) => {
  const pmsName = project.pmsName.trim();
  if (pmsName) {
    return pmsName;
  }

  const pmsCode = project.pmsCode.trim();
  if (pmsCode) {
    return pmsCode;
  }

  return `PMS ${String(project.pmsId)}`;
};

export const buildPmsMilestoneProjectCode = (project: PmsProjectItem) => {
  const pmsCode = project.pmsCode.trim();
  if (pmsCode) {
    return pmsCode;
  }
  return `PMS-${String(project.pmsId)}`;
};

export const buildPmsMilestoneCode = (milestone: PmsMilestoneItem) => {
  return `ML-${String(milestone.milestoneId)}`;
};

export const buildPmsTaskCode = (task: PmsTaskItem) => {
  return `TICKET-${String(task.taskId)}`;
};

const resolvePmsMilestoneAuthorName = (
  milestone: PmsMilestoneItem,
  memberNames: ReadonlyMap<string, string>,
  resolvedAssigneeMaps?: PmsResolvedAssigneeMaps,
) => {
  const creatorUserName = milestone.creatorUserName?.trim();
  if (creatorUserName) {
    return creatorUserName;
  }

  const createdByUserId = milestone.createdByUserId?.trim();
  if (!createdByUserId) {
    return '-';
  }

  const resolvedName = resolvedAssigneeMaps?.displayNameByUserId?.get(createdByUserId)?.trim();
  if (resolvedName) {
    return resolvedName;
  }

  const memberName = memberNames.get(createdByUserId);
  if (memberName) {
    return memberName;
  }

  return createdByUserId;
};

const toMilestoneTicket = (
  task: PmsTaskItem,
  milestone: PmsMilestoneItem,
  memberNames: ReadonlyMap<string, string>,
  columns: PmsKanbanColumnItem[],
  resolvedAssigneeMaps?: PmsResolvedAssigneeMaps,
): MilestoneTicket => {
  const assigneeIds = parsePmsAssigneeIds(task.assigneeId);
  const statusColumnName = task.statusColumnName?.trim()
    || columns.find((column) => column.columnId === task.statusColumnId)?.name?.trim()
    || undefined;

  return {
    id: String(task.taskId),
    projectId: String(task.pmsId),
    code: buildPmsTaskCode(task),
    title: task.title || buildPmsTaskCode(task),
    description: task.description || undefined,
    type: normalizeProjectTaskTypeCode(task.type),
    priority: normalizePmsTaskPriority(task.priority) as MilestonePriority,
    progressStatus: resolvePmsTaskProgressStatus(task.statusColumnId, columns) as MilestoneTicketProgressStatus,
    statusColumnId: task.statusColumnId,
    statusColumnName,
    assigneeNames: assigneeIds.map((id) => (
      resolvedAssigneeMaps?.displayNameByUserId?.get(id) ?? memberNames.get(id) ?? id
    )),
    assigneeAvatarSrc: assigneeIds[0]
      ? resolvedAssigneeMaps?.avatarSrcByUserId?.get(assigneeIds[0])
      : undefined,
    startDate: milestone.startDate,
    endDate: milestone.endDate,
  };
};

const toMilestoneSummary = (
  resource: PmsMilestoneProjectResource,
  milestone: PmsMilestoneItem,
  milestoneTasks: PmsTaskItem[],
  memberNames: ReadonlyMap<string, string>,
  now: Date,
  resolvedAssigneeMaps?: PmsResolvedAssigneeMaps,
): MilestoneSummary => {
  milestoneTasks.sort((left, right) => {
    const leftCreatedAt = toSortableTimestamp(left.createdAt);
    const rightCreatedAt = toSortableTimestamp(right.createdAt);

    if (typeof leftCreatedAt === 'number' && typeof rightCreatedAt === 'number') {
      const createdAtDiff = rightCreatedAt - leftCreatedAt;
      if (createdAtDiff !== 0) {
        return createdAtDiff;
      }
    } else if (typeof leftCreatedAt === 'number') {
      return -1;
    } else if (typeof rightCreatedAt === 'number') {
      return 1;
    }

    return right.taskId - left.taskId;
  });

  const tickets = milestoneTasks.map((task) => (
    toMilestoneTicket(task, milestone, memberNames, resource.columns, resolvedAssigneeMaps)
  ));
  const authorName = resolvePmsMilestoneAuthorName(milestone, memberNames, resolvedAssigneeMaps);
  const progressPercent = getMilestoneProgressPercent(tickets);
  const record = {
    id: String(milestone.milestoneId),
    code: buildPmsMilestoneCode(milestone),
    projectId: String(resource.project.pmsId),
    name: milestone.name,
    description: milestone.description ?? '',
    startDate: milestone.startDate,
    endDate: milestone.endDate,
    ticketIds: tickets.map((ticket) => ticket.id),
    authorName,
    authorRole: '-',
    createdAt: milestone.createdAt ?? '',
    updatedAt: milestone.updatedAt ?? '',
  };
  const status = getMilestoneStatus(record, tickets, now);
  const assigneeNames = getMilestoneAssigneeNames(tickets);

  return {
    milestone: record,
    project: {
      id: String(resource.project.pmsId),
      code: buildPmsMilestoneProjectCode(resource.project),
      name: buildPmsMilestoneProjectLabel(resource.project),
    },
    tickets,
    progressPercent,
    ticketCount: tickets.length,
    completedTicketCount: tickets.filter((ticket) => ticket.progressStatus === 'completed').length,
    status,
    assigneeLabel: assigneeNames[0] ?? '-',
    assigneeCount: assigneeNames.length,
  };
};

export const buildPmsMilestoneSummaries = (
  resource: PmsMilestoneProjectResource,
  now: Date = new Date(),
  resolvedAssigneeMaps?: PmsResolvedAssigneeMaps,
) => {
  const memberNames = new Map(
    resource.members.map((member) => [member.userId, member.userNm?.trim() || member.userId]),
  );
  const tasksByMilestone = new Map<number, PmsTaskItem[]>();
  for (const task of resource.tasks) {
    if (task.milestoneId == null) continue;
    const group = tasksByMilestone.get(task.milestoneId);
    if (group) group.push(task);
    else tasksByMilestone.set(task.milestoneId, [task]);
  }

  return resource.milestones
    .map((milestone) => toMilestoneSummary(
      resource, milestone, tasksByMilestone.get(milestone.milestoneId) ?? [], memberNames, now, resolvedAssigneeMaps,
    ))
    .sort(compareMilestones);
};
