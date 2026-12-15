import type { MRCreateFormValues } from './types';
import type {
  MRCreateScreenData,
  MRCreateTaskMilestoneDetail,
  MRCreateTaskProjectOption,
} from './types';

export type MRCreateType = 'general' | 'releaseTransfer';

export type MRCreateLoadPayload = {
  organizationCode: string;
  mainCode: string;
  subCode: string;
  repoCode: string;
  projectId: number;
  mrCreateType: MRCreateType;
  gitType?: string;
  sourceBranch?: string;
  targetBranch?: string;
  title?: string;
  description?: string;
  currentUserId?: string;
};

export type MRCreateLoadCallbacks = {
  onUpdate?: (data: MRCreateScreenData) => void;
  onComplete?: (data: MRCreateScreenData) => void;
};

export type MRCreateScreenActions = {
  onLoadForm?: (
    payload: MRCreateLoadPayload,
    callbacks?: MRCreateLoadCallbacks
  ) => Promise<MRCreateScreenData | void>;
  onSearchTaskProjects?: (keyword: string) => Promise<MRCreateTaskProjectOption[]>;
  onSearchTasks?: (params: {
    keyword: string;
    projectId: number;
  }) => Promise<MRCreateScreenData['taskOptions']>;
  onResolveTaskMilestone?: (taskValue: string) => Promise<MRCreateTaskMilestoneDetail | null>;
  onChangeSourceBranch: (sourceBranch: string) => Promise<MRCreateScreenData | void>;
  onChangeTargetBranch: (targetBranch: string) => Promise<MRCreateScreenData | void>;
  onCancel: (payload: MRCreateFormValues) => Promise<void>;
  onCreate: (payload: MRCreateFormValues) => Promise<void>;
};

export const createMRCreateScreenActions = (
  overrides: Partial<MRCreateScreenActions> = {}
): MRCreateScreenActions => ({
  onLoadForm: overrides.onLoadForm,
  onSearchTaskProjects: overrides.onSearchTaskProjects,
  onSearchTasks: overrides.onSearchTasks,
  onResolveTaskMilestone: overrides.onResolveTaskMilestone,
  onChangeSourceBranch: async () => {},
  onChangeTargetBranch: async () => {},
  onCancel: async () => {},
  onCreate: async () => {},
  ...overrides,
});
