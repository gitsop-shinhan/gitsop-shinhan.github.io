import type { GitGraphScreenProps } from '@/components/git-graph/git-graph-screen';
import { createGitGraphScreenActions } from '@/components/git-graph/git-graph-screen/actions';
import { createScenarioActions, withNetworkSim } from './_scenarios.template';

const sampleCommits = [
  {
    id: 'f3c4d5e6a7b8c9d0e1f20123456789abcdef0001',
    shortId: 'f3c4d5e6',
    title: 'Merge branch feature/search into main',
    authorName: '김개발',
    authorAvatarUrl: 'https://i.pravatar.cc/40?img=12',
    committedAt: '2026-02-12T09:20:00Z',
    lane: 0,
    row: 0,
    branchLabels: ['main'],
  },
  {
    id: 'e2b3c4d5e6f7a8b9c0d1123456789abcdef0002',
    shortId: 'e2b3c4d5',
    title: 'Improve repository list sorting',
    authorName: '김개발',
    authorAvatarUrl: 'https://i.pravatar.cc/40?img=12',
    committedAt: '2026-02-12T08:10:00Z',
    lane: 0,
    row: 1,
    branchLabels: [],
  },
  {
    id: 'd1a2b3c4d5e6f7a8b9c0123456789abcdef0003',
    shortId: 'd1a2b3c4',
    title: 'Add commit graph lane renderer',
    authorName: '박테스터',
    authorAvatarUrl: 'https://i.pravatar.cc/40?img=24',
    committedAt: '2026-02-12T06:35:00Z',
    lane: 0,
    row: 2,
    branchLabels: [],
  },
  {
    id: 'c9d8e7f6a5b4c3d2e1f0123456789abcdef0004',
    shortId: 'c9d8e7f6',
    title: 'Refactor commit filtering options',
    authorName: '박테스터',
    authorAvatarUrl: 'https://i.pravatar.cc/40?img=24',
    committedAt: '2026-02-12T05:00:00Z',
    lane: 0,
    row: 3,
    branchLabels: [],
  },
  {
    id: 'b8c7d6e5f4a3b2c1d0e9123456789abcdef0005',
    shortId: 'b8c7d6e5',
    title: 'Feature: search query highlight',
    authorName: '홍길동',
    authorAvatarUrl: 'https://i.pravatar.cc/40?img=8',
    committedAt: '2026-02-12T04:40:00Z',
    lane: 1,
    row: 4,
    branchLabels: ['feature/search'],
  },
  {
    id: 'a7b6c5d4e3f2a1b0c9d8123456789abcdef0006',
    shortId: 'a7b6c5d4',
    title: 'Stabilize branch switch behavior',
    authorName: '김개발',
    authorAvatarUrl: 'https://i.pravatar.cc/40?img=12',
    committedAt: '2026-02-12T03:10:00Z',
    lane: 0,
    row: 5,
    branchLabels: [],
  },
  {
    id: '96a5b4c3d2e1f0a9b8c7123456789abcdef0007',
    shortId: '96a5b4c3',
    title: 'Feature: tune search debounce',
    authorName: '홍길동',
    authorAvatarUrl: 'https://i.pravatar.cc/40?img=8',
    committedAt: '2026-02-12T02:30:00Z',
    lane: 1,
    row: 6,
    branchLabels: [],
  },
  {
    id: '8574635241302f1e0d9c123456789abcdef0008',
    shortId: '85746352',
    title: 'Initial repository baseline',
    authorName: '홍길동',
    authorAvatarUrl: 'https://i.pravatar.cc/40?img=8',
    committedAt: '2026-02-12T01:00:00Z',
    lane: 0,
    row: 7,
    branchLabels: ['develop'],
  },
];

const sampleEdges = [
  { id: 'e1', source: sampleCommits[0].id, target: sampleCommits[1].id, isMerge: false },
  { id: 'e2', source: sampleCommits[1].id, target: sampleCommits[2].id, isMerge: false },
  { id: 'e3', source: sampleCommits[2].id, target: sampleCommits[3].id, isMerge: false },
  { id: 'e4', source: sampleCommits[2].id, target: sampleCommits[4].id, isMerge: true },
  { id: 'e5', source: sampleCommits[3].id, target: sampleCommits[5].id, isMerge: false },
  { id: 'e6', source: sampleCommits[4].id, target: sampleCommits[6].id, isMerge: false },
  { id: 'e7', source: sampleCommits[5].id, target: sampleCommits[7].id, isMerge: false },
  { id: 'e8', source: sampleCommits[6].id, target: sampleCommits[7].id, isMerge: false },
];

const baseActions = createGitGraphScreenActions();

type Scenario = GitGraphScreenProps;

export const gitGraphScenarios: {
  happyPath: Scenario;
  emptyResult: Scenario;
  error: Scenario;
} = {
  happyPath: {
    data: {
      selectedBranch: 'main',
      branchOptions: ['main', 'develop', 'feature/search'],
      commits: sampleCommits,
      edges: sampleEdges,
      totalCount: 312,
      infinite: {
        hasNextPage: true,
        isInitialLoading: false,
        isFetchingNextPage: false,
        isLoadMoreError: false,
      },
      isLoading: false,
      isRefreshing: false,
    },
    actions: baseActions,
  },
  emptyResult: {
    data: {
      selectedBranch: 'main',
      branchOptions: ['main', 'develop', 'feature/search'],
      commits: [],
      edges: [],
      totalCount: 0,
      infinite: {
        hasNextPage: false,
        isInitialLoading: false,
        isFetchingNextPage: false,
        isLoadMoreError: false,
      },
      isLoading: false,
      isRefreshing: false,
    },
    actions: baseActions,
  },
  error: {
    data: {
      selectedBranch: 'main',
      branchOptions: ['main', 'develop', 'feature/search'],
      commits: [],
      edges: [],
      totalCount: 0,
      infinite: {
        hasNextPage: false,
        isInitialLoading: false,
        isFetchingNextPage: false,
        isLoadMoreError: false,
      },
      isLoading: false,
      isRefreshing: false,
      errorMessage: 'API 응답이 지연되거나 만료되었습니다.',
    },
    actions: createScenarioActions(baseActions, {
      onRefresh: withNetworkSim(async () => {}, {
        shouldError: true,
        errorMessage: 'Failed to refresh graph',
      }),
    }),
  },
};
