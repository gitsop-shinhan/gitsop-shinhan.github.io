type ManualJobPlayStatus = 'success' | 'failed' | 'running' | 'canceled' | 'pending' | 'manual' | 'skipped';

type CanPlayManualPipelineJobParams = {
  selectedJobStatus?: ManualJobPlayStatus;
};

export const canPlayManualPipelineJob = ({
  selectedJobStatus,
}: CanPlayManualPipelineJobParams) => selectedJobStatus === 'manual';
