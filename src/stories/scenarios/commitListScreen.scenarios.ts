import type { CommitListItem } from '@/components/common/commit-list';
import type { CommitListScreenProps } from '@/components/commits/commit-list-screen';
import { createCommitListScreenActions } from '@/components/commits/commit-list-screen/actions';
import { createScenarioActions, withNetworkSim } from './_scenarios.template';

const sampleItems: CommitListItem[] = [
  {
    id: '7e14d7541d2f0a8f3c81a9c3f6ef8440123ab999',
    title: 'Update: style.css Update: style.cssUpdate: style.css',
    authorName: '김신한',
    committedAt: '2026-02-12T02:00:00Z',
    tags: ['1.1', 'release'],
    pipelineStatus: 'failed',
  },
  {
    id: 'a12bcdef1d2f0a8f3c81a9c3f6ef8440123ab991',
    title: 'Fix: navbar spacing and breadcrumb styles',
    authorName: '김신한',
    committedAt: '2026-02-12T01:00:00Z',
    tags: ['frontend'],
    pipelineStatus: 'running',
  },
  {
    id: 'c91bcdef1d2f0a8f3c81a9c3f6ef8440123ab992',
    title: 'Refactor: split commit list sections by date',
    authorName: '홍길동',
    committedAt: '2026-02-11T08:00:00Z',
    tags: ['qa-2026.03'],
    pipelineStatus: 'pending',
  },
];

const baseActions = createCommitListScreenActions();

type Scenario = CommitListScreenProps;

export const commitListScreenScenarios: {
  happyPath: Scenario;
  emptyResult: Scenario;
  error: Scenario;
} = {
  happyPath: {
    data: {
      items: sampleItems,
      selectedBranch: 'main',
      branchOptions: ['main', 'feature/ui-commit'],
      breadcrumbItems: ['Breadcrumb Link', 'Breadcrumb Link', 'Breadcrumb Link', 'Breadcrumb Link'],
      infinite: {
        hasNextPage: true,
        isInitialLoading: false,
        isFetchingNextPage: false,
        isLoadMoreError: false,
      },
    },
    actions: baseActions,
  },
  emptyResult: {
    data: {
      items: [],
      selectedBranch: 'main',
      branchOptions: ['main', 'feature/ui-commit'],
      breadcrumbItems: ['Breadcrumb Link', 'Breadcrumb Link', 'Breadcrumb Link', 'Breadcrumb Link'],
      infinite: {
        hasNextPage: false,
        isInitialLoading: false,
        isFetchingNextPage: false,
        isLoadMoreError: false,
      },
    },
    actions: baseActions,
  },
  error: {
    data: {
      items: [
        {
          ...sampleItems[0],
          pipelineStatus: undefined,
        },
        sampleItems[1],
        sampleItems[2],
      ],
      selectedBranch: 'main',
      branchOptions: ['main', 'feature/ui-commit'],
      breadcrumbItems: ['Breadcrumb Link', 'Breadcrumb Link', 'Breadcrumb Link', 'Breadcrumb Link'],
      infinite: {
        hasNextPage: true,
        isInitialLoading: false,
        isFetchingNextPage: false,
        isLoadMoreError: true,
      },
    },
    actions: createScenarioActions(baseActions, {
      onLoadMore: withNetworkSim(async () => {}, {
        shouldError: true,
        errorMessage: 'Failed to load more commits',
      }),
      onSelectCommit: withNetworkSim(async () => {}, {
        shouldError: true,
        errorMessage: 'Failed to navigate commit detail',
      }),
      onOpenCommitFiles: withNetworkSim(async () => {}, {
        shouldError: true,
        errorMessage: 'Failed to open repository files',
      }),
    }),
  },
};
