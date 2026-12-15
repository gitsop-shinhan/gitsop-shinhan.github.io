import type {
  ProjectCreateRequestFormValues,
  ProjectIdCheckResult,
} from './types';

export type ItbpiProjectSelectionResult = {
  projectMemberValues: string[];
};

export type ProjectCreateRequestScreenActions = {
  onCancel: () => Promise<void> | void;
  onGenerateProjectId: () => Promise<string> | string;
  onCheckProjectId: (projectId: string) => Promise<ProjectIdCheckResult>;
  onSelectItbpiProject: (projectCode: string) => Promise<ItbpiProjectSelectionResult>;
  onSearchProjectMembers: (keyword: string) => Promise<void> | void;
  onSubmit: (values: ProjectCreateRequestFormValues) => Promise<void> | void;
};

export const createProjectCreateRequestScreenActions = (
  overrides: Partial<ProjectCreateRequestScreenActions> = {},
): ProjectCreateRequestScreenActions => ({
  onCancel: async () => {},
  onGenerateProjectId: async () => '',
  onCheckProjectId: async (projectId: string) => ({
    available: true,
    normalizedProjectId: projectId,
  }),
  onSelectItbpiProject: async () => ({
    projectMemberValues: [],
  }),
  onSearchProjectMembers: async () => {},
  onSubmit: async () => {},
  ...overrides,
});
