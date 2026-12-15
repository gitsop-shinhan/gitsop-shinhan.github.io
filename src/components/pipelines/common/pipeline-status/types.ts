export type PipelineDisplayStatus =
  | 'success'
  | 'failed'
  | 'running'
  | 'canceled'
  | 'pending'
  | 'manual'
  | 'skipped'
  | 'passed'
  | 'no_pipeline';

export type PipelineNormalizedStatus =
  | 'success'
  | 'failed'
  | 'running'
  | 'canceled'
  | 'pending'
  | 'manual'
  | 'skipped'
  | 'no_pipeline';

export const normalizePipelineStatus = (
  status: PipelineDisplayStatus,
): PipelineNormalizedStatus => {
  if (status === 'passed') {
    return 'success';
  }
  return status;
};

export const pipelineStatusDefaultLabelMap: Record<PipelineDisplayStatus, string> = {
  success: 'Passed',
  passed: 'Passed',
  failed: 'Failed',
  running: 'Running',
  canceled: 'Canceled',
  pending: 'Pending',
  manual: 'Manual',
  skipped: 'Skipped',
  no_pipeline: 'No pipeline',
};

export const pipelineStatusI18nKeyMap: Record<PipelineDisplayStatus, string> = {
  success: 'passed',
  passed: 'passed',
  failed: 'failed',
  running: 'running',
  canceled: 'canceled',
  pending: 'pending',
  manual: 'manual',
  skipped: 'skipped',
  no_pipeline: 'noPipeline',
};
