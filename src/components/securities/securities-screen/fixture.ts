import type { SecuritiesScreenData, SecurityExecutionRow, SecurityOverviewItem } from './types';

const mockPipelineDetail = {
  stages: [
    { id: 'build', name: 'build', status: 'success' },
    { id: 'scan', name: 'scan', status: 'failed' },
    { id: 'report', name: 'report', status: 'pending' },
  ],
};

const createOverview = (counts?: Partial<Record<SecurityOverviewItem['level'], number>>): SecurityOverviewItem[] => [
  {
    level: 'critical',
    label: '치명적',
    count: counts?.critical ?? 0,
    color: '#F5222D',
    shape: 'triangle',
  },
  {
    level: 'veryHigh',
    label: '매우 위험',
    count: counts?.veryHigh ?? 0,
    color: '#FA541C',
    shape: 'triangle',
  },
  {
    level: 'high',
    label: '위험',
    count: counts?.high ?? 0,
    color: '#FA8C16',
    shape: 'triangle',
  },
  {
    level: 'medium',
    label: '중간',
    count: counts?.medium ?? 0,
    color: '#FAAD14',
    shape: 'triangle',
  },
  {
    level: 'low',
    label: '낮음',
    count: counts?.low ?? 0,
    color: '#FADB14',
    shape: 'circle',
  },
  {
    level: 'veryLow',
    label: '매우 낮음',
    count: counts?.veryLow ?? 0,
    color: '#A0D911',
    shape: 'circle',
  },
];

const createRow = (
  id: string,
  overrides: Partial<SecurityExecutionRow> = {},
): SecurityExecutionRow => ({
  id,
  executionId: id,
  deployCode: 'ABCD1234',
  detectedAt: '2026년 02월 18일 12:03:24',
  status: 'failed',
  severityCounts: {
    critical: 3,
    veryHigh: 4,
    high: 6,
    medium: 8,
    low: 0,
    veryLow: 0,
  },
  branchName: 'main',
  ...overrides,
});

export const mockSecuritiesScreenData: SecuritiesScreenData = {
  title: '취약점 점검',
  showRunSecurityPipelineButton: true,
  branchOptions: ['main', 'develop', 'release/2026.01'],
  selectedBranch: 'main',
  runSecurityPipelineInitialValues: {
    branch: 'main',
    imageTag: '20260330',
    deployCode: '11111',
  },
  activeScanType: 'sast',
  showScanTypeTabs: true,
  overview: createOverview(),
  rows: [],
  emptyDescription: '발견된 취약점이 없습니다.',
  emptyStateVariant: 'plain',
};

export const mockSecuritiesScreenRepositoryPromptData: SecuritiesScreenData = {
  ...mockSecuritiesScreenData,
  title: 'SAST',
  branchOptions: ['dev'],
  selectedBranch: 'dev',
  showBranchSelect: false,
  showScanTypeTabs: false,
  showSearchInput: true,
  showRepositoryColumn: true,
  emptyDescription: '우측 상단에서 저장소를 선택해 주세요.',
  emptyPromptDescription: 'Git 저장소 선택 혹은 검색해 주세요.',
  emptyStateVariant: 'repositoryPrompt',
};

export const mockSecuritiesScreenHappyData: SecuritiesScreenData = {
  title: '취약점 점검',
  showRunSecurityPipelineButton: true,
  branchOptions: ['main', 'develop', 'release/2026.01'],
  selectedBranch: 'main',
  runSecurityPipelineInitialValues: {
    branch: 'main',
    imageTag: '20260330',
    deployCode: '11111',
  },
  activeScanType: 'sast',
  showScanTypeTabs: true,
  overview: createOverview({
    critical: 9,
    veryHigh: 12,
    high: 16,
    medium: 21,
    low: 10,
    veryLow: 7,
  }),
  rows: [
    createRow('7466', {
      executionId: '7466',
      pipelineBuildId: '2201',
      pipelineDetail: mockPipelineDetail,
      severityCounts: {
        critical: 9,
        veryHigh: 4,
        high: 6,
        medium: 8,
        low: 0,
        veryLow: 0,
      },
      branchName: 'branch-name',
    }),
    createRow('7465', {
      executionId: '7465',
      detectedAt: '2026년 02월 18일 11:22:14',
      status: 'passed',
      pipelineBuildId: '2200',
      pipelineDetail: {
        stages: [
          { id: 'build', name: 'build', status: 'success' },
          { id: 'scan', name: 'scan', status: 'success' },
          { id: 'report', name: 'report', status: 'success' },
        ],
      },
      severityCounts: {
        critical: 0,
        veryHigh: 0,
        high: 0,
        medium: 2,
        low: 4,
        veryLow: 1,
      },
      branchName: 'main',
    }),
    createRow('7464', {
      executionId: '7464',
      detectedAt: '2026년 02월 17일 16:11:00',
      status: 'failed',
      severityCounts: {
        critical: 1,
        veryHigh: 1,
        high: 2,
        medium: 3,
        low: 0,
        veryLow: 0,
      },
      branchName: 'develop',
    }),
    createRow('7463', {
      executionId: '7463',
      detectedAt: '2026년 02월 17일 15:03:02',
      severityCounts: {
        critical: 0,
        veryHigh: 0,
        high: 0,
        medium: 0,
        low: 0,
        veryLow: 0,
      },
      status: 'passed',
      isPipelineLoading: true,
      branchName: 'release/2026.01',
    }),
  ],
  emptyStateVariant: 'plain',
};

export const mockSecuritiesScreenErrorData: SecuritiesScreenData = {
  ...mockSecuritiesScreenData,
  errorMessage: '취약점 정보를 불러오지 못했습니다.',
};
