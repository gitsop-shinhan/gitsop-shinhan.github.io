import type {
  PipelineListActions,
  PipelineListDetailItem,
} from '@/components/pipelines/pipeline-list-screen/actions';
import type { PipelineListData, PipelineListItem } from '@/components/pipelines/pipeline-list-screen/types';
import { mockPipelineList } from '@/components/pipelines/pipeline-list-screen/fixture';
import { createScenarioActions, withNetworkSim } from './_scenarios.template';

const baseActions: PipelineListActions = {
  onSelectPipeline: () => {},
  onSelectJob: () => {},
  onOpenBranch: () => {},
  onOpenCommit: () => {},
  onShouldPromptRetryVariables: async () => false,
  onRetryPipeline: async () => {},
  onPlayManualJob: async () => {},
  onCancelPipeline: async () => {},
  onRunPipeline: async () => {},
};

const emptyData: PipelineListData = {
  ...mockPipelineList,
  items: [],
};

const toBasePipelineItem = (item: PipelineListItem): PipelineListItem => ({
  ...item,
  commitTitle: item.commitSha && item.commitSha !== '-' ? `Commit ${item.commitSha.slice(0, 8)}` : item.commitTitle,
  triggeredBy: '-',
  triggeredByAvatarUrl: undefined,
  jobsCount: 0,
  stages: [],
  pipelineDetail: undefined,
});

const pageDetailsByIid = new Map<string, PipelineListDetailItem>(
  mockPipelineList.items.map((item) => [
    item.iid,
    {
      iid: item.iid,
      commitTitle: item.commitTitle,
      triggeredBy: item.triggeredBy,
      triggeredByAvatarUrl: item.triggeredByAvatarUrl,
      jobsCount: item.jobsCount,
      startedAt: item.startedAt,
      durationSec: item.durationSec,
      stages: item.stages,
      pipelineDetail: item.pipelineDetail,
    },
  ]),
);

const lazyHydrationData: PipelineListData = {
  ...mockPipelineList,
  items: mockPipelineList.items.map(toBasePipelineItem),
};

type PipelineListScenario = {
  data: PipelineListData;
  actions: PipelineListActions;
  activeFilterTab?: 'all' | 'finished';
};

export const pipelineListScenarios = {
  happyPath: {
    data: mockPipelineList,
    actions: baseActions,
  },
  emptyResult: {
    data: emptyData,
    actions: baseActions,
  },
  error: {
    data: mockPipelineList,
    actions: createScenarioActions(baseActions, {
      onRetryPipeline: withNetworkSim(async () => {}, {
        shouldError: true,
        errorMessage: 'Failed to retry pipeline',
      }),
      onCancelPipeline: withNetworkSim(async () => {}, {
        shouldError: true,
        errorMessage: 'Failed to cancel pipeline',
      }),
      onRunPipeline: withNetworkSim(async () => {}, {
        shouldError: true,
        errorMessage: 'Failed to run pipeline',
      }),
    }),
  },
  slowNetwork: {
    data: mockPipelineList,
    actions: createScenarioActions(baseActions, {
      onRetryPipeline: withNetworkSim(async () => {}, { delayMs: 1200 }),
      onCancelPipeline: withNetworkSim(async () => {}, { delayMs: 1200 }),
      onRunPipeline: withNetworkSim(async () => {}, { delayMs: 1200 }),
    }),
  },
  controlledPagination: {
    data: mockPipelineList,
    actions: baseActions,
  },
  finishedTab: {
    data: mockPipelineList,
    actions: baseActions,
    activeFilterTab: 'finished',
  },
  pageDetailsHydration: {
    data: lazyHydrationData,
    actions: createScenarioActions(baseActions, {
      onLoadPageDetails: withNetworkSim(async ({ items }) => (
        items.flatMap((item) => {
          const detail = pageDetailsByIid.get(item.iid);
          return detail ? [detail] : [];
        })
      ), { delayMs: 800 }),
    }),
  },
} satisfies Record<string, PipelineListScenario>;
