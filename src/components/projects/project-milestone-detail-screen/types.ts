import type { BreadcrumbItemInput } from '@/components/common/breadcrumb';
import type {
  MilestonePriority,
  MilestoneStatus,
  MilestoneTicketProgressStatus,
} from '@/lib/projects/milestone-model';
import type { ProjectTaskTypeCode } from '@/lib/projects/task-type';

export interface ProjectMilestoneDetailInfoItem {
  label: string;
  value: string;
  tone?: 'default' | 'secondary';
}

export interface ProjectMilestoneDetailTicketRow {
  key: string;
  ticketId: string;
  code: string;
  title: string;
  type: ProjectTaskTypeCode;
  priority: MilestonePriority;
  progressStatus: MilestoneTicketProgressStatus;
  statusColumnId?: number;
  progressBoardName?: string;
  assigneeLabel: string;
  assigneeCount: number;
  assigneeAvatarSrc?: string;
}

export interface ProjectMilestoneDetailScreenData {
  breadcrumbItems: BreadcrumbItemInput[];
  title: string;
  canManage?: boolean;
  metaItems: string[];
  progressPercent: number;
  status: MilestoneStatus;
  infoItems: ProjectMilestoneDetailInfoItem[];
  description: string;
  ticketRows: ProjectMilestoneDetailTicketRow[];
  errorMessage?: string;
}
