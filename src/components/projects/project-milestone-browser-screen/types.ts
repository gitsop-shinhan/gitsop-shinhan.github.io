import type { BreadcrumbItemInput } from '@/components/common/breadcrumb';
import type { ProjectMilestoneDetailScreenData } from '@/components/projects/project-milestone-detail-screen/types';
import type { ProjectMilestoneFormOption } from '@/components/projects/project-milestone-form-screen/types';
import type {
  ProjectTicketDetailActivityItem,
  ProjectTicketDetailAssignee,
  ProjectTicketDetailPanelData,
  ProjectTicketLinkedMilestone,
} from '@/components/projects/project-ticket-detail-panel/types';
import type {
  MilestonePriority,
  MilestoneStatus,
  MilestoneTimelineScale,
  MilestoneTicketProgressStatus,
  MilestoneViewMode,
} from '@/lib/projects/milestone-model';
import type { ProjectTaskTypeCode } from '@/lib/projects/task-type';

export interface ProjectMilestoneOption {
  value: string;
  label: string;
}

export type ProjectMilestoneListSearchField =
  | 'milestoneName'
  | 'milestoneId';

export interface ProjectMilestoneListSearchCriteria {
  milestoneName?: string;
  milestoneId?: string;
}

export interface ProjectMilestoneListSearchSuggestions {
  milestoneNames: string[];
  milestoneIds: string[];
}

export interface ProjectMilestoneListRow {
  key: string;
  milestoneId: string;
  name: string;
  startDate: string;
  endDate: string;
  status: MilestoneStatus;
  ticketCount: number;
  progressPercent: number;
}

export interface ProjectMilestoneTimelineHeaderGroup {
  key: string;
  label: string;
  spanDays: number;
}

export interface ProjectMilestoneTimelineCell {
  key: string;
  label?: string;
  secondaryLabel?: string;
  spanDays: number;
  isToday?: boolean;
  isWeekend?: boolean;
  isSunday?: boolean;
  isSaturday?: boolean;
  isWeekDivider?: boolean;
}

export interface ProjectMilestoneTimelineBar {
  leftPercent: number;
  widthPercent: number;
  label?: string;
  progressPercent?: number;
  tone: 'milestone' | 'ticket' | 'completed_summary';
}

export type ProjectMilestoneTimelineRowStatus =
  | MilestoneStatus
  | MilestoneTicketProgressStatus;

export interface ProjectMilestoneTimelineRow {
  key: string;
  milestoneId: string;
  ticketId?: string;
  parentMilestoneId?: string;
  startDate?: string;
  endDate?: string;
  label: string;
  secondaryLabel?: string;
  kind: 'milestone' | 'ticket' | 'completed_summary';
  depth: number;
  status: ProjectMilestoneTimelineRowStatus;
  countBadge?: number;
  collapsible?: boolean;
  defaultExpanded?: boolean;
  offscreenDirection?: 'left' | 'right';
  bar?: ProjectMilestoneTimelineBar;
}

export interface ProjectMilestoneBrowserTimelineData {
  projectTitle: string;
  searchCriteria: ProjectMilestoneListSearchCriteria;
  searchPlaceholder: string;
  statusOptions: ProjectMilestoneOption[];
  selectedStatus: string;
  scaleOptions: ProjectMilestoneOption[];
  selectedScale: MilestoneTimelineScale;
  todayButtonLabel: string;
  previousButtonLabel: string;
  nextButtonLabel: string;
  periodLabel: string;
  headerGroups: ProjectMilestoneTimelineHeaderGroup[];
  headerCells: ProjectMilestoneTimelineCell[];
  windowStartDate?: string;
  windowEndDate?: string;
  rows: ProjectMilestoneTimelineRow[];
  todayOffsetPercent?: number;
}

export interface ProjectMilestoneBrowserDetailTicketRow {
  key: string;
  code: string;
  title: string;
  type: ProjectTaskTypeCode;
  priority: MilestonePriority;
  progressStatus: MilestoneTicketProgressStatus;
  assigneeLabel: string;
  assigneeCount: number;
}

export interface ProjectMilestoneBrowserDetailPanelData {
  milestoneId: string;
  detail: ProjectMilestoneDetailScreenData;
  ticketProgressStatusOptions?: ProjectMilestoneFormOption[];
  editForm?: {
    projectLabel: string;
    name: string;
    description: string;
    ticketIds: string[];
    ticketOptions: ProjectMilestoneFormOption[];
    startDate?: string;
    endDate?: string;
  };
}

export type ProjectMilestoneBrowserTicketDetailAssignee = ProjectTicketDetailAssignee;
export type ProjectMilestoneBrowserTicketDetailActivityItem = ProjectTicketDetailActivityItem;
export type ProjectMilestoneBrowserTicketLinkedMilestone = ProjectTicketLinkedMilestone;
export type ProjectMilestoneBrowserTicketDetailPanelData = ProjectTicketDetailPanelData;

export interface ProjectMilestoneBrowserScreenData {
  breadcrumbItems: BreadcrumbItemInput[];
  title: string;
  canManage?: boolean;
  projectOptions: ProjectMilestoneOption[];
  selectedProjectId?: string;
  activeProjectTitle?: string;
  createButtonLabel: string;
  viewModeOptions: ProjectMilestoneOption[];
  selectedViewMode: MilestoneViewMode;
  listSearchCriteria: ProjectMilestoneListSearchCriteria;
  listSearchSuggestions: ProjectMilestoneListSearchSuggestions;
  listSearchPlaceholder: string;
  listStatusOptions: ProjectMilestoneOption[];
  listStatusFilters: ProjectMilestoneListRow['status'][];
  exportButtonLabel: string;
  emptyDescription: string;
  listRows: ProjectMilestoneListRow[];
  listInfinite: {
    hasNextPage: boolean;
    isInitialLoading: boolean;
    isFetchingNextPage: boolean;
    isLoadMoreError: boolean;
  };
  detailPanel?: ProjectMilestoneBrowserDetailPanelData;
  ticketDetailPanel?: ProjectMilestoneBrowserTicketDetailPanelData;
  timeline: ProjectMilestoneBrowserTimelineData;
  errorMessage?: string;
}
