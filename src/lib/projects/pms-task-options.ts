import type {
  PmsKanbanColumnItem,
  PmsProjectItem,
  PmsProjectMemberItem,
} from '@/services/pms-api';
import { toTrimmedText } from './pms-form-helpers';

type TranslateFn = (key: string) => string;

export type PmsSelectOption = {
  value: string;
  label: string;
  secondaryLabel?: string;
};

export const buildPmsTaskProjectOptions = (
  projects: PmsProjectItem[],
): PmsSelectOption[] => {
  const approvedProjects = projects.filter((project) => project.status === 'APPROVED');

  return approvedProjects.map((project) => {
    const primaryName = toTrimmedText(project.pmsName) ?? project.pmsCode;
    const displayLabel = primaryName === project.pmsCode
      ? primaryName
      : `${primaryName} (${project.pmsCode})`;

    return {
      value: String(project.pmsId),
      label: displayLabel,
    };
  });
};

export const buildPmsTaskColumnOptions = (
  columns: PmsKanbanColumnItem[],
): PmsSelectOption[] => {
  return columns.map((column) => ({
    value: String(column.columnId),
    label: column.name || `Column ${String(column.columnId)}`,
  }));
};

export const buildPmsTaskAssigneeOptions = (
  members: PmsProjectMemberItem[],
  options?: {
    includeRole?: boolean;
    displayNameByUserId?: Map<string, string>;
  },
): PmsSelectOption[] => {
  return members.map((member) => {
    const displayName = options?.displayNameByUserId?.get(member.userId)
      ?? member.userNm?.trim()
      ?? member.userId;

    return {
      value: member.userId,
      label: options?.includeRole && member.role
        ? `${displayName} (${member.role})`
        : displayName,
      tagLabel: displayName,
      secondaryLabel: displayName !== member.userId ? member.userId : undefined,
    };
  });
};

export const buildPmsTaskTypeOptions = (tTask: TranslateFn): PmsSelectOption[] => ([
  { value: 'TASK', label: tTask('taskTypes.task') },
  { value: 'BUG', label: tTask('taskTypes.bug') },
  { value: 'EPIC', label: tTask('taskTypes.epic') },
]);

export const buildPmsTaskPriorityCodeOptions = (tTask: TranslateFn): PmsSelectOption[] => ([
  { value: 'P2', label: tTask('priority.high') },
  { value: 'P3', label: tTask('priority.medium') },
  { value: 'P4', label: tTask('priority.low') },
]);

export const buildMilestoneTicketTypeOptions = (tMilestoneDetail: TranslateFn): PmsSelectOption[] => ([
  { value: 'TASK', label: tMilestoneDetail('ticketType.task') },
  { value: 'BUG', label: tMilestoneDetail('ticketType.bug') },
  { value: 'EPIC', label: tMilestoneDetail('ticketType.epic') },
]);

export const buildMilestoneProgressStatusOptions = (
  tMilestoneDetail: TranslateFn,
): PmsSelectOption[] => ([
  { value: 'not_started', label: tMilestoneDetail('status.notStarted') },
  { value: 'in_progress', label: tMilestoneDetail('status.inProgress') },
  { value: 'completed', label: tMilestoneDetail('status.completed') },
]);

export const buildMilestonePriorityToneOptions = (
  tMilestoneDetail: TranslateFn,
): PmsSelectOption[] => ([
  { value: 'high', label: tMilestoneDetail('priority.high') },
  { value: 'medium', label: tMilestoneDetail('priority.medium') },
  { value: 'low', label: tMilestoneDetail('priority.low') },
]);
