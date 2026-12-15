import type {
  ProjectListStatusFilter,
  PmsProjectRow,
  PmsRequestedProjectAction,
  PmsRequestedProjectRow,
  PmsProjectTabKey,
  ProjectListSearchCriteria,
} from './types';

export type ProjectListScreenActions = {
  onChangeTab: (tab: PmsProjectTabKey) => Promise<void> | void;
  onSearch: (criteria: ProjectListSearchCriteria) => Promise<void> | void;
  onChangeStatusFilter: (status: ProjectListStatusFilter) => Promise<void> | void;
  onCreateProjectRequest: () => Promise<void> | void;
  onSelectProject: (row: PmsProjectRow) => Promise<void> | void;
  onRequestedProjectAction: (
    row: PmsRequestedProjectRow,
    action: PmsRequestedProjectAction,
  ) => Promise<void> | void;
  onCloseReasonModal: () => Promise<void> | void;
  onLoadMore: () => Promise<void> | void;
};

export const createProjectListScreenActions = (
  overrides: Partial<ProjectListScreenActions> = {}
): ProjectListScreenActions => ({
  onChangeTab: async () => {},
  onSearch: async () => {},
  onChangeStatusFilter: async () => {},
  onCreateProjectRequest: async () => {},
  onSelectProject: async () => {},
  onRequestedProjectAction: async () => {},
  onCloseReasonModal: async () => {},
  onLoadMore: async () => {},
  ...overrides,
});
