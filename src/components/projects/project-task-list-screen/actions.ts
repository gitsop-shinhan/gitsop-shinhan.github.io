import type {
  ProjectTaskListFilters,
  ProjectTaskPriority,
  ProjectTaskRow,
  ProjectTaskSearchCriteria,
} from './types';

export type ProjectTaskListScreenActions = {
  onClearCompletedMilestone: () => void;
  onSearch: (criteria: ProjectTaskSearchCriteria) => Promise<void> | void;
  onChangeFilters: (filters: ProjectTaskListFilters) => Promise<void> | void;
  onCreateTask: () => Promise<void> | void;
  onSelectTask: (row: ProjectTaskRow) => Promise<void> | void;
  onUpdatePriority: (
    row: ProjectTaskRow,
    nextPriority: ProjectTaskPriority,
  ) => Promise<void> | void;
  onUpdateProgressStatus: (
    row: ProjectTaskRow,
    nextStatusColumnId: number,
  ) => Promise<void> | void;
};

export const createProjectTaskListScreenActions = (
  overrides: Partial<ProjectTaskListScreenActions> = {},
): ProjectTaskListScreenActions => ({
  onClearCompletedMilestone: () => {},
  onSearch: async () => {},
  onChangeFilters: async () => {},
  onCreateTask: async () => {},
  onSelectTask: async () => {},
  onUpdatePriority: async () => {},
  onUpdateProgressStatus: async () => {},
  ...overrides,
});
