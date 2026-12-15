import type { ProjectTicketDetailCommentPayload } from '@/components/projects/project-ticket-detail-panel/types';

export type ProjectMilestoneTicketDetailScreenActions = {
  onBack: () => Promise<void> | void;
  onEdit: (ticketId: string) => Promise<void> | void;
  onDelete: (ticketId: string) => Promise<void> | void;
  onAddComment?: (payload: ProjectTicketDetailCommentPayload) => Promise<void> | void;
  onOpenTaskList: () => Promise<void> | void;
  onOpenMilestone: (milestoneId: string) => Promise<void> | void;
  onOpenMergeRequest?: (mergeRequestId: string) => Promise<void> | void;
};

export const createProjectMilestoneTicketDetailScreenActions = (
  overrides: Partial<ProjectMilestoneTicketDetailScreenActions> = {},
): ProjectMilestoneTicketDetailScreenActions => ({
  onBack: async () => {},
  onEdit: async () => {},
  onDelete: async () => {},
  onOpenTaskList: async () => {},
  onOpenMilestone: async () => {},
  ...overrides,
});
