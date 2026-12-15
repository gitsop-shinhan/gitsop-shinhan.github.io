export type PipelineListStatus = 'success' | 'failed' | 'running' | 'canceled' | 'pending' | 'manual';

export type PipelineListStageJob = {
  id: string;
  name: string;
  status: PipelineListStatus;
};

export type PipelineListStage = {
  name: string;
  status: PipelineListStatus;
  jobs?: PipelineListStageJob[];
};

export type PipelineListItem = {
  id: string;
  iid: string;
  name: string;
  status: PipelineListStatus;
  requiresVariableInput?: boolean;
  refName: string;
  commitSha: string;
  commitTitle?: string;
  commitSummary?: string;
  triggeredBy: string;
  triggeredByAvatarUrl?: string;
  jobsCount: number;
  durationSec?: number;
  startedAt?: string;
  stages?: PipelineListStage[];
  pipelineDetail?: Record<string, unknown>;
};

export type PipelineListData = {
  projectName: string;
  supportsPipelineActions?: boolean;
  items: PipelineListItem[];
};
