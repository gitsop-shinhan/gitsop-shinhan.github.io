export type ProjectDetailScreenActions = {
  onBack: () => Promise<void> | void;
  onCopyPmsId: () => Promise<void> | void;
  onEdit: () => Promise<void> | void;
  onSyncFromItbpi: () => Promise<void> | void;
  onChangeMemberRole: (role: string) => Promise<void> | void;
  onChangeMemberSearch: (keyword: string) => Promise<void> | void;
  onLoadMoreMembers: () => Promise<void> | void;
};

export const createProjectDetailScreenActions = (
  overrides: Partial<ProjectDetailScreenActions> = {},
): ProjectDetailScreenActions => ({
  onBack: async () => {},
  onCopyPmsId: async () => {},
  onEdit: async () => {},
  onSyncFromItbpi: async () => {},
  onChangeMemberRole: async () => {},
  onChangeMemberSearch: async () => {},
  onLoadMoreMembers: async () => {},
  ...overrides,
});
