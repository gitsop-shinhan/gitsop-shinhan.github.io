export type PipelineJobLogStatus =
  | 'success'
  | 'failed'
  | 'running'
  | 'canceled'
  | 'pending'
  | 'skipped'
  | 'manual';

export type PipelineJobLogSource = 'mr' | 'manual';

export type PipelineJobLogStageJob = {
  id: string;
  name: string;
  status: PipelineJobLogStatus;
};

export type PipelineJobLogStage = {
  name: string;
  jobs: PipelineJobLogStageJob[];
};

export type PipelineJobLogData = {
  pipelineIid: string;
  pipelineName: string;
  jobId: string;
  jobName: string;
  status: PipelineJobLogStatus;
  stageName: string;
  branchName: string;
  commitSha: string;
  commitTitle?: string;
  source: PipelineJobLogSource;
  startedAt?: string;
  finishedAt?: string;
  durationSec?: number;
  runnerName?: string;
  stages: PipelineJobLogStage[];
  rawLog: string;
  isLive?: boolean;
};
