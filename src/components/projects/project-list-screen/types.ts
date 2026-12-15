import type { BreadcrumbItemInput } from '@/components/common/breadcrumb';

export type PmsProjectStatus = 'scheduled' | 'in_progress' | 'completed';
export type PmsRequestedStatus = 'approved' | 'pending' | 'rejected' | 'cancelled';
export type PmsRequestedProjectAction = 'cancel_request' | 'view_reason';
export type PmsProjectTabKey = 'all' | 'requested';
export type PmsStatusFilter = 'all' | PmsProjectStatus;
export type PmsRequestedStatusFilter = 'all' | Exclude<PmsRequestedStatus, 'cancelled'>;
export type ProjectListStatusFilter = 'all' | PmsProjectStatus | Exclude<PmsRequestedStatus, 'cancelled'>;
export type ProjectListSearchField = 'projectName' | 'projectId' | 'startDate' | 'endDate';

export interface ProjectListSearchCriteria {
  projectName?: string;
  projectId?: string;
  startDate?: string;
  endDate?: string;
}

export interface ProjectListSearchSuggestions {
  projectNames: string[];
  projectIds: string[];
}

export interface PmsTabItem {
  key: PmsProjectTabKey;
  label: string;
  count: number;
}

export interface PmsStatusFilterOption {
  value: Exclude<ProjectListStatusFilter, 'all'>;
  label: string;
}

export interface PmsAllProjectRow {
  key: string;
  pmsId?: number;
  projectId: string;
  projectName: string;
  status: PmsProjectStatus;
  startDate: string;
  endDate: string;
  startDateValue?: string;
  endDateValue?: string;
}

export interface PmsRequestedProjectRow {
  key: string;
  pmsId?: number;
  projectId: string;
  projectName: string;
  requestedStatus: PmsRequestedStatus;
  startDate?: string;
  endDate?: string;
  startDateValue?: string;
  endDateValue?: string;
  requestedAtLabel?: string;
  actionType?: PmsRequestedProjectAction;
}

export type PmsProjectRow = PmsAllProjectRow | PmsRequestedProjectRow;

export interface ProjectListReasonModalState {
  open: boolean;
  kind: 'cancelled' | 'rejected';
  reason?: string;
  isLoading: boolean;
  errorMessage?: string;
}

export interface ProjectListInfiniteState {
  hasNextPage: boolean;
  isInitialLoading: boolean;
  isFetchingNextPage: boolean;
  isLoadMoreError: boolean;
}

export interface ProjectListScreenData {
  breadcrumbItems: BreadcrumbItemInput[];
  title: string;
  createButtonLabel: string;
  searchPlaceholder: string;
  emptyDescription: string;
  canManageProjects: boolean;
  activeTab: PmsProjectTabKey;
  tabs: PmsTabItem[];
  statusFilterOptions: PmsStatusFilterOption[];
  selectedStatusFilter: ProjectListStatusFilter;
  searchCriteria: ProjectListSearchCriteria;
  searchSuggestions: ProjectListSearchSuggestions;
  rows: PmsProjectRow[];
  infinite: ProjectListInfiniteState;
  reasonModal: ProjectListReasonModalState;
  errorMessage?: string;
}

export const isRequestedProjectRow = (row: PmsProjectRow): row is PmsRequestedProjectRow => {
  return 'requestedStatus' in row;
};

export const isAllProjectRow = (row: PmsProjectRow): row is PmsAllProjectRow => {
  return 'status' in row;
};
