import type { ShiCardGitProps } from '@/components/common/shi-card/git';

type ShiCardGitScenario = {
  cards: ShiCardGitProps[];
};

const noop = () => {};
const favoriteAriaLabel = '즐겨찾기 토글';

export const shiCardGitScenarios: {
  happyPath: ShiCardGitScenario;
  emptyResult: ShiCardGitScenario;
  error: ShiCardGitScenario;
  slowNetwork: ShiCardGitScenario;
  dashboard: ShiCardGitScenario;
} = {
  happyPath: {
    cards: [
      { variant: 'root', title: 'root1', onClick: noop, onFavoriteClick: noop, favoriteAriaLabel },
      { variant: 'sub', title: 'root1-sub2', onClick: noop, onFavoriteClick: noop, favoriteAriaLabel },
      { variant: 'repository', title: 'root1-sub2-repository3', onClick: noop, onFavoriteClick: noop, favoriteAriaLabel },
      { variant: 'add', addLabel: '즐겨찾기 추가하기', onClick: noop },
    ],
  },
  emptyResult: {
    cards: [
      { variant: 'add', addLabel: '즐겨찾기 추가하기', onClick: noop },
    ],
  },
  error: {
    cards: [
      {
        variant: 'repository',
        title: 'repository-name-that-is-intentionally-very-long-to-verify-overflow-behavior-in-a-small-card',
        onClick: noop,
        isFavorited: false,
        favoriteAriaLabel,
      },
      { variant: 'root', title: '', onClick: noop, onFavoriteClick: noop, favoriteAriaLabel },
      { variant: 'add', addLabel: '즐겨찾기 추가하기', onClick: noop },
    ],
  },
  slowNetwork: {
    cards: [
      { variant: 'root', title: 'loading-root-group', onClick: noop, onFavoriteClick: noop, favoriteAriaLabel },
      { variant: 'sub', title: 'loading-sub-group', onClick: noop, onFavoriteClick: noop, favoriteAriaLabel },
      { variant: 'repository', title: 'loading-repository', onClick: noop, onFavoriteClick: noop, favoriteAriaLabel },
      { variant: 'add', addLabel: '즐겨찾기 추가하기', onClick: noop },
    ],
  },
  dashboard: {
    cards: [
      { size: 'dashboard', variant: 'root', title: 'root1', onClick: noop, onFavoriteClick: noop, favoriteAriaLabel },
      { size: 'dashboard', iconSize: 20, variant: 'sub', title: 'root1-sub2', onClick: noop, onFavoriteClick: noop, favoriteAriaLabel },
      { size: 'dashboard', variant: 'repository', title: 'root1-sub2-repository3', onClick: noop, onFavoriteClick: noop, favoriteAriaLabel },
      { size: 'dashboard', variant: 'add', addLabel: '즐겨찾기 추가하기', onClick: noop },
    ],
  },
};
