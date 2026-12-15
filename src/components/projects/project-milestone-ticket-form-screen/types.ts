import type { BreadcrumbItemInput } from '@/components/common/breadcrumb';
import type {
  MilestonePriority,
} from '@/lib/projects/milestone-model';
import type { ProjectTaskTypeCode } from '@/lib/projects/task-type';

export interface ProjectMilestoneTicketFormOption {
  value: string;
  label: string;
  secondaryLabel?: string;
}

export interface ProjectMilestoneTicketFormValues {
  projectId?: string;
  title: string;
  description?: string;
  ticketType?: ProjectTaskTypeCode;
  progressStatus?: string;
  priority?: MilestonePriority;
  assigneeIds?: string[];
}

export interface ProjectMilestoneTicketFormScreenData {
  breadcrumbItems: BreadcrumbItemInput[];
  title: string;
  description: string;
  projectOptions: ProjectMilestoneTicketFormOption[];
  ticketTypeOptions: ProjectMilestoneTicketFormOption[];
  progressStatusOptions: ProjectMilestoneTicketFormOption[];
  priorityOptions: ProjectMilestoneTicketFormOption[];
  assigneeOptions: ProjectMilestoneTicketFormOption[];
  initialValues?: Partial<ProjectMilestoneTicketFormValues>;
  disableProjectSelection?: boolean;
  submitButtonLabel: string;
  successMessage: string;
  errorMessage?: string;
}

export interface ProjectMilestoneTicketFormSubmitResult {
  ticketId: string;
}
