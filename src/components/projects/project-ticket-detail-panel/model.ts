import type { TranslationValues } from 'next-intl';
import {
  type MilestonePriority,
} from '@/lib/projects/milestone-model';
import {
  getPmsClosedColumnIds,
  normalizePmsTaskPriority,
} from '@/lib/projects/pms-task-normalizer';
import { normalizeProjectTaskTypeCode } from '@/lib/projects/task-type';
import { formatDateOnly } from '@/lib/utils/date';
import { parsePmsAssigneeIds } from '@/lib/projects/pms-form-helpers';
import { resolveProjectDetailCreatedByName } from '@/lib/projects/project-detail-meta';
import type { PmsTaskItem } from '@/services/pms-api';
import type { PmsTicketDetailResource } from '@/services/pms-ticket-detail-api';
import type { ProjectTicketDetailPanelData } from './types';

type TranslationFn = (key: string, values?: TranslationValues) => string;
type ResolvedTicketAssignee = {
  name: string;
  avatarSrc?: string;
};

const formatRelativeToReference = (
  value: string,
  now: Date,
  tCommon: TranslationFn,
) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  const diffMs = now.getTime() - date.getTime();
  if (diffMs < 0) {
    return formatDateOnly(value);
  }

  const diffMinutes = Math.floor(diffMs / (1000 * 60));
  if (diffMinutes < 1) {
    return tCommon('relativeTime.justNow');
  }
  if (diffMinutes < 60) {
    return tCommon('relativeTime.minutesAgo', { minutes: diffMinutes });
  }

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return tCommon('relativeTime.hoursAgo', { hours: diffHours });
  }

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) {
    return tCommon('relativeTime.daysAgo', { days: diffDays });
  }

  const diffWeeks = Math.floor(diffDays / 7);
  if (diffDays <= 30) {
    return tCommon('relativeTime.weeksAgo', { weeks: diffWeeks });
  }

  const diffMonths = Math.floor(diffDays / 30);
  if (diffMonths < 12) {
    return tCommon('relativeTime.monthsAgo', { months: diffMonths });
  }

  return formatDateOnly(value);
};

const resolvePriorityLabel = (priority: MilestonePriority, tMilestoneDetail: TranslationFn) => {
  switch (priority) {
    case 'high':
      return tMilestoneDetail('priority.high');
    case 'medium':
      return tMilestoneDetail('priority.medium');
    case 'low':
    default:
      return tMilestoneDetail('priority.low');
  }
};

const resolveTicketTypeLabel = (type: string, tMilestoneDetail: TranslationFn) => {
  switch (normalizeProjectTaskTypeCode(type)) {
    case 'BUG':
      return tMilestoneDetail('ticketType.bug');
    case 'EPIC':
      return tMilestoneDetail('ticketType.epic');
    case 'TASK':
    default:
      return tMilestoneDetail('ticketType.task');
  }
};

const buildApiTicketDescription = (task: Pick<PmsTaskItem, 'title' | 'description'>) => {
  const description = task.description?.trim();
  if (description) {
    return description;
  }
  return `${task.title} 작업의 상세 기준과 검수 포인트를 확인할 수 있도록 정리한 티켓입니다.`;
};

type BuildProjectTicketDetailPanelDataFromPmsTicketResourceOptions = {
  resource: PmsTicketDetailResource;
  tDetail: TranslationFn;
  tMilestoneDetail: TranslationFn;
  tCommon: TranslationFn;
  now?: Date;
  resolvedUserById?: Map<string, ResolvedTicketAssignee>;
};

export const buildProjectTicketDetailPanelDataFromPmsTicketResource = ({
  resource,
  tDetail,
  tMilestoneDetail,
  tCommon,
  now = new Date(),
  resolvedUserById,
}: BuildProjectTicketDetailPanelDataFromPmsTicketResourceOptions): ProjectTicketDetailPanelData => {
  const { project, task, members, milestones, tasks, columns, activity } = resource;
  const createdAt = task.createdAt ?? new Date().toISOString();
  const updatedAt = task.updatedAt ?? createdAt;
  const priorityTone = normalizePmsTaskPriority(task.priority) as MilestonePriority;
  const assigneeIds = parsePmsAssigneeIds(task.assigneeId);
  const assignees = assigneeIds.map((userId, index) => {
    const matchedMember = members.find((member) => member.userId === userId);
    const resolvedAssignee = resolvedUserById?.get(userId);
    return {
      key: `${task.taskId}-assignee-${index}`,
      name: resolvedAssignee?.name ?? matchedMember?.userNm ?? userId,
      avatarSrc: resolvedAssignee?.avatarSrc,
    };
  });
  const creatorUserId = task.creatorUserId?.trim();
  const creatorDisplayName = resolveProjectDetailCreatedByName({
    createdByUserId: creatorUserId,
    creatorUserName: creatorUserId
      ? resolvedUserById?.get(creatorUserId)?.name
      : undefined,
  });
  const linkedMilestone = typeof task.milestoneId === 'number' && task.milestoneId > 0
    ? milestones.find((milestone) => milestone.milestoneId === task.milestoneId)
    : undefined;
  const closedColumnIds = getPmsClosedColumnIds(columns);
  const linkedMilestoneTickets = linkedMilestone
    ? tasks.filter((item) => item.milestoneId === linkedMilestone.milestoneId)
    : [];
  const completedMilestoneTicketCount = linkedMilestoneTickets.filter((item) => {
    return typeof item.statusColumnId === 'number' && closedColumnIds.has(item.statusColumnId);
  }).length;
  const linkedMilestoneProgressPercent = linkedMilestoneTickets.length > 0
    ? Math.round((completedMilestoneTicketCount / linkedMilestoneTickets.length) * 100)
    : 0;
  const linkedMilestoneStatus = linkedMilestoneProgressPercent >= 100
    ? 'completed'
    : linkedMilestoneProgressPercent > 0
      ? 'in_progress'
      : 'not_started';
  const overdueText = linkedMilestone && linkedMilestoneStatus !== 'completed'
    ? (() => {
      const end = new Date(`${linkedMilestone.endDate}T00:00:00+09:00`);
      const diffMs = now.getTime() - end.getTime();
      if (diffMs <= 0) {
        return undefined;
      }
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
      return diffDays > 0 ? tDetail('overdueDays', { days: diffDays }) : undefined;
    })()
    : undefined;

  return {
    ticketId: String(task.taskId),
    title: task.title || tDetail('titleFallback'),
    metaItems: [
      creatorDisplayName ?? '-',
      tMilestoneDetail('metaCreated', {
        time: formatRelativeToReference(createdAt, now, tCommon),
      }),
      tMilestoneDetail('metaUpdated', {
        time: formatRelativeToReference(updatedAt, now, tCommon),
      }),
    ],
    editButtonLabel: tMilestoneDetail('editButton'),
    activityTitle: tDetail('activity.title'),
    activityFilterLabel: tDetail('activity.filterAll'),
    activityEmptyLabel: tDetail('activity.empty'),
    commentPlaceholder: tDetail('activity.commentPlaceholder'),
    commentButtonLabel: tDetail('activity.commentButton'),
    projectFieldLabel: tDetail('fields.project'),
    projectName: project.pmsName || '-',
    ticketTypeFieldLabel: tDetail('fields.ticketType'),
    ticketTypeLabel: resolveTicketTypeLabel(task.type, tMilestoneDetail),
    description: buildApiTicketDescription(task),
    assigneeFieldLabel: tDetail('fields.assignee'),
    assignees,
    priorityFieldLabel: tDetail('fields.priority'),
    priorityLabel: resolvePriorityLabel(priorityTone, tMilestoneDetail),
    priorityTone,
    linkedMrFieldLabel: tDetail('fields.linkedMr'),
    linkedMergeRequestId: task.mrInfoSeq ? String(task.mrInfoSeq) : undefined,
    linkedMrEmptyLabel: tDetail('empty.linkedMr'),
    linkedMilestoneFieldLabel: tDetail('fields.linkedMilestone'),
    linkedMilestoneEmptyLabel: tDetail('empty.linkedMilestone'),
    canOpenLinkedMilestone: true,
    linkedMilestone: linkedMilestone
      ? {
        milestoneId: String(linkedMilestone.milestoneId),
        name: linkedMilestone.name || '-',
        statusLabel: (() => {
          switch (linkedMilestoneStatus) {
            case 'completed':
              return tMilestoneDetail('status.completed');
            case 'in_progress':
              return tMilestoneDetail('status.inProgress');
            case 'not_started':
            default:
              return tMilestoneDetail('status.notStarted');
          }
        })(),
        progressPercent: linkedMilestoneProgressPercent,
        startDate: linkedMilestone.startDate,
        endDate: linkedMilestone.endDate,
        overdueText,
      }
      : undefined,
    milestoneFieldLabel: tDetail('fields.milestone'),
    progressFieldLabel: tDetail('fields.progress'),
    startDateFieldLabel: tDetail('fields.startDate'),
    endDateFieldLabel: tDetail('fields.endDate'),
    activityItems: [],
    activityThreads: activity.threads,
    activityInlineDiffContextByThreadId: activity.inlineDiffContextByThreadId,
  };
};
