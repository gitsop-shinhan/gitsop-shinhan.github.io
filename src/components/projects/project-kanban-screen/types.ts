import type { BreadcrumbItemInput } from '@/components/common/breadcrumb';
import type { ProjectTicketDetailPanelData } from '@/components/projects/project-ticket-detail-panel/types';

export type ProjectKanbanAvatar =
  | {
      key: string;
      type: 'photo';
      name: string;
      photoSrc: string;
    }
  | {
      key: string;
      type: 'initial';
      name: string;
      label: string;
      backgroundColor: string;
      textColor: string;
    };

export interface ProjectKanbanCard {
  key: string;
  taskId: number;
  columnId?: number;
  taskCode: string;
  taskName: string;
  categoryLabel: string;
  priorityLabel: string;
  assignees: ProjectKanbanAvatar[];
  assigneeSummary: string;
  extraAssigneeCount?: number;
  commentCount: number;
  description?: string;
}

export interface ProjectKanbanAssigneeDetail {
  key: string;
  name: string;
  userId: string;
  avatar: ProjectKanbanAvatar;
}

export interface ProjectKanbanActivityItem {
  key: string;
  type: 'system';
  title: string;
  timestamp?: string;
}

export interface ProjectKanbanMilestoneDetail {
  milestoneId: number;
  name: string;
  statusLabel: string;
  progressPercent: number;
  startDate: string;
  endDate: string;
  overdueText?: string;
}

export type ProjectKanbanColumnTone = 'neutral' | 'success' | 'draft';

export interface ProjectKanbanColumn {
  key: string;
  columnId?: number;
  title: string;
  count: number;
  tone: ProjectKanbanColumnTone;
  cards: ProjectKanbanCard[];
  canAddCard?: boolean;
  canLoadMore?: boolean;
  canManage?: boolean;
  canMoveLeft?: boolean;
  canMoveRight?: boolean;
  isTitleEditing?: boolean;
  titleInputValue?: string;
  emptyGuideMessage?: string;
}

export interface ProjectKanbanProjectOption {
  key: string;
  label: string;
}

export interface ProjectKanbanFilterOption {
  key: string;
  label: string;
}

export interface ProjectKanbanSelectedCardDetail {
  key: string;
  taskId: number;
  projectName: string;
  columnTitle: string;
  taskCode: string;
  taskName: string;
  taskTypeLabel: string;
  priorityLabel: string;
  assigneeSummary: string;
  description: string;
  assignees: ProjectKanbanAssigneeDetail[];
  createdAt?: string;
  updatedAt?: string;
  lastMovedAt?: string;
  linkedMergeRequestId?: string;
  milestone?: ProjectKanbanMilestoneDetail;
  activityItems: ProjectKanbanActivityItem[];
}

export interface ProjectKanbanScreenData {
  breadcrumbItems: BreadcrumbItemInput[];
  title: string;
  projectSelectPlaceholder: string;
  projectEmptyMessage: string;
  filterSelectPlaceholder: string;
  assigneeLabel: string;
  createCardAriaLabel: string;
  emptyGuideMessage: string;
  boardEmptyTitle: string;
  boardEmptyDescription: string;
  boardLimitMessage: string;
  columnTitlePlaceholder: string;
  columnTitleMaxLength: number;
  columnTitleGuideMessage: string;
  addBoardLabel: string;
  loadMoreLabel: string;
  selectedProjectKey: string;
  selectedFilterKey: string;
  projectOptions: ProjectKanbanProjectOption[];
  filterOptions: ProjectKanbanFilterOption[];
  columns: ProjectKanbanColumn[];
  canAddBoard: boolean;
  hasDraftBoard: boolean;
  draftBoardTitle: string;
  isBoardCreating: boolean;
  isLoading: boolean;
  isCardMovePending: boolean;
  movingCardKey?: string;
  activeCardKey?: string;
  isDetailOpen?: boolean;
  selectedCard?: ProjectKanbanSelectedCardDetail;
  ticketDetailPanel?: ProjectTicketDetailPanelData;
  isDetailLoading?: boolean;
  detailErrorMessage?: string;
  errorMessage?: string;
}
