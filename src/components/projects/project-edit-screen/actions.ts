import type { ProjectEditScreenFormValues } from './types';

export type ProjectEditScreenActions = {
  onCancel: () => Promise<void> | void;
  onSearchProjectMembers: (keyword: string) => Promise<void> | void;
  onSubmit: (values: ProjectEditScreenFormValues) => Promise<void> | void;
};

export const createProjectEditScreenActions = (
  overrides: Partial<ProjectEditScreenActions> = {},
): ProjectEditScreenActions => ({
  onCancel: async () => {},
  onSearchProjectMembers: async () => {},
  onSubmit: async () => {},
  ...overrides,
});
