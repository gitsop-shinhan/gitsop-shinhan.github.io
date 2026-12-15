import type { BreadcrumbItemInput } from '@/components/common/breadcrumb';

interface DateValue {
  valueOf: () => number;
}

export interface ProjectEditOption {
  value: string;
  label: string;
}

export interface ProjectEditMemberOption extends ProjectEditOption {
  secondaryLabel?: string;
  avatarSrc?: string;
}

export interface ProjectEditScreenFormValues {
  projectId: string;
  projectStartDate?: DateValue;
  projectEndDate?: DateValue;
  projectDescription?: string;
  projectMembers?: string[];
  useMattermost?: boolean;
}

export interface ProjectEditScreenData {
  breadcrumbItems: BreadcrumbItemInput[];
  title: string;
  metaItems: string[];
  memberSearchOptions: ProjectEditMemberOption[];
  selectedMembers: ProjectEditMemberOption[];
  isSelectedMembersLoading?: boolean;
  initialValues?: Partial<ProjectEditScreenFormValues>;
  isProjectMemberSearching?: boolean;
  isSubmitting?: boolean;
  errorMessage?: string;
}
