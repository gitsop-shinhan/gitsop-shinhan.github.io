import type { PipelineDatailData } from './types';

export type PipelineDatailVariableMap = Record<string, string>;

export type PipelineDatailRetryPayload = {
  pipelineIid: string;
  variables?: PipelineDatailVariableMap;
};

export type PipelineDatailManualPlayPayload = {
  pipelineIid: string;
  jobId: string;
  variables?: PipelineDatailVariableMap;
};

export type PipelineDatailLoadPayload = {
  organizationCode: string;
  mainCode: string;
  subCode: string;
  repoCode: string;
  projectId: number;
  pipelineIid: string;
  page?: number;
  ref?: string;
  sha?: string;
  gitType?: string;
  returnTo?: string;
};

export type PipelineDatailLoadCallbacks = {
  onUpdate?: (data: PipelineDatailData) => void;
  onComplete?: (data: PipelineDatailData) => void;
};

export type PipelineDatailActions = {
  onLoadDetail?: (
    payload: PipelineDatailLoadPayload,
    callbacks?: PipelineDatailLoadCallbacks
  ) => Promise<PipelineDatailData | void>;
  onBackToList: () => void;
  onOpenBranch: (branchName: string) => void;
  onOpenCommit: (commitSha: string, branchName?: string) => void;
  onOpenInGitlab: (pipelineIid: string) => void;
  onShouldPromptRetryVariables?: (pipelineIid: string) => Promise<boolean>;
  onRetryPipeline: (payload: PipelineDatailRetryPayload) => Promise<void>;
  onPlayManualJob: (payload: PipelineDatailManualPlayPayload) => Promise<void>;
  onCancelPipeline: (pipelineIid: string) => Promise<void>;
  onRetryJob: (jobId: string) => Promise<void>;
  onSelectJob: (jobId: string) => void;
};

export const createPipelineDatailActions = (
  overrides: Partial<PipelineDatailActions> = {}
): PipelineDatailActions => ({
  onLoadDetail: overrides.onLoadDetail,
  onBackToList: () => {},
  onOpenBranch: () => {},
  onOpenCommit: () => {},
  onOpenInGitlab: () => {},
  onShouldPromptRetryVariables: async () => false,
  onRetryPipeline: async () => {},
  onPlayManualJob: async () => {},
  onCancelPipeline: async () => {},
  onRetryJob: async () => {},
  onSelectJob: () => {},
  ...overrides,
});
