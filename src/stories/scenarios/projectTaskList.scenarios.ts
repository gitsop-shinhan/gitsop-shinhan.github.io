import type { ProjectTaskListScreenActions } from '@/components/projects/project-task-list-screen/actions';
import {
  mockProjectTaskListFilterOptions,
  mockProjectTaskListFilters,
  mockProjectTaskListScreenData,
  mockProjectTaskRows,
} from '@/components/projects/project-task-list-screen/fixture';
import type { ProjectTaskListScreenData } from '@/components/projects/project-task-list-screen/types';
import { createScenarioActions, withNetworkSim } from './_scenarios.template';

const baseActions: ProjectTaskListScreenActions = {
  onSearch: async () => {},
  onChangeFilters: async () => {},
  onCreateTask: async () => {},
  onSelectTask: async () => {},
  onUpdatePriority: async () => {},
  onUpdateProgressStatus: async () => {},
};

const emptyData: ProjectTaskListScreenData = {
  ...mockProjectTaskListScreenData,
  rows: [],
};

const filteredSelectionData: ProjectTaskListScreenData = {
  ...mockProjectTaskListScreenData,
  searchCriteria: {
    projectName: 'GitSop UI/UX 고도화 개발',
  },
  rows: mockProjectTaskRows.filter((row) => row.projectName === 'GitSop UI/UX 고도화 개발'),
  filters: {
    ...mockProjectTaskListFilters,
    projectName: ['GitSop UI/UX 고도화 개발'],
    taskType: ['EPIC'],
    priority: ['high'],
    progressStatus: ['백로그'],
  },
};

const scrollableProjectRows = Array.from({ length: 12 }, (_, index) => ({
  ...mockProjectTaskRows[0],
  key: `task-scroll-${index + 1}`,
  projectName: `스크롤 테스트 프로젝트 ${index + 1}`,
  taskName: `스크롤 테스트 업무 ${index + 1}`,
  taskCode: `SCROLL-${index + 1}`,
}));

const scrollableOptionsData: ProjectTaskListScreenData = {
  ...mockProjectTaskListScreenData,
  searchSuggestions: {
    projectNames: scrollableProjectRows.map((row) => row.projectName),
    taskNames: scrollableProjectRows.map((row) => row.taskName),
    assignees: scrollableProjectRows.map((row) => row.assignee.name),
    progressStatuses: ['개발 중'],
  },
  rows: scrollableProjectRows,
  filterOptions: {
    ...mockProjectTaskListFilterOptions,
    projectName: scrollableProjectRows.map((row) => ({
      value: row.projectName,
      label: row.projectName,
    })),
  },
};

export const projectTaskListScenarios = {
  happyPath: {
    data: mockProjectTaskListScreenData,
    actions: baseActions,
  },
  createdToast: {
    data: {
      ...mockProjectTaskListScreenData,
      createdToastMessage: '티켓이 생성되었습니다.',
    },
    actions: baseActions,
  },
  emptyResult: {
    data: emptyData,
    actions: baseActions,
  },
  error: {
    data: {
      ...mockProjectTaskListScreenData,
      errorMessage: '티켓 목록을 불러오지 못했습니다.',
    },
    actions: createScenarioActions(baseActions, {
      onSearch: withNetworkSim(async () => {}, {
        shouldError: true,
        errorMessage: '티켓 검색에 실패했습니다.',
      }),
    }),
  },
  slowNetwork: {
    data: mockProjectTaskListScreenData,
    actions: createScenarioActions(baseActions, {
      onSearch: withNetworkSim(async () => {}, { delayMs: 1200 }),
      onCreateTask: withNetworkSim(async () => {}, { delayMs: 1200 }),
      onUpdatePriority: withNetworkSim(async () => {}, { delayMs: 1200 }),
      onUpdateProgressStatus: withNetworkSim(async () => {}, { delayMs: 1200 }),
    }),
  },
  inlineEditError: {
    data: mockProjectTaskListScreenData,
    actions: createScenarioActions(baseActions, {
      onUpdatePriority: withNetworkSim(async () => {}, {
        shouldError: true,
        errorMessage: '우선순위 저장에 실패했습니다.',
      }),
      onUpdateProgressStatus: withNetworkSim(async () => {}, {
        shouldError: true,
        errorMessage: '진행 상태 저장에 실패했습니다.',
      }),
    }),
  },
  filteredSelection: {
    data: filteredSelectionData,
    actions: baseActions,
  },
  scrollableOptions: {
    data: scrollableOptionsData,
    actions: baseActions,
  },
};
