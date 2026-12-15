import type { BreadcrumbItemInput } from '@/components/common/breadcrumb';

interface DateValue {
  valueOf: () => number;
}

export interface ProjectMilestoneFormOption {
  value: string;
  label: string;
  secondaryLabel?: string;
}

export interface ProjectMilestoneFormValues {
  projectId?: string;
  name: string;
  description?: string;
  ticketIds?: string[];
  startDate?: DateValue | string;
  endDate?: DateValue | string;
}

export interface ProjectMilestoneFormScreenData {
  breadcrumbItems: BreadcrumbItemInput[];
  title: string;
  description: string;
  projectOptions: ProjectMilestoneFormOption[];
  ticketOptions: ProjectMilestoneFormOption[];
  initialValues?: Partial<ProjectMilestoneFormValues>;
  disableProjectSelection?: boolean;
  showProjectRequiredMark?: boolean;
  submitButtonLabel: string;
  successMessage: string;
  errorMessage?: string;
}

export interface ProjectMilestoneFormSubmitResult {
  milestoneId: string;
}
