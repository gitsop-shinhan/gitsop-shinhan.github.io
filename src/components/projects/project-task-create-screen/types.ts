import type { BreadcrumbItemInput } from '@/components/common/breadcrumb';
import type { ProjectTaskTypeCode } from '@/lib/projects/task-type';

export interface ProjectTaskCreateOption {
  value: string;
  label: string;
  tagLabel?: string;
  disabled?: boolean;
}

export interface ProjectTaskCreateFormValues {
  projectId?: string;
  taskType?: ProjectTaskTypeCode;
  progressStatus?: string;
  priority?: string;
  taskName: string;
  description?: string;
  assigneeId?: string | string[];
}

export interface ProjectTaskCreateScreenData {
  breadcrumbItems: BreadcrumbItemInput[];
  title: string;
  description: string;
  projectOptions: ProjectTaskCreateOption[];
  taskTypeOptions: ProjectTaskCreateOption[];
  progressStatusOptions: ProjectTaskCreateOption[];
  priorityOptions: ProjectTaskCreateOption[];
  assigneeOptions: ProjectTaskCreateOption[];
  initialValues?: Partial<ProjectTaskCreateFormValues>;
  isSubmitting?: boolean;
  disableProjectSelection?: boolean;
  enableMultipleAssignees?: boolean;
  matchMrApproverExperience?: boolean;
  requireSubmitConfirm?: boolean;
  submitButtonLabel?: string;
  submitConfirmTitle?: string;
  submitConfirmDescription?: string;
  submitConfirmOkText?: string;
  submitSuccessMessage?: string;
  submitFailedMessage?: string;
}
