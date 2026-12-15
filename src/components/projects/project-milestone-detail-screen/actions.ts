export type ProjectMilestoneDetailScreenActions = {
  onBack: () => Promise<void> | void;
  onEdit: () => Promise<void> | void;
  onOpenTicket: (ticketId: string) => Promise<void> | void;
};

export const createProjectMilestoneDetailScreenActions = (
  overrides: Partial<ProjectMilestoneDetailScreenActions> = {},
): ProjectMilestoneDetailScreenActions => ({
  onBack: async () => {},
  onEdit: async () => {},
  onOpenTicket: async () => {},
  ...overrides,
});
