import type { GroupListItemProps } from '@/app/og/[organizationCode]/groups/_components/GroupListItem';

type GroupListItemScenario = GroupListItemProps;

const noop = () => {};

export const groupListItemScenarios: {
  happyPath: GroupListItemScenario;
  emptyResult: GroupListItemScenario;
  error: GroupListItemScenario;
  slowNetwork: GroupListItemScenario;
} = {
  happyPath: {
    name: 'Platform Team',
    variant: 'root',
    projectCount: 8,
    memberCount: 4,
    isFavorited: true,
    onClick: noop,
    onToggleFavorite: noop,
  },
  emptyResult: {
    name: 'Infra Squad',
    variant: 'sub',
    projectCount: 0,
    memberCount: 0,
    isFavorited: false,
    onClick: noop,
    onToggleFavorite: noop,
  },
  error: {
    name: 'Unknown Group',
    variant: 'root',
    projectCount: null,
    isFavorited: false,
    onClick: noop,
    onToggleFavorite: noop,
  },
  slowNetwork: {
    name: 'Mobile Team',
    variant: 'sub',
    projectCount: null,
    memberCount: null,
    isFavorited: true,
    onClick: noop,
    onToggleFavorite: noop,
  },
};
