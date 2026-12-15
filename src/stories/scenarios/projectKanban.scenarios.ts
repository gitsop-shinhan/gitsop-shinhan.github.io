import {
  createProjectKanbanScreenActions,
  type ProjectKanbanScreenActions,
} from '@/components/projects/project-kanban-screen/actions';
import {
  mockProjectKanbanScreenData,
} from '@/components/projects/project-kanban-screen/fixture';
import type { ProjectKanbanScreenData } from '@/components/projects/project-kanban-screen/types';
import { createScenarioActions, withNetworkSim } from './_scenarios.template';

const baseActions: ProjectKanbanScreenActions = createProjectKanbanScreenActions({
  onCheckDeleteColumn: async (column) => ({
    canDelete: column.count === 0,
    taskCount: column.count,
  }),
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
  onDeleteTicketPanel: async () => {},
  onDeleteTask: async () => {},
  onMoveCard: async () => {},
  onEditColumnTitle: async () => {},
  onChangeColumnTitle: async () => {},
  onSubmitColumnTitle: async () => {},
  onCancelColumnTitle: async () => {},
  onMoveColumn: async () => {},
  onDeleteColumn: async () => {},
});

const emptyData: ProjectKanbanScreenData = {
  ...mockProjectKanbanScreenData,
  selectedProjectKey: '__none__',
  columns: [],
  isDetailOpen: false,
  selectedCard: undefined,
  activeCardKey: undefined,
  isCardMovePending: false,
  movingCardKey: undefined,
};

const expandedColumnData: ProjectKanbanScreenData = {
  ...mockProjectKanbanScreenData,
  columns: mockProjectKanbanScreenData.columns.map((column, columnIndex) => {
    if (columnIndex !== 0) {
      return column;
    }

    const baseCard = column.cards[0];
    if (!baseCard) {
      return column;
    }

    const extraCards = Array.from({ length: 5 }, (_, index) => ({
      ...baseCard,
      key: `not-started-extra-${index + 1}`,
      taskId: 300 + index + 1,
      taskCode: `P2024-10138-10${index + 1}`,
      taskName: `더보기로 추가된 업무 ${index + 1}`,
    }));

    const cards = [...column.cards, ...extraCards];

    return {
      ...column,
      count: cards.length,
      canLoadMore: false,
      cards,
    };
  }),
  isDetailOpen: false,
  selectedCard: undefined,
  activeCardKey: undefined,
};

const editingBoardTitleData: ProjectKanbanScreenData = {
  ...mockProjectKanbanScreenData,
  columns: mockProjectKanbanScreenData.columns.map((column) => {
    if (!column.canManage) {
      return column;
    }

    return {
      ...column,
      isTitleEditing: true,
      titleInputValue: column.title,
    };
  }),
  isDetailOpen: false,
  selectedCard: undefined,
  activeCardKey: undefined,
};

const detailOpenData: ProjectKanbanScreenData = {
  ...mockProjectKanbanScreenData,
  isDetailOpen: true,
  activeCardKey: 'completed-001',
};

const limitReachedData: ProjectKanbanScreenData = {
  ...mockProjectKanbanScreenData,
  columns: [
    ...mockProjectKanbanScreenData.columns,
    {
      key: 'qa-review',
      columnId: 4,
      title: 'QA 검수',
      count: 1,
      tone: 'neutral',
      cards: [],
      canAddCard: true,
      canManage: true,
      canMoveLeft: true,
      canMoveRight: true,
    },
    {
      key: 'release-ready',
      columnId: 5,
      title: '배포 대기',
      count: 0,
      tone: 'neutral',
      cards: [],
      canAddCard: true,
      canManage: true,
      canMoveLeft: true,
      canMoveRight: true,
    },
    {
      key: 'staging-check',
      columnId: 6,
      title: '스테이징 검증',
      count: 0,
      tone: 'neutral',
      cards: [],
      canAddCard: true,
      canManage: true,
      canMoveLeft: true,
      canMoveRight: true,
    },
    {
      key: 'done',
      columnId: 7,
      title: '완료',
      count: 0,
      tone: 'success',
      cards: [],
      canAddCard: true,
      canManage: false,
      canMoveLeft: false,
      canMoveRight: false,
    },
  ],
  canAddBoard: false,
  hasDraftBoard: false,
  isDetailOpen: false,
  selectedCard: undefined,
  activeCardKey: undefined,
};

const noProjectsData: ProjectKanbanScreenData = {
  ...mockProjectKanbanScreenData,
  selectedProjectKey: '__none__',
  projectOptions: [],
  columns: [],
  isDetailOpen: false,
  selectedCard: undefined,
  activeCardKey: undefined,
};

export const projectKanbanScenarios = {
  happyPath: {
    data: mockProjectKanbanScreenData,
    actions: baseActions,
  },
  emptyResult: {
    data: emptyData,
    actions: baseActions,
  },
  noProjects: {
    data: noProjectsData,
    actions: baseActions,
  },
  error: {
    data: {
      ...mockProjectKanbanScreenData,
      errorMessage: '보드를 불러오지 못했습니다.',
    },
    actions: baseActions,
  },
  slowNetwork: {
    data: {
      ...mockProjectKanbanScreenData,
      isLoading: true,
      isDetailOpen: false,
      selectedCard: undefined,
      activeCardKey: undefined,
      isCardMovePending: false,
      movingCardKey: undefined,
    },
    actions: createScenarioActions(baseActions, {
      onMoveCard: withNetworkSim(async () => {}, { delayMs: 1200 }),
    }),
  },
  movePending: {
    data: {
      ...mockProjectKanbanScreenData,
      isCardMovePending: true,
      movingCardKey: 'completed-001',
    },
    actions: baseActions,
  },
  expandedColumn: {
    data: expandedColumnData,
    actions: baseActions,
  },
  editingBoardTitle: {
    data: editingBoardTitleData,
    actions: baseActions,
  },
  detailOpen: {
    data: detailOpenData,
    actions: baseActions,
  },
  limitReached: {
    data: limitReachedData,
    actions: baseActions,
  },
  moveError: {
    data: mockProjectKanbanScreenData,
    actions: createScenarioActions(baseActions, {
      onMoveCard: async () => {
        throw new Error('태스크 이동에 실패했습니다.');
      },
    }),
  },
};
