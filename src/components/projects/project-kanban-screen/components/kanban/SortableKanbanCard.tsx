'use client';

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { kanbanBoardStyles } from '@/components/common/kanban-board';
import type { ProjectKanbanScreenActions } from '../../actions';
import type {
  ProjectKanbanCard,
  ProjectKanbanColumn,
  ProjectKanbanScreenData,
} from '../../types';
import KanbanCardContent from './KanbanCardContent';

type KanbanDragData = {
  type: 'card' | 'column';
  columnKey: string;
  cardKey?: string;
};

type SortableKanbanCardProps = {
  card: ProjectKanbanCard;
  column: ProjectKanbanColumn;
  data: ProjectKanbanScreenData;
  actions: ProjectKanbanScreenActions;
  isActiveCard: boolean;
  isInteractionLocked: boolean;
  onRunAction: (runner: () => Promise<void> | void) => Promise<void>;
  consumeSuppressedClick: (cardKey: string) => boolean;
};

export default function SortableKanbanCard({
  card,
  column,
  data,
  actions,
  isActiveCard,
  isInteractionLocked,
  onRunAction,
  consumeSuppressedClick,
}: SortableKanbanCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: card.key,
    disabled: isInteractionLocked,
    data: {
      type: 'card',
      cardKey: card.key,
      columnKey: column.key,
    } satisfies KanbanDragData,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <button
      ref={setNodeRef}
      type="button"
      style={style}
      {...attributes}
      {...listeners}
      className={[
        kanbanBoardStyles.card,
        isActiveCard ? kanbanBoardStyles.cardActive : '',
        isDragging ? kanbanBoardStyles.cardDragging : '',
        data.movingCardKey === card.key ? kanbanBoardStyles.cardPending : '',
      ].filter(Boolean).join(' ')}
      onClick={() => {
        if (isInteractionLocked || consumeSuppressedClick(card.key)) {
          return;
        }

        void onRunAction(() => actions.onSelectCard(column, card));
      }}
    >
      <KanbanCardContent card={card} assigneeLabel={data.assigneeLabel} />
    </button>
  );
}
