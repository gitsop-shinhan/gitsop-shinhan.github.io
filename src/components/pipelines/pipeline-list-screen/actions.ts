import type { PipelineListData, PipelineListItem } from './types';

export type PipelineVariableMap = Record<string, string>;

export type PipelineListLoadPayload = {
  organizationCode: string;
  mainCode: string;
  subCode: string;
  repoCode: string;
  projectId: number;
  ref?: string;
  sha?: string;
  gitType?: string;
};

export type PipelineListLoadCallbacks = {
  onUpdate?: (data: PipelineListData) => void;
  onComplete?: (data: PipelineListData) => void;
};

export type PipelineListDetailItem = Pick<
  PipelineListItem,
  | 'iid'
  | 'commitTitle'
  | 'triggeredBy'
  | 'triggeredByAvatarUrl'
  | 'jobsCount'
  | 'requiresVariableInput'
  | 'startedAt'
  | 'durationSec'
  | 'stages'
  | 'pipelineDetail'
>;

export type PipelineListPageDetailsPayload = {
  items: PipelineListItem[];
};

export type PipelineRunPayload = {
  branch: string;
  variables?: PipelineVariableMap;
};

export type PipelineRetryPayload = {
  pipelineIid: string;
  variables?: PipelineVariableMap;
};

export type PipelineManualPlayPayload = {
  pipelineIid: string;
  jobId: string;
  variables?: PipelineVariableMap;
};

export type PipelineListActions = {
  onLoadList?: (
    payload: PipelineListLoadPayload,
    callbacks?: PipelineListLoadCallbacks
  ) => Promise<PipelineListData | void>;
  onLoadPageDetails?: (
    payload: PipelineListPageDetailsPayload
  ) => Promise<PipelineListDetailItem[]>;
  onSelectPipeline: (pipelineIid: string) => void;
  onSelectJob: (pipelineIid: string, jobId: string) => void;
  onOpenBranch: (branchName: string) => void;
  onOpenCommit: (commitSha: string, branchName?: string) => void;
  onShouldPromptRetryVariables?: (pipelineIid: string) => Promise<boolean>;
  onRetryPipeline: (payload: PipelineRetryPayload) => Promise<void>;
  onPlayManualJob: (payload: PipelineManualPlayPayload) => Promise<void>;
  onCancelPipeline: (pipelineIid: string) => Promise<void>;
  onRunPipeline: (payload: PipelineRunPayload) => Promise<void>;
};

export const createPipelineListActions = (
  overrides: Partial<PipelineListActions> = {}
): PipelineListActions => ({
  onLoadList: overrides.onLoadList,
  onLoadPageDetails: overrides.onLoadPageDetails,
  onSelectPipeline: () => {},
  onSelectJob: () => {},
  onOpenBranch: () => {},
  onOpenCommit: () => {},
  onShouldPromptRetryVariables: async () => false,
  onRetryPipeline: async () => {},
  onPlayManualJob: async () => {},
  onCancelPipeline: async () => {},
  onRunPipeline: async () => {},
  ...overrides,
});
