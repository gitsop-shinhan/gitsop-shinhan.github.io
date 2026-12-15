import type { BreadcrumbItemInput } from '@/components/common/breadcrumb';

interface DateValue {
  valueOf: () => number;
}

export interface ProjectCreateOption {
  value: string;
  label: string;
}

export interface ProjectMemberOption extends ProjectCreateOption {
  userNm?: string;
  deptNm?: string;
  avatarSrc?: string;
}

export interface ItbpiProjectOption extends ProjectCreateOption {
  projectCode?: string;
  projectName: string;
  projectStartDate?: string;
  projectEndDate?: string;
  memberValues?: string[];
}

export interface ProjectCreateRequestFormValues {
  requestTitle: string;
  requestContent?: string;
  itbpiProject?: string;
  projectName: string;
  projectStartDate?: DateValue;
  projectEndDate?: DateValue;
  projectMembers?: string[];
  projectId: string;
  projectDescription?: string;
  kanbanTemplate?: string;
  useMattermost?: boolean;
}

export interface ProjectCreateRequestScreenData {
  breadcrumbItems: BreadcrumbItemInput[];
  itbpiProjectOptions: ItbpiProjectOption[];
  isItbpiProjectDisabled?: boolean;
  projectMemberOptions: ProjectMemberOption[];
  kanbanTemplateOptions: ProjectCreateOption[];
  isItbpiProjectLoading?: boolean;
  isProjectMemberSearching?: boolean;
  initialValues?: Partial<ProjectCreateRequestFormValues>;
  isSubmitting?: boolean;
}

export interface ProjectIdCheckResult {
  available: boolean;
  normalizedProjectId?: string;
  message?: string;
}
