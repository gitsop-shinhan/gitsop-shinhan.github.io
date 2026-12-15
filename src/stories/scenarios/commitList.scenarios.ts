import type {
  CommitListActions,
  CommitListItem,
  CommitListProps,
} from '@/components/common/commit-list';
import { createScenarioActions, withNetworkSim } from './_scenarios.template';

const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();
const twoDaysAgo = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString();

const baseItems: CommitListItem[] = [
  {
    id: 'a81e2c7f52d8f6ac9a3b29d2f2754a77bcb83370',
    title: 'feat: improve markdown composer interaction for review replies',
    authorName: 'Yuna Park',
    committedAt: twoHoursAgo,
    tags: ['frontend', 'release-candidate'],
    pipelineStatus: 'running',
  },
  {
    id: 'f37bc91ad2c4b1cb908ba30f45e94d6a4ce7b900',
    title: 'fix: adjust merge status spacing and blocked hint typography',
    authorName: 'Minho Lee',
    committedAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    tags: ['ux'],
    pipelineStatus: 'passed',
  },
  {
    id: '0c1de55be1aa3c81094b667d39dfbd9263d84ab1',
    title: 'chore: align issue and milestone selector behavior in MR sidebar',
    authorName: 'Sora Choi',
    committedAt: twoDaysAgo,
    pipelineStatus: 'failed',
  },
  {
    id: '4b19da8f56bf34a60352cd8f97f12611f80e7195',
    title: 'refactor: split MR detail tab sections into reusable blocks',
    authorName: 'Jae Kim',
    committedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000 - 4 * 60 * 60 * 1000).toISOString(),
    tags: ['refactor', 'backend'],
    pipelineStatus: 'running',
  },
  {
    id: '83f1be0c1344c2cd520743cbbe6d69858f9d6de4',
    title: 'test: add scenario coverage for commit list states',
    authorName: 'Mina Jung',
    committedAt: '2025-12-21T09:10:00Z',
    pipelineStatus: 'canceled',
  },
  {
    id: '113ac0c21f4a5337f648f20f70993d9f22cd1acb',
    title: 'docs: synchronize review checklist and merge policy notes',
    authorName: 'Daniel Choi',
    committedAt: '2025-01-23T09:10:00Z',
    pipelineStatus: 'no_pipeline',
  },
];

const baseActions: CommitListActions = {
  onViewFiles: async () => {},
};

type CommitListScenario = Pick<CommitListProps, 'items' | 'actions' | 'emptyMessage'>;

export const commitListScenarios: {
  happyPath: CommitListScenario;
  emptyResult: CommitListScenario;
  error: CommitListScenario;
  slowNetwork: CommitListScenario;
} = {
  happyPath: {
    items: baseItems,
    actions: baseActions,
  },
  emptyResult: {
    items: [],
    actions: baseActions,
  },
  error: {
    items: baseItems,
    actions: createScenarioActions(baseActions, {
      onViewFiles: withNetworkSim(async () => {}, {
        shouldError: true,
        errorMessage: 'Failed to open changed files',
      }),
    }),
  },
  slowNetwork: {
    items: baseItems,
    actions: createScenarioActions(baseActions, {
      onViewFiles: withNetworkSim(async () => {}, { delayMs: 1200 }),
    }),
  },
};
