import type { PipelineJobLogActions } from '@/components/pipelines/pipeline-job-log-screen/actions';
import type { PipelineJobLogData } from '@/components/pipelines/pipeline-job-log-screen/types';
import { mockPipelineJobLog } from '@/components/pipelines/pipeline-job-log-screen/fixture';
import { createScenarioActions, withNetworkSim } from './_scenarios.template';

const baseActions: PipelineJobLogActions = {
  onBackToPipelineDetail: async () => {},
  onOpenPipeline: async () => {},
  onOpenCommit: async () => {},
  onOpenBranch: async () => {},
  onSelectStageJob: async () => {},
};

const emptyData: PipelineJobLogData = {
  ...mockPipelineJobLog,
  status: 'pending',
  isLive: false,
  durationSec: undefined,
  rawLog: '',
};

export const pipelineJobLogScenarios = {
  happyPath: {
    data: mockPipelineJobLog,
    actions: baseActions,
  },
  emptyResult: {
    data: emptyData,
    actions: baseActions,
  },
  error: {
    data: mockPipelineJobLog,
    actions: createScenarioActions(baseActions, {
      onSelectStageJob: withNetworkSim(async () => {}, {
        shouldError: true,
        errorMessage: 'Failed to open job log',
      }),
    }),
  },
  slowNetwork: {
    data: mockPipelineJobLog,
    actions: createScenarioActions(baseActions, {
      onSelectStageJob: withNetworkSim(async () => {}, { delayMs: 1200 }),
    }),
  },
};
