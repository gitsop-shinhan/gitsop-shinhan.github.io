export type PipelineExecutionStatus = 'success' | 'failed' | 'running' | 'canceled' | 'pending' | 'manual';

export type PipelineJobStatus = PipelineExecutionStatus | 'skipped' | 'manual';

export type PipelineDatailJob = {
  id: string;
  name: string;
  stage: string;
  status: PipelineJobStatus;
  runnerName?: string;
  createdAt?: string;
  startedAt?: string;
  finishedAt?: string;
  durationSec?: number;
};

export type PipelineDatailData = {
  name: string;
  pipelineIid: string;
  projectName: string;
  supportsPipelineActions?: boolean;
  requiresVariableInput?: boolean;
  refName: string;
  commitSha: string;
  commitTitle?: string;
  triggeredBy: string;
  status: PipelineExecutionStatus;
  createdAt?: string;
  startedAt?: string;
  finishedAt?: string;
  durationSec?: number;
  totalDurationSec?: number;
  jobDurationSec?: number;
  runnerDescription?: string;
  environment?: string;
  jobs: PipelineDatailJob[];
};
