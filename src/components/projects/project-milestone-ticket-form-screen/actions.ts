import type {
  ProjectMilestoneTicketFormSubmitResult,
  ProjectMilestoneTicketFormValues,
} from './types';

export type ProjectMilestoneTicketFormScreenActions = {
  onCancel: () => Promise<void> | void;
  onProjectChange: (projectId?: string) => Promise<void> | void;
  onSubmit: (
    values: ProjectMilestoneTicketFormValues,
  ) => Promise<ProjectMilestoneTicketFormSubmitResult> | ProjectMilestoneTicketFormSubmitResult;
  onSuccess: (ticketId: string) => Promise<void> | void;
};

export const createProjectMilestoneTicketFormScreenActions = (
  overrides: Partial<ProjectMilestoneTicketFormScreenActions> = {},
): ProjectMilestoneTicketFormScreenActions => ({
  onCancel: async () => {},
  onProjectChange: async () => {},
  onSubmit: async () => ({ ticketId: '' }),
  onSuccess: async () => {},
  ...overrides,
});
