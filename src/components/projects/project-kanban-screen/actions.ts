import type {
  ProjectKanbanCard,
  ProjectKanbanColumn,
  ProjectKanbanSelectedCardDetail,
} from './types';
import type { ProjectMilestoneTicketFormValues } from '@/components/projects/project-milestone-ticket-form-screen/types';
import type { ProjectTicketDetailCommentPayload } from '@/components/projects/project-ticket-detail-panel/types';

export type ProjectKanbanScreenActions = {
  onCheckDeleteColumn: (
    column: ProjectKanbanColumn,
  ) => Promise<{ canDelete: boolean; taskCount: number }> | { canDelete: boolean; taskCount: number };
  onProjectChange: (projectKey: string) => Promise<void> | void;
  onFilterChange: (filterKey: string) => Promise<void> | void;
  onCreateBoard: () => Promise<void> | void;
  onCancelCreateBoard: () => Promise<void> | void;
  onCreateBoardTitleChange: (title: string) => Promise<void> | void;
  onSubmitCreateBoard: () => Promise<void> | void;
  onCreateCard: (column: ProjectKanbanColumn) => Promise<void> | void;
  onLoadMore: (column: ProjectKanbanColumn) => Promise<void> | void;
  onSelectCard: (column: ProjectKanbanColumn, card: ProjectKanbanCard) => Promise<void> | void;
  onCloseCardDetail: () => Promise<void> | void;
  onEditTask: (card: ProjectKanbanSelectedCardDetail) => Promise<void> | void;
  onSubmitTicketPanelEdit: (
    ticketId: string,
    values: ProjectMilestoneTicketFormValues,
  ) => Promise<void> | void;
  onAddTicketPanelComment?: (
    ticketId: string,
    payload: ProjectTicketDetailCommentPayload,
  ) => Promise<void> | void;
  onOpenTicketPanelMergeRequest?: (mergeRequestId: string) => Promise<void> | void;
  onOpenTicketPanelMilestone: (milestoneId: string) => void;
  onDeleteTicketPanel: (ticketId: string) => Promise<void> | void;
  onDeleteTask: (card: ProjectKanbanSelectedCardDetail) => Promise<void> | void;
  onMoveCard: (payload: {
    card: ProjectKanbanCard;
    fromColumn: ProjectKanbanColumn;
    toColumn: ProjectKanbanColumn;
    orderNo: number;
  }) => Promise<void> | void;
  onEditColumnTitle: (column: ProjectKanbanColumn) => Promise<void> | void;
  onChangeColumnTitle: (column: ProjectKanbanColumn, title: string) => Promise<void> | void;
  onSubmitColumnTitle: (column: ProjectKanbanColumn) => Promise<void> | void;
  onCancelColumnTitle: (column: ProjectKanbanColumn) => Promise<void> | void;
  onMoveColumn: (column: ProjectKanbanColumn, direction: 'left' | 'right') => Promise<void> | void;
  onDeleteColumn: (column: ProjectKanbanColumn) => Promise<void> | void;
};

export const createProjectKanbanScreenActions = (
  overrides: Partial<ProjectKanbanScreenActions> = {},
): ProjectKanbanScreenActions => ({
  onCheckDeleteColumn: async () => ({ canDelete: true, taskCount: 0 }),
  onProjectChange: async () => {},
  onFilterChange: async () => {},
  onCreateBoard: async () => {},
  onCancelCreateBoard: async () => {},
  onCreateBoardTitleChange: async () => {},
  onSubmitCreateBoard: async () => {},
  onCreateCard: async () => {},
  onLoadMore: async () => {},
  onSelectCard: async () => {},
  onCloseCardDetail: async () => {},
  onEditTask: async () => {},
  onSubmitTicketPanelEdit: async () => {},
  onOpenTicketPanelMilestone: () => {},
  onDeleteTicketPanel: async () => {},
  onDeleteTask: async () => {},
  onMoveCard: async () => {},
  onEditColumnTitle: async () => {},
  onChangeColumnTitle: async () => {},
  onSubmitColumnTitle: async () => {},
  onCancelColumnTitle: async () => {},
  onMoveColumn: async () => {},
  onDeleteColumn: async () => {},
  ...overrides,
});
