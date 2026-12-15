import type {
  ProjectMilestoneTicketFormOption,
  ProjectMilestoneTicketFormValues,
} from '@/components/projects/project-milestone-ticket-form-screen/types';
import type { MilestonePriority } from '@/lib/projects/milestone-model';
import type { ProjectTaskTypeCode } from '@/lib/projects/task-type';
import type { ReviewThread } from '@/types/review';

export type ProjectTicketDetailCommentPayload = {
  text: string;
  threadId?: number | null;
};

export interface ProjectTicketDetailAssignee {
  key: string;
  name: string;
  avatarSrc?: string;
}

export interface ProjectTicketDetailActivityItem {
  key: string;
  type: 'system' | 'comment';
  title: string;
  timestampLabel: string;
  commandLabels?: string[];
  markdown?: string;
}

export interface ProjectTicketLinkedMilestone {
  milestoneId: string;
  name: string;
  statusLabel: string;
  progressPercent: number;
  startDate: string;
  endDate: string;
  overdueText?: string;
}

export interface ProjectTicketDetailPanelData {
  ticketId: string;
  title: string;
  metaItems: string[];
  editButtonLabel: string;
  activityTitle: string;
  activityFilterLabel: string;
  activityEmptyLabel: string;
  commentPlaceholder: string;
  commentButtonLabel: string;
  projectFieldLabel: string;
  projectName: string;
  ticketTypeFieldLabel: string;
  ticketTypeLabel: string;
  description: string;
  assigneeFieldLabel: string;
  assignees: ProjectTicketDetailAssignee[];
  priorityFieldLabel: string;
  priorityLabel: string;
  priorityTone: MilestonePriority;
  linkedMrFieldLabel: string;
  linkedMergeRequestId?: string;
  linkedMrEmptyLabel: string;
  linkedMilestoneFieldLabel: string;
  linkedMilestoneEmptyLabel: string;
  canOpenLinkedMilestone?: boolean;
  linkedMilestone?: ProjectTicketLinkedMilestone;
  milestoneFieldLabel: string;
  progressFieldLabel: string;
  startDateFieldLabel: string;
  endDateFieldLabel: string;
  activityItems: ProjectTicketDetailActivityItem[];
  activityThreads?: ReviewThread[];
  activityInlineDiffContextByThreadId?: Record<number, {
    oldCode: string;
    newCode: string;
  }>;
  editForm?: {
    projectLabel: string;
    title: string;
    description: string;
    ticketType?: ProjectTaskTypeCode;
    progressStatus?: ProjectMilestoneTicketFormValues['progressStatus'];
    priority?: MilestonePriority;
    assigneeIds?: string[];
    ticketTypeOptions: ProjectMilestoneTicketFormOption[];
    progressStatusOptions: ProjectMilestoneTicketFormOption[];
    priorityOptions: ProjectMilestoneTicketFormOption[];
    assigneeOptions: ProjectMilestoneTicketFormOption[];
  };
}
