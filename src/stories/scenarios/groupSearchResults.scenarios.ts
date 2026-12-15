import type { GroupSearchResultsProps } from '@/app/og/[organizationCode]/groups/_components/GroupSearchResults';

const noop = () => {};

export const groupSearchResultsScenarios: {
  happyPath: GroupSearchResultsProps;
  paginated: GroupSearchResultsProps;
  emptyResult: GroupSearchResultsProps;
  error: GroupSearchResultsProps;
} = {
  happyPath: {
    query: 'soc',
    repositories: [
      {
        id: 101,
        name: 'soc-platform-api',
        parentGroupNm: 'Platform',
        groupNm: 'Backend',
        createdAt: '2026-03-10T09:00:00+09:00',
        lastActivityAt: '2026-03-11T11:00:00+09:00',
        starCount: 0,
      },
      {
        id: 102,
        name: 'soc-portal-web',
        parentGroupNm: 'Platform',
        groupNm: 'Frontend',
        createdAt: '2026-03-09T09:00:00+09:00',
        lastActivityAt: '2026-03-11T15:00:00+09:00',
        starCount: 0,
      },
    ],
    groups: [
      { type: 'rootGroup', id: 1, name: 'soc' },
      { type: 'subGroup', id: 11, name: 'soc-portal', rootGroupId: 1, rootGroupName: 'Platform' },
    ],
    repositoryStats: {
      101: { branchCount: 12, mrCount: 4 },
      102: { branchCount: 8, mrCount: 2 },
    },
    groupProjectCounts: {
      'root:soc': 14,
      'sub:Platform/soc-portal': 8,
    },
    favoriteProjectIds: new Set(['101', '11']),
    onRepositoryClick: noop,
    onGroupClick: noop,
    onToggleRepositoryFavorite: noop,
    onToggleGroupFavorite: noop,
    formatCreatedAtLabel: () => '2일 전 생성',
  },
  paginated: {
    query: 'soc',
    repositories: [
      {
        id: 103,
        name: 'soc-admin-web',
        parentGroupNm: 'Platform',
        groupNm: 'Frontend',
        createdAt: '2026-03-08T09:00:00+09:00',
        lastActivityAt: '2026-03-11T16:00:00+09:00',
        starCount: 0,
      },
      {
        id: 104,
        name: 'soc-batch-worker',
        parentGroupNm: 'Platform',
        groupNm: 'Backend',
        createdAt: '2026-03-07T09:00:00+09:00',
        lastActivityAt: '2026-03-11T17:00:00+09:00',
        starCount: 0,
      },
    ],
    groups: [
      { type: 'rootGroup', id: 2, name: 'soc-core' },
      { type: 'subGroup', id: 12, name: 'soc-admin', rootGroupId: 2, rootGroupName: 'Platform' },
    ],
    repositoryStats: {
      103: { branchCount: 6, mrCount: 3 },
      104: { branchCount: 9, mrCount: 5 },
    },
    groupProjectCounts: {
      'root:soc-core': 27,
      'sub:Platform/soc-admin': 11,
    },
    favoriteProjectIds: new Set(['12']),
    repositoryPagination: {
      current: 2,
      pageSize: 2,
      total: 6,
      onChange: noop,
    },
    groupPagination: {
      current: 2,
      pageSize: 2,
      total: 5,
      onChange: noop,
    },
    onRepositoryClick: noop,
    onGroupClick: noop,
    onToggleRepositoryFavorite: noop,
    onToggleGroupFavorite: noop,
    formatCreatedAtLabel: () => '3일 전 생성',
  },
  emptyResult: {
    query: 'soc',
    repositories: [],
    groups: [],
    repositoryStats: {},
    groupProjectCounts: {},
    favoriteProjectIds: new Set(),
    onRepositoryClick: noop,
    onGroupClick: noop,
    onToggleRepositoryFavorite: noop,
    onToggleGroupFavorite: noop,
    formatCreatedAtLabel: () => '-',
  },
  error: {
    query: 'soc',
    repositories: [],
    groups: [],
    repositoryStats: {},
    groupProjectCounts: {},
    favoriteProjectIds: new Set(),
    isError: true,
    errorMessage: '검색 인덱스를 불러오지 못했습니다.',
    onRepositoryClick: noop,
    onGroupClick: noop,
    onToggleRepositoryFavorite: noop,
    onToggleGroupFavorite: noop,
    formatCreatedAtLabel: () => '-',
  },
};
