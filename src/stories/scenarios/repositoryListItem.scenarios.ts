import type { RepositoryListItemProps } from '@/app/og/[organizationCode]/groups/_components/RepositoryListItem';

type RepositoryListItemScenario = RepositoryListItemProps;

const noop = () => {};

export const repositoryListItemScenarios: {
  happyPath: RepositoryListItemScenario;
  emptyResult: RepositoryListItemScenario;
  error: RepositoryListItemScenario;
  slowNetwork: RepositoryListItemScenario;
} = {
  happyPath: {
    name: 'gitsop-web',
    parentGroupNm: 'platform',
    groupNm: 'frontend',
    createdAtLabel: '2 hours ago',
    branchCount: 18,
    mrCount: 12,
    isFavorited: true,
    onClick: noop,
    onToggleFavorite: noop,
  },
  emptyResult: {
    name: 'new-repository',
    parentGroupNm: 'platform',
    groupNm: 'sandbox',
    createdAtLabel: '-',
    branchCount: 0,
    mrCount: 0,
    isFavorited: false,
    onClick: noop,
    onToggleFavorite: noop,
  },
  error: {
    name: 'broken-repo',
    parentGroupNm: 'platform',
    groupNm: 'legacy',
    createdAtLabel: '-',
    branchCount: '-',
    mrCount: '-',
    isFavorited: false,
    onClick: noop,
    onToggleFavorite: noop,
  },
  slowNetwork: {
    name: 'loading-repo',
    parentGroupNm: 'platform',
    groupNm: 'backend',
    createdAtLabel: 'just now',
    branchCount: '-',
    mrCount: '-',
    isFavorited: true,
    onClick: noop,
    onToggleFavorite: noop,
  },
};
