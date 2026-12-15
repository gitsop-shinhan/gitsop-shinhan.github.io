import type {
  ProjectMilestoneFormSubmitResult,
  ProjectMilestoneFormValues,
} from './types';

export type ProjectMilestoneFormScreenActions = {
  onCancel: () => Promise<void> | void;
  onProjectChange: (projectId?: string) => Promise<void> | void;
  onSubmit: (
    values: ProjectMilestoneFormValues,
  ) => Promise<ProjectMilestoneFormSubmitResult> | ProjectMilestoneFormSubmitResult;
  onSuccess: (milestoneId: string) => Promise<void> | void;
};

export const createProjectMilestoneFormScreenActions = (
  overrides: Partial<ProjectMilestoneFormScreenActions> = {},
): ProjectMilestoneFormScreenActions => ({
  onCancel: async () => {},
  onProjectChange: async () => {},
  onSubmit: async () => ({ milestoneId: '' }),
  onSuccess: async () => {},
  ...overrides,
});
