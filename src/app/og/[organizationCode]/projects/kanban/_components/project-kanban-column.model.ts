import type { ProjectKanbanColumn } from '@/components/projects/project-kanban-screen/types';
import {
  getPmsTaskPriorityOrder,
  isPmsClosedColumn,
  resolvePmsColumnTone,
} from '@/lib/projects/pms-task-normalizer';
import type { PmsKanbanColumnItem } from '@/services/pms-api';
import {
  DEFAULT_VISIBLE_CARD_COUNT,
  type ProjectKanbanCardEntry,
  type ProjectKanbanSortKey,
  type ProjectKanbanTranslateFn,
} from './project-kanban.constants';

type BuildKanbanColumnsParams = {
  cardsByColumnId: Map<number, ProjectKanbanCardEntry[]>;
  columnItems: PmsKanbanColumnItem[];
  draftBoardTitle: string;
  editingColumnId?: number;
  editingColumnTitle: string;
  isDraftBoardOpen: boolean;
  selectedFilterKey: ProjectKanbanSortKey;
  selectedProjectId?: number;
  tKanban: ProjectKanbanTranslateFn;
  visibleCardCountByColumn: Record<string, number>;
};

const compareNumber = (left: number, right: number) => left - right;

const resolveColumnTone = (column: PmsKanbanColumnItem): ProjectKanbanColumn['tone'] => (
  resolvePmsColumnTone(column)
);

const resolveTaskCreatedOrder = (entry: ProjectKanbanCardEntry) => {
  const createdTimestamp = entry.task.createdAt ? Date.parse(entry.task.createdAt) : NaN;
  if (Number.isFinite(createdTimestamp)) {
    return createdTimestamp;
  }
  return entry.task.taskId;
};

const compareText = (left: string, right: string) => {
  return left.localeCompare(right, undefined, { numeric: true, sensitivity: 'base' });
};

export const isClosedProjectKanbanColumn = (column: PmsKanbanColumnItem) => isPmsClosedColumn(column);

const buildTaskEntryComparator = (sortKey: ProjectKanbanSortKey) => {
  return (left: ProjectKanbanCardEntry, right: ProjectKanbanCardEntry) => {
    switch (sortKey) {
      case 'created_asc': {
        const sequenceDiff = compareNumber(resolveTaskCreatedOrder(left), resolveTaskCreatedOrder(right));
        return sequenceDiff !== 0 ? sequenceDiff : compareText(left.card.taskCode, right.card.taskCode);
      }
      case 'priority_desc': {
        const priorityDiff = compareNumber(
          getPmsTaskPriorityOrder(right.task.priority),
          getPmsTaskPriorityOrder(left.task.priority),
        );
        if (priorityDiff !== 0) {
          return priorityDiff;
        }

        return compareNumber(resolveTaskCreatedOrder(right), resolveTaskCreatedOrder(left));
      }
      case 'priority_asc': {
        const priorityDiff = compareNumber(
          getPmsTaskPriorityOrder(left.task.priority),
          getPmsTaskPriorityOrder(right.task.priority),
        );
        if (priorityDiff !== 0) {
          return priorityDiff;
        }

        return compareNumber(resolveTaskCreatedOrder(right), resolveTaskCreatedOrder(left));
      }
      case 'created_desc':
      default: {
        const sequenceDiff = compareNumber(resolveTaskCreatedOrder(right), resolveTaskCreatedOrder(left));
        return sequenceDiff !== 0 ? sequenceDiff : compareText(left.card.taskCode, right.card.taskCode);
      }
    }
  };
};

export const getDraftInsertIndex = (columns: PmsKanbanColumnItem[]) => {
  const firstClosedIndex = columns.findIndex((column) => isClosedProjectKanbanColumn(column));
  return firstClosedIndex === -1 ? columns.length : firstClosedIndex;
};

export const buildKanbanColumns = ({
  cardsByColumnId,
  columnItems,
  draftBoardTitle,
  editingColumnId,
  editingColumnTitle,
  isDraftBoardOpen,
  selectedFilterKey,
  selectedProjectId,
  tKanban,
  visibleCardCountByColumn,
}: BuildKanbanColumnsParams): ProjectKanbanColumn[] => {
  if (!selectedProjectId) {
    return [];
  }

  const comparator = buildTaskEntryComparator(selectedFilterKey);
  const firstClosedIndex = columnItems.findIndex((column) => isClosedProjectKanbanColumn(column));
  const lastMovableIndex = firstClosedIndex === -1 ? columnItems.length - 1 : firstClosedIndex - 1;

  const mappedColumns: ProjectKanbanColumn[] = columnItems.map((column, index) => {
    const columnKey = `column-${column.columnId}`;
    const sourceEntries = [...(cardsByColumnId.get(column.columnId) ?? [])].sort(comparator);
    const visibleCount = visibleCardCountByColumn[columnKey] ?? DEFAULT_VISIBLE_CARD_COUNT;
    const visibleCards = sourceEntries
      .slice(0, visibleCount)
      .map((entry) => entry.card);

    const isCompleted = isClosedProjectKanbanColumn(column);
    const canManage = !isCompleted && index > 0;

    return {
      key: columnKey,
      columnId: column.columnId,
      title: column.name || '-',
      count: sourceEntries.length,
      tone: resolveColumnTone(column),
      cards: visibleCards,
      canAddCard: !isCompleted,
      canLoadMore: sourceEntries.length > visibleCards.length,
      canManage,
      canMoveLeft: canManage && index > 1,
      canMoveRight: canManage && index < lastMovableIndex,
      isTitleEditing: editingColumnId === column.columnId,
      titleInputValue: editingColumnId === column.columnId ? editingColumnTitle : undefined,
      emptyGuideMessage: !isCompleted && sourceEntries.length === 0
        ? tKanban('columnTitleGuideMessage')
        : undefined,
    };
  });

  if (isDraftBoardOpen) {
    mappedColumns.splice(getDraftInsertIndex(columnItems), 0, {
      key: 'draft-column',
      title: '',
      count: 0,
      tone: 'draft',
      cards: [],
      isTitleEditing: true,
      titleInputValue: draftBoardTitle,
      emptyGuideMessage: tKanban('columnTitleGuideMessage'),
    });
  }

  return mappedColumns;
};

export const moveColumnIds = (
  columns: PmsKanbanColumnItem[],
  targetColumnId: number,
  direction: 'left' | 'right',
) => {
  const ids = columns.map((column) => column.columnId).filter((columnId) => columnId > 0);
  const currentIndex = columns.findIndex((column) => column.columnId === targetColumnId);

  if (currentIndex === -1) {
    return ids;
  }

  const firstClosedIndex = columns.findIndex((column) => isClosedProjectKanbanColumn(column));
  const minIndex = 1;
  const maxIndex = firstClosedIndex === -1 ? columns.length - 1 : firstClosedIndex - 1;
  const targetIndex = direction === 'left'
    ? Math.max(minIndex, currentIndex - 1)
    : Math.min(maxIndex, currentIndex + 1);

  if (currentIndex === targetIndex) {
    return ids;
  }

  const nextIds = [...ids];
  [nextIds[currentIndex], nextIds[targetIndex]] = [nextIds[targetIndex], nextIds[currentIndex]];
  return nextIds;
};
