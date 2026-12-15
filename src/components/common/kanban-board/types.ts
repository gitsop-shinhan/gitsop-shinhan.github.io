export type KanbanBoardColumnTone = 'neutral' | 'success' | 'draft';

export type KanbanBoardBadgeTone = 'high' | 'medium' | 'low' | 'neutral';

export type KanbanBoardAvatar =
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

export type KanbanBoardBadge = {
  key: string;
  label: string;
  tone?: KanbanBoardBadgeTone;
};

export type KanbanBoardCard = {
  key: string;
  title: string;
  metaLabels?: string[];
  badges?: KanbanBoardBadge[];
  assigneeLabel?: string;
  assignees?: KanbanBoardAvatar[];
  assigneeSummary?: string;
  extraAssigneeCount?: number;
  commentCount?: number;
};

export type KanbanBoardColumn = {
  key: string;
  title: string;
  count: number;
  tone: KanbanBoardColumnTone;
  cards: KanbanBoardCard[];
  emptyGuideMessage?: string;
};
