import type { PipelineJobLogData } from './types';

export type PipelineJobLogLoadPayload = {
  organizationCode: string;
  mainCode: string;
  subCode: string;
  repoCode: string;
  projectId: number;
  pipelineIid: string;
  jobId: string;
  page?: number;
  ref?: string;
  sha?: string;
  gitType?: string;
};

export type PipelineJobLogLoadCallbacks = {
  onUpdate?: (data: PipelineJobLogData) => void;
  onComplete?: (data: PipelineJobLogData) => void;
};

export type PipelineJobLogActions = {
  onLoadJobLog?: (
    payload: PipelineJobLogLoadPayload,
    callbacks?: PipelineJobLogLoadCallbacks
  ) => Promise<PipelineJobLogData | void>;
  onBackToPipelineDetail: () => Promise<void> | void;
  onOpenPipeline: (pipelineIid: string) => Promise<void> | void;
  onOpenCommit: (commitSha: string, branchName?: string) => Promise<void> | void;
  onOpenBranch: (branchName: string) => Promise<void> | void;
  onSelectStageJob: (jobId: string) => Promise<void>;
};

export const createPipelineJobLogActions = (
  overrides: Partial<PipelineJobLogActions> = {}
): PipelineJobLogActions => ({
  onLoadJobLog: overrides.onLoadJobLog,
  onBackToPipelineDetail: async () => {},
  onOpenPipeline: async () => {},
  onOpenCommit: async () => {},
  onOpenBranch: async () => {},
  onSelectStageJob: async () => {},
  ...overrides,
});
