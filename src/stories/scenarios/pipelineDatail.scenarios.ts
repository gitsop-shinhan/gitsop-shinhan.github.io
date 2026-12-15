import type { PipelineDatailActions } from '@/components/pipelines/pipeline-datail-screen/actions';
import type { PipelineDatailData } from '@/components/pipelines/pipeline-datail-screen/types';
import { mockPipelineDatail } from '@/components/pipelines/pipeline-datail-screen/fixture';
import { createScenarioActions, withNetworkSim } from './_scenarios.template';

const baseActions: PipelineDatailActions = {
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
};

const emptyData: PipelineDatailData = {
  ...mockPipelineDatail,
  status: 'pending',
  durationSec: undefined,
  finishedAt: undefined,
  jobs: [],
};

const failedData: PipelineDatailData = {
  ...mockPipelineDatail,
  status: 'failed',
};

const passedData: PipelineDatailData = {
  ...mockPipelineDatail,
  status: 'success',
};

export const pipelineDatailScenarios = {
  happyPath: {
    data: mockPipelineDatail,
    actions: baseActions,
  },
  emptyResult: {
    data: emptyData,
    actions: baseActions,
  },
  error: {
    data: mockPipelineDatail,
    actions: createScenarioActions(baseActions, {
      onRetryPipeline: withNetworkSim(async () => {}, {
        shouldError: true,
        errorMessage: 'Failed to retry pipeline',
      }),
      onCancelPipeline: withNetworkSim(async () => {}, {
        shouldError: true,
        errorMessage: 'Failed to cancel pipeline',
      }),
      onRetryJob: withNetworkSim(async () => {}, {
        shouldError: true,
        errorMessage: 'Failed to retry job',
      }),
    }),
  },
  slowNetwork: {
    data: mockPipelineDatail,
    actions: createScenarioActions(baseActions, {
      onRetryPipeline: withNetworkSim(async () => {}, { delayMs: 1200 }),
      onCancelPipeline: withNetworkSim(async () => {}, { delayMs: 1200 }),
      onRetryJob: withNetworkSim(async () => {}, { delayMs: 1200 }),
    }),
  },
  failedState: {
    data: failedData,
    actions: baseActions,
  },
  passedState: {
    data: passedData,
    actions: baseActions,
  },
};
