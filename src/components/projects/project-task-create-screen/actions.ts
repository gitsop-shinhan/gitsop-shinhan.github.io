import type { ProjectTaskCreateFormValues } from './types';

export type ProjectTaskCreateScreenActions = {
  onCancel: () => Promise<void> | void;
  onProjectChange: (projectId?: string) => Promise<void> | void;
  onSubmit: (values: ProjectTaskCreateFormValues) => Promise<void> | void;
  onSuccess: () => Promise<void> | void;
};

export const createProjectTaskCreateScreenActions = (
  overrides: Partial<ProjectTaskCreateScreenActions> = {},
): ProjectTaskCreateScreenActions => ({
  onCancel: async () => {},
  onProjectChange: async () => {},
  onSubmit: async () => {},
  onSuccess: async () => {},
  ...overrides,
});
