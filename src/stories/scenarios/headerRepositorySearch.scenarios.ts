import type {
  AppHeaderSearchActions,
  HeaderSearchRecentItems,
  HeaderSearchResults,
} from '@/components/layout/app-header/search-actions';
import type { HeaderRepositorySearchLabels } from '@/components/layout/app-header/header-repository-search';
import { createScenarioActions, withNetworkSim } from './_scenarios.template';

const baseRecentItems: HeaderSearchRecentItems = {
  repositories: [
    {
      id: 101,
      name: 'root1-sub1-repo1',
      rootGroupName: 'root1',
      subGroupName: 'sub1',
      description: '최근 접속한 저장소 설명',
      createdAt: '2026-03-11T09:00:00+09:00',
      lastActivityAt: '2026-03-11T09:00:00+09:00',
    },
    {
      id: 102,
      name: 'root1-sub1-repo2',
      rootGroupName: 'root1',
      subGroupName: 'sub1',
      description: '최근 접속한 저장소 설명',
      createdAt: '2026-03-11T10:00:00+09:00',
      lastActivityAt: '2026-03-11T10:00:00+09:00',
    },
    {
      id: 103,
      name: 'root1-sub1-repo3',
      rootGroupName: 'root1',
      subGroupName: 'sub1',
      description: '최근 접속한 저장소 설명',
      createdAt: '2026-03-11T11:00:00+09:00',
      lastActivityAt: '2026-03-11T11:00:00+09:00',
    },
  ],
  projects: [
    {
      id: 201,
      name: 'GITSOP UI/UX 프로젝트',
      updatedAt: '2026-03-11T12:00:00+09:00',
    },
    {
      id: 202,
      name: 'GITSOP UI/UX 고도화 프로젝트',
      updatedAt: '2026-03-11T13:00:00+09:00',
    },
    {
      id: 203,
      name: 'SOLGIT UI/UX 고도화 프로젝트',
      updatedAt: '2026-03-11T14:00:00+09:00',
    },
  ],
};

const baseSearchResults: HeaderSearchResults = {
  repositories: [
    {
      id: 111,
      name: 'root1-sub1-sol1',
      rootGroupName: 'root1',
      subGroupName: 'sub1',
      description: '검색 결과 저장소 설명',
      createdAt: '2026-03-10T09:00:00+09:00',
      lastActivityAt: '2026-03-11T09:00:00+09:00',
    },
    {
      id: 112,
      name: 'root2-sub2-sol2',
      rootGroupName: 'root2',
      subGroupName: 'sub2',
      description: '검색 결과 저장소 설명',
      createdAt: '2026-03-10T10:00:00+09:00',
      lastActivityAt: '2026-03-11T10:00:00+09:00',
    },
    {
      id: 113,
      name: 'root-sub-sol3',
      rootGroupName: 'root',
      subGroupName: 'sub',
      description: '검색 결과 저장소 설명',
      createdAt: '2026-03-10T11:00:00+09:00',
      lastActivityAt: '2026-03-11T11:00:00+09:00',
    },
  ],
  projects: [
    {
      id: 301,
      name: 'sol 프로젝트',
      updatedAt: '2026-03-10T12:00:00+09:00',
    },
  ],
};

const baseLabels: HeaderRepositorySearchLabels = {
  recentRepositories: '최근 접속한 Git 저장소',
  recentProjects: '최근 접속한 프로젝트 보드',
  repositories: 'Git 저장소',
  projects: '프로젝트',
  repositoryResultsTitle: (query) => `‘${query}’이 포함된 Git 저장소`,
  projectResultsTitle: (query) => `‘${query}’이 포함된 프로젝트`,
  noResults: '검색 결과가 없습니다.',
  loading: '로딩 중...',
  loadFailed: '검색 인덱스를 불러오지 못했습니다.',
};

const baseActions: AppHeaderSearchActions = {
  loadRecentItems: async () => baseRecentItems,
  warmupSearchSources: async () => {},
  search: async () => baseSearchResults,
  onSelectItem: () => {},
};

export const headerRepositorySearchScenarios = {
  happyPath: {
    placeholder: '검색어를 입력해 주세요.',
    labels: baseLabels,
    actions: baseActions,
  },
  emptyResult: {
    placeholder: '검색어를 입력해 주세요.',
    labels: baseLabels,
    actions: createScenarioActions(baseActions, {
      loadRecentItems: async () => ({
        repositories: [],
        projects: [],
      }),
      search: async () => ({
        repositories: [],
        projects: [],
      }),
    }),
  },
  error: {
    placeholder: '검색어를 입력해 주세요.',
    labels: baseLabels,
    actions: createScenarioActions(baseActions, {
      loadRecentItems: withNetworkSim(async () => baseRecentItems, {
        shouldError: true,
        errorMessage: '검색 인덱스를 불러오지 못했습니다.',
      }),
    }),
  },
  slowNetwork: {
    placeholder: '검색어를 입력해 주세요.',
    labels: baseLabels,
    actions: createScenarioActions(baseActions, {
      loadRecentItems: withNetworkSim(async () => baseRecentItems, {
        delayMs: 600,
      }),
      search: withNetworkSim(async () => baseSearchResults, {
        delayMs: 1200,
      }),
    }),
  },
  imeFix: {
    placeholder: '검색어를 입력해 주세요.',
    labels: baseLabels,
    actions: baseActions,
    searchExperimentMode: 'ime-fix' as const,
  },
};
