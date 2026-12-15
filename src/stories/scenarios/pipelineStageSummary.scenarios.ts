import type { PipelineStageSummaryProps } from '@/components/pipelines/common/pipeline-stage-summary';

const happyDetail = {
  stages: [
    {
      id: 72702,
      status: 'failed',
      name: 'test-job',
      created_at: '2026-02-13T09:33:13.071Z',
      stage: 'test',
    },
    {
      id: 72701,
      status: 'success',
      name: 'build-job',
      created_at: '2026-02-13T09:32:12.071Z',
      stage: 'deploy',
    },
  ],
};

const fallbackStages: PipelineStageSummaryProps['stages'] = [
  {
    name: 'deploy',
    status: 'success',
    jobs: [{ id: '1', name: 'build-job', status: 'success' }],
  },
  {
    name: 'test',
    status: 'failed',
    jobs: [{ id: '2', name: 'test-job', status: 'failed' }],
  },
];

export const pipelineStageSummaryScenarios: Record<string, PipelineStageSummaryProps> = {
  happyPath: {
    pipelineDetail: happyDetail,
  },
  emptyResult: {
    pipelineDetail: { stages: [] },
  },
  error: {
    pipelineDetail: { stages: [{ id: null, stage: '', status: 'unknown' }] },
    stages: fallbackStages,
  },
};
