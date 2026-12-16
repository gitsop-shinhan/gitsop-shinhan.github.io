import type { BreadcrumbItemInput } from '@/components/common/breadcrumb';
import type { TableFilterDropdownOption } from '@/components/common/table-filter-dropdown';
import type { ProjectTaskTypeCode } from '@/lib/projects/task-type';

export type ProjectTaskType = ProjectTaskTypeCode;
export type ProjectTaskPriority = 'low' | 'medium' | 'high';
export type ProjectTaskProgressStatus = 'in_progress' | 'completed' | 'not_started';
export type ProjectTaskListFilterKey = 'projectName' | 'taskType' | 'priority' | 'progressStatus';
export type ProjectTaskListFilterOption = TableFilterDropdownOption;
export type ProjectTaskSearchField = 'projectName' | 'taskName' | 'assignee' | 'progressStatus';

export type ProjectTaskListFilters = Record<ProjectTaskListFilterKey, string[]>;
export type ProjectTaskSearchCriteria = Partial<Record<ProjectTaskSearchField, string>>;

export type ProjectTaskAssignee =
  | {
      type: 'single';
      name: string;
      userIds: string[];
      avatarImageSrc?: string;
    }
  | {
      type: 'group';
      name: string;
      extraCount: number;
      userIds: string[];
      avatarImageSrc?: string;
    };

export interface ProjectTaskStatusColumnOption {
  columnId: number;
  label: string;
  progressStatus: ProjectTaskProgressStatus;
}

export interface ProjectTaskRow {
  key: string;
  pmsId: number;
  taskId: number;
  milestoneId?: number;
  mrInfoSeq?: number;
  projectName: string;
  taskName: string;
  taskCode: string;
  taskType: ProjectTaskType;
  priority: ProjectTaskPriority;
  statusColumnId?: number;
  progressStatus: ProjectTaskProgressStatus;
  progressStatusLabel: string;
  statusColumnOptions?: ProjectTaskStatusColumnOption[];
  assignee: ProjectTaskAssignee;
}

export interface ProjectTaskSearchSuggestions {
  projectNames: string[];
  taskNames: string[];
  assignees: string[];
  progressStatuses: string[];
}

export interface ProjectTaskListScreenData {
  breadcrumbItems: BreadcrumbItemInput[];
  title: string;
  createButtonLabel: string;
  createdToastMessage?: string;
  completedMilestoneLabel?: string;
  isLoading: boolean;
  searchPlaceholder: string;
  emptyDescription: string;
  searchCriteria: ProjectTaskSearchCriteria;
  searchSuggestions: ProjectTaskSearchSuggestions;
  rows: ProjectTaskRow[];
  filters: ProjectTaskListFilters;
  filterOptions: Record<ProjectTaskListFilterKey, ProjectTaskListFilterOption[]>;
  errorMessage?: string;
}
