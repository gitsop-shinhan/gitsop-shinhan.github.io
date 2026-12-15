import type { GroupSearchActions } from '@/app/og/[organizationCode]/groups/_actions/group-search.actions';
import type { GroupSearchDropdownProps } from '@/app/og/[organizationCode]/groups/_components/GroupSearchDropdown';
import {
  searchRepositorySnapshot,
  type RepositorySearchSnapshot,
} from '@/lib/repository-search';
import { createScenarioActions, withNetworkSim } from './_scenarios.template';

const baseSnapshot: RepositorySearchSnapshot = {
  rootGroups: [
    { id: 1, name: 'Platform' },
    { id: 2, name: 'aic' },
    { id: 3, name: 'Shared' },
  ],
  subGroups: [
    { id: 11, name: 'FrontEnd', rootGroupId: 1, rootGroupName: 'Platform' },
    { id: 12, name: 'backend', rootGroupId: 1, rootGroupName: 'Platform' },
    { id: 13, name: 'MLOps', rootGroupId: 2, rootGroupName: 'aic' },
  ],
  repositories: [
    {
      id: 101,
      name: 'GitSOP-Web',
      rootGroupName: 'Platform',
      subGroupName: 'FrontEnd',
      description: 'Git 저장소 목록 1차 UI 구현용 저장소',
      createdAt: '2026-03-10T09:00:00+09:00',
      lastActivityAt: '2026-03-11T09:00:00+09:00',
    },
    {
      id: 102,
      name: 'GITSOP-API',
      rootGroupName: 'Platform',
      subGroupName: 'backend',
      description: 'Git 저장소 API 연동용 저장소',
      createdAt: '2026-03-09T09:00:00+09:00',
      lastActivityAt: '2026-03-11T10:00:00+09:00',
    },
    {
      id: 103,
      name: 'AIC-Model-Registry',
      rootGroupName: 'aic',
      subGroupName: 'MLOps',
      description: '모델 레지스트리 운영 저장소',
      createdAt: '2026-03-08T09:00:00+09:00',
      lastActivityAt: '2026-03-11T11:00:00+09:00',
    },
  ],
};

const rootOnlySnapshot: RepositorySearchSnapshot = {
  rootGroups: baseSnapshot.rootGroups,
  subGroups: [],
  repositories: [],
};

const getRootGroupSnapshot = (rootGroupId: number): RepositorySearchSnapshot => {
  const rootGroup = baseSnapshot.rootGroups.find((group) => group.id === rootGroupId);

  return {
    rootGroups: baseSnapshot.rootGroups,
    subGroups: baseSnapshot.subGroups.filter((group) => group.rootGroupId === rootGroupId),
    repositories: baseSnapshot.repositories.filter((repository) =>
      rootGroup ? repository.rootGroupName === rootGroup.name && !repository.subGroupName : false,
    ),
  };
};

const getSubGroupSnapshot = (rootGroupId: number, subGroupId: number): RepositorySearchSnapshot => {
  const rootGroupSnapshot = getRootGroupSnapshot(rootGroupId);
  const subGroup = baseSnapshot.subGroups.find((group) => group.id === subGroupId);

  return {
    rootGroups: rootGroupSnapshot.rootGroups,
    subGroups: rootGroupSnapshot.subGroups,
    repositories: [
      ...rootGroupSnapshot.repositories,
      ...baseSnapshot.repositories.filter((repository) =>
        subGroup
          ? repository.rootGroupName === subGroup.rootGroupName
            && repository.subGroupName === subGroup.name
          : false,
      ),
    ],
  };
};

const baseActions: GroupSearchActions = {
  preloadRootSnapshot: async () => ({
    snapshot: rootOnlySnapshot,
    phase: 'root',
  }),
  preloadDrillDownSnapshot: async (target) => ({
    snapshot: target.level === 'rootGroup'
      ? getRootGroupSnapshot(target.rootGroupId)
      : getSubGroupSnapshot(target.rootGroupId, target.subGroupId),
    phase: 'partial',
  }),
  preloadFullSnapshot: async () => ({
    snapshot: baseSnapshot,
    phase: 'full',
  }),
  search: async (query) => searchRepositorySnapshot(baseSnapshot, query),
  onSelectItem: () => {},
  onViewAll: () => {},
};

export const groupSearchDropdownScenarios: {
  happyPath: GroupSearchDropdownProps;
  browseOnFocus: GroupSearchDropdownProps;
  selectedDisplay: GroupSearchDropdownProps;
  selectorMode: GroupSearchDropdownProps;
  selectorModeSlowNetwork: GroupSearchDropdownProps;
  emptyResult: GroupSearchDropdownProps;
  error: GroupSearchDropdownProps;
  slowNetwork: GroupSearchDropdownProps;
  imeFix: GroupSearchDropdownProps;
} = {
  happyPath: {
    actions: baseActions,
  },
  browseOnFocus: {
    actions: baseActions,
    minimumSearchLength: 3,
    emptyFocusMode: 'rootBrowse',
  },
  selectedDisplay: {
    actions: baseActions,
    submittedQuery: 'GitSOP-Web',
  },
  selectorMode: {
    actions: baseActions,
    minimumSearchLength: 3,
    emptyFocusMode: 'hint',
    searchGroupSelectionMode: 'drillDown',
  },
  selectorModeSlowNetwork: {
    actions: createScenarioActions(baseActions, {
      preloadRootSnapshot: withNetworkSim(async () => ({
        snapshot: rootOnlySnapshot,
        phase: 'root' as const,
      }), {
        delayMs: 400,
      }),
      preloadDrillDownSnapshot: withNetworkSim(async (target) => ({
        snapshot: target.level === 'rootGroup'
          ? getRootGroupSnapshot(target.rootGroupId)
          : getSubGroupSnapshot(target.rootGroupId, target.subGroupId),
        phase: 'partial' as const,
      }), {
        delayMs: 1500,
      }),
    }),
    minimumSearchLength: 3,
    emptyFocusMode: 'hint',
    searchGroupSelectionMode: 'drillDown',
  },
  emptyResult: {
    actions: createScenarioActions(baseActions, {
      preloadRootSnapshot: async () => ({
        snapshot: {
          rootGroups: [],
          subGroups: [],
          repositories: [],
        },
        phase: 'root',
      }),
      preloadDrillDownSnapshot: async () => ({
        snapshot: {
          rootGroups: [],
          subGroups: [],
          repositories: [],
        },
        phase: 'partial',
      }),
      preloadFullSnapshot: async () => ({
        snapshot: {
          rootGroups: [],
          subGroups: [],
          repositories: [],
        },
        phase: 'full',
      }),
      search: async () => ({
        groups: [],
        repositories: [],
      }),
    }),
  },
  error: {
    actions: createScenarioActions(baseActions, {
      preloadRootSnapshot: withNetworkSim(async () => ({
        snapshot: rootOnlySnapshot,
        phase: 'root' as const,
      }), {
        shouldError: true,
        errorMessage: 'Failed to load search index.',
      }),
      search: withNetworkSim(async () => searchRepositorySnapshot(baseSnapshot, 'git'), {
        shouldError: true,
        errorMessage: 'Failed to load search results.',
      }),
    }),
  },
  slowNetwork: {
    actions: createScenarioActions(baseActions, {
      preloadRootSnapshot: withNetworkSim(async () => ({
        snapshot: rootOnlySnapshot,
        phase: 'root' as const,
      }), {
        delayMs: 500,
      }),
      preloadDrillDownSnapshot: withNetworkSim(async (target) => ({
        snapshot: target.level === 'rootGroup'
          ? getRootGroupSnapshot(target.rootGroupId)
          : getSubGroupSnapshot(target.rootGroupId, target.subGroupId),
        phase: 'partial' as const,
      }), {
        delayMs: 1500,
      }),
      search: withNetworkSim(async () => searchRepositorySnapshot(baseSnapshot, 'git'), {
        delayMs: 600,
      }),
    }),
  },
  imeFix: {
    actions: baseActions,
    searchExperimentMode: 'ime-fix',
  },
};
