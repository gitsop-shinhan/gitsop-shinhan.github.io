type StatusLike = {
  status?: string | null;
};

type StageLike = StatusLike & {
  jobs?: Array<StatusLike | null> | null;
};

type PipelineListLike = {
  items?: Array<{
    status?: string | null;
    stages?: Array<StageLike | null> | null;
  } | null> | null;
};

type PipelineDetailLike = {
  status?: string | null;
  jobs?: Array<StatusLike | null> | null;
};

type PipelineJobLogLike = {
  status?: string | null;
  stages?: Array<{
    jobs?: Array<StatusLike | null> | null;
  } | null> | null;
};

export const PIPELINE_RUNNING_REFRESH_INTERVAL_MS = 5_000;

const isRunningStatus = (status?: string | null) => status === 'running';

const hasRunningJobs = (jobs?: Array<StatusLike | null> | null) => (
  jobs?.some((job) => isRunningStatus(job?.status)) ?? false
);

const hasRunningStages = (stages?: Array<StageLike | null> | null) => (
  stages?.some((stage) => isRunningStatus(stage?.status) || hasRunningJobs(stage?.jobs)) ?? false
);

export const shouldRefreshPipelineListWhileRunning = (data?: PipelineListLike | null) => (
  data?.items?.some((item) => isRunningStatus(item?.status) || hasRunningStages(item?.stages)) ?? false
);

export const shouldRefreshPipelineDetailWhileRunning = (data?: PipelineDetailLike | null) => (
  isRunningStatus(data?.status) || hasRunningJobs(data?.jobs)
);

export const shouldRefreshPipelineJobLogWhileRunning = (data?: PipelineJobLogLike | null) => (
  isRunningStatus(data?.status)
  || data?.stages?.some((stage) => hasRunningJobs(stage?.jobs)) === true
);
