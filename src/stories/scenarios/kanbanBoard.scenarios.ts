import type { ComponentProps } from 'react';
import { ReadOnlyKanbanBoard } from '@/components/common/kanban-board';

type KanbanBoardStoryArgs = ComponentProps<typeof ReadOnlyKanbanBoard>;

const previewColumns: KanbanBoardStoryArgs['columns'] = [
  { key: 'open', title: 'Open', tone: 'neutral', count: 1, cards: [{ key: 'scope', title: '요구사항 정리' }] },
  { key: 'progress', title: 'In Progress', tone: 'draft', count: 2, cards: [
    { key: 'design', title: 'UI 설계' },
    { key: 'dev', title: '개발 작업' },
  ] },
  { key: 'review', title: 'Review', tone: 'neutral', count: 1, cards: [{ key: 'qa', title: 'QA 점검' }] },
  { key: 'closed', title: 'Closed', tone: 'success', count: 1, cards: [{ key: 'release', title: '릴리즈 체크' }] },
];

export const kanbanBoardScenarios: {
  readOnly: KanbanBoardStoryArgs;
  interactive: KanbanBoardStoryArgs;
  emptyColumn: KanbanBoardStoryArgs;
  darkMode: KanbanBoardStoryArgs;
} = {
  readOnly: {
    columns: previewColumns,
    compact: true,
  },
  interactive: {
    columns: previewColumns,
    compact: true,
    activeCardKey: previewColumns[1]?.cards[0]?.key,
    onCardClick: () => {},
  },
  emptyColumn: {
    columns: previewColumns.map((column, index) => (
      index === 1 ? { ...column, cards: [], count: 0 } : column
    )),
    compact: true,
  },
  darkMode: {
    columns: previewColumns,
    compact: true,
  },
};
