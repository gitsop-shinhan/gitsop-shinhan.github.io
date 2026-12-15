'use client';

import {
  AssigneeAvatar,
  KanbanBoardCardBody,
  resolvePriorityTone,
  type KanbanBoardBadgeTone,
} from '@/components/common/kanban-board';
import type { ProjectKanbanCard } from '../../types';

type KanbanCardContentProps = {
  card: ProjectKanbanCard;
  assigneeLabel: string;
};

export type KanbanPriorityTone = KanbanBoardBadgeTone;

export { AssigneeAvatar, resolvePriorityTone };

export default function KanbanCardContent({
  card,
  assigneeLabel,
}: KanbanCardContentProps) {
  return (
    <KanbanBoardCardBody
      title={card.taskName}
      metaLabels={[card.categoryLabel]}
      badges={[
        {
          key: `${card.key}-priority`,
          label: card.priorityLabel,
          tone: resolvePriorityTone(card.priorityLabel),
        },
      ]}
      assigneeLabel={assigneeLabel}
      assignees={card.assignees}
      assigneeSummary={card.assigneeSummary}
      extraAssigneeCount={card.extraAssigneeCount}
      commentCount={card.commentCount}
    />
  );
}
