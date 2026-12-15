import type { MilestoneTimelineScale, MilestoneViewMode } from '@/lib/projects/milestone-model';
import type { ProjectMilestoneFormValues } from '@/components/projects/project-milestone-form-screen/types';
import type { ProjectMilestoneTicketFormValues } from '@/components/projects/project-milestone-ticket-form-screen/types';
import type { ProjectTicketDetailCommentPayload } from '@/components/projects/project-ticket-detail-panel/types';
import type { ProjectMilestoneListRow, ProjectMilestoneListSearchCriteria } from './types';

export type ProjectMilestoneBrowserScreenActions = {
  onSelectProject: (projectId: string) => Promise<void> | void;
  onCreateMilestone: () => Promise<void> | void;
  onChangeViewMode: (viewMode: MilestoneViewMode) => Promise<void> | void;
  onChangeTimelineStatus: (status: string) => Promise<void> | void;
  onChangeTimelineScale: (scale: MilestoneTimelineScale) => Promise<void> | void;
  onResetTimeline: () => Promise<void> | void;
  onShiftTimeline: (direction: 'prev' | 'next') => Promise<void> | void;
  onExtendTimelineWindow: (direction: 'prev' | 'next') => Promise<void> | void;
  onJumpTimelineToDate: (targetDate: string) => Promise<void> | void;
  onSearchTimeline: (criteria: ProjectMilestoneListSearchCriteria) => Promise<void> | void;
  onSearchList: (criteria: ProjectMilestoneListSearchCriteria) => Promise<void> | void;
  onChangeListStatusFilters: (statuses: ProjectMilestoneListRow['status'][]) => Promise<void> | void;
  onOpenMilestonePage: (milestoneId: string) => Promise<void> | void;
  onSelectMilestone: (milestoneId: string) => Promise<void> | void;
  onSelectTicket: (ticketId: string) => Promise<void> | void;
  onCloseMilestonePanel: () => Promise<void> | void;
  onCloseTicketPanel: () => Promise<void> | void;
  onEditMilestone: (milestoneId: string) => Promise<void> | void;
  onSubmitMilestonePanelEdit: (
    milestoneId: string,
    values: ProjectMilestoneFormValues,
  ) => Promise<void> | void;
  onEditTicket: (ticketId: string) => Promise<void> | void;
  onSubmitTicketPanelEdit: (
    ticketId: string,
    values: ProjectMilestoneTicketFormValues,
  ) => Promise<void> | void;
  onQuickUpdateMilestoneDetailTicket: (
    ticketId: string,
    values: Pick<ProjectMilestoneTicketFormValues, 'progressStatus' | 'priority'>,
  ) => Promise<void> | void;
  onAddTicketPanelComment?: (
    ticketId: string,
    payload: ProjectTicketDetailCommentPayload,
  ) => Promise<void> | void;
  onOpenTicketPanelMergeRequest?: (mergeRequestId: string) => Promise<void> | void;
  onDeleteTicketPanel: (ticketId: string) => Promise<void> | void;
  onMoveTimelineMilestone: (milestoneId: string, startDate: string, endDate: string) => Promise<void> | void;
  onMoveTimelineTicket: (ticketId: string, targetMilestoneId: string) => Promise<void> | void;
  onLoadMore: () => Promise<void> | void;
  onExportCsv: () => Promise<void> | void;
};

export const createProjectMilestoneBrowserScreenActions = (
  overrides: Partial<ProjectMilestoneBrowserScreenActions> = {},
): ProjectMilestoneBrowserScreenActions => ({
  onSelectProject: async () => {},
  onCreateMilestone: async () => {},
  onChangeViewMode: async () => {},
  onChangeTimelineStatus: async () => {},
  onChangeTimelineScale: async () => {},
  onResetTimeline: async () => {},
  onShiftTimeline: async () => {},
  onExtendTimelineWindow: async () => {},
  onJumpTimelineToDate: async () => {},
  onSearchTimeline: async () => {},
  onSearchList: async () => {},
  onChangeListStatusFilters: async () => {},
  onOpenMilestonePage: async () => {},
  onSelectMilestone: async () => {},
  onSelectTicket: async () => {},
  onCloseMilestonePanel: async () => {},
  onCloseTicketPanel: async () => {},
  onEditMilestone: async () => {},
  onSubmitMilestonePanelEdit: async () => {},
  onEditTicket: async () => {},
  onSubmitTicketPanelEdit: async () => {},
  onQuickUpdateMilestoneDetailTicket: async () => {},
  onDeleteTicketPanel: async () => {},
  onMoveTimelineMilestone: async () => {},
  onMoveTimelineTicket: async () => {},
  onLoadMore: async () => {},
  onExportCsv: async () => {},
  ...overrides,
});
