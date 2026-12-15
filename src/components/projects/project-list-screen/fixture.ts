import type {
  PmsAllProjectRow,
  PmsRequestedProjectRow,
  ProjectListScreenData,
} from './types';

const createAllProjectRow = (
  key: string,
  projectId: string,
  projectName: string,
  status: PmsAllProjectRow['status'],
  startDate: string,
  endDate: string,
): PmsAllProjectRow => ({
  key,
  projectId,
  projectName,
  status,
  startDate,
  endDate,
});

export const mockPmsAllProjectRows: PmsAllProjectRow[] = [
  createAllProjectRow('project-001', 'P2024-13719', '마이데이터 정보제공 고도화 개발', 'in_progress', '-', '-'),
  createAllProjectRow('project-002', 'P2024-13719', '마이데이터 정보제공 고도화 개발', 'scheduled', '2026-12-12', '2026-12-26'),
  createAllProjectRow('project-003', 'SOP', 'GitSop UI/UX 고도화 개발', 'in_progress', '2026-12-12', '2026-12-25'),
  createAllProjectRow('project-004', 'SOP', 'GitSop UI/UX 고도화 개발', 'in_progress', '2026-12-12', '2026-12-25'),
  createAllProjectRow('project-005', 'OPS-123', 'GitSop UI/UX 고도화 개발', 'in_progress', '2026-12-12', '2026-12-25'),
  createAllProjectRow('project-006', 'OPS-123', 'GitSop UI/UX 고도화 개발', 'in_progress', '2026-12-12', '2026-12-25'),
  createAllProjectRow('project-007', 'OPS-123', 'GitSop UI/UX 고도화 개발', 'in_progress', '2026-12-12', '2026-12-25'),
  createAllProjectRow('project-008', 'OPS-123', 'GitSop UI/UX 고도화 개발', 'in_progress', '2026-12-12', '2026-12-25'),
  createAllProjectRow('project-009', 'OPS-123', 'GitSop UI/UX 고도화 개발', 'completed', '2026-12-12', '2026-12-25'),
  ...Array.from({ length: 21 }, (_, index) => {
    const order = index + 10;
    const statusCycle: PmsAllProjectRow['status'][] = ['in_progress', 'scheduled', 'completed'];
    const status = statusCycle[index % statusCycle.length];

    return createAllProjectRow(
      `project-${String(order).padStart(3, '0')}`,
      `OPS-${120 + order}`,
      `기업뱅킹 채널 개선 프로젝트 ${index + 1}`,
      status,
      `2026-11-${String((index % 20) + 1).padStart(2, '0')}`,
      `2026-12-${String((index % 20) + 1).padStart(2, '0')}`,
    );
  }),
];

export const mockPmsRequestedProjectRows: PmsRequestedProjectRow[] = [
  {
    key: 'request-001',
    projectId: 'SOP',
    projectName: '마이데이터 정보제공 고도화 개발',
    requestedStatus: 'approved',
    startDate: '2026.01.04',
    endDate: '2026.01.04',
  },
  {
    key: 'request-002',
    projectId: 'OPS-123',
    projectName: '마이데이터 정보제공 고도화 개발',
    requestedStatus: 'pending',
    requestedAtLabel: '4시간 전 요청',
    actionType: 'cancel_request',
  },
  {
    key: 'request-003',
    projectId: 'OPS-123',
    projectName: '마이데이터 정보제공 고도화 개발',
    requestedStatus: 'rejected',
    requestedAtLabel: '1일 전 요청',
    actionType: 'view_reason',
  },
];

export const mockProjectListScreenData: ProjectListScreenData = {
  breadcrumbItems: [
    { label: '프로젝트' },
    { label: '프로젝트 목록' },
  ],
  title: '프로젝트 목록',
  createButtonLabel: '프로젝트 생성 요청',
  searchPlaceholder: '프로젝트 ID, 시작일, 종료일을 검색해 주세요.',
  emptyDescription: '표시할 프로젝트가 없습니다.',
  canManageProjects: true,
  activeTab: 'all',
  tabs: [
    {
      key: 'all',
      label: '전체',
      count: mockPmsAllProjectRows.length,
    },
    {
      key: 'requested',
      label: '요청 프로젝트',
      count: mockPmsRequestedProjectRows.length,
    },
  ],
  statusFilterOptions: [
    { value: 'scheduled', label: '진행 예정' },
    { value: 'in_progress', label: '진행 중' },
    { value: 'completed', label: '진행 종료' },
  ],
  selectedStatusFilter: 'all',
  searchCriteria: {},
  searchSuggestions: {
    projectNames: mockPmsAllProjectRows.map((row) => row.projectName),
    projectIds: mockPmsAllProjectRows.map((row) => row.projectId),
  },
  rows: mockPmsAllProjectRows.slice(0, 10),
  infinite: {
    hasNextPage: true,
    isInitialLoading: false,
    isFetchingNextPage: false,
    isLoadMoreError: false,
  },
  reasonModal: {
    open: false,
    kind: 'rejected',
    isLoading: false,
  },
};
