import type {
  ProjectTaskListFilterOption,
  ProjectTaskListFilters,
  ProjectTaskListScreenData,
  ProjectTaskRow,
  ProjectTaskStatusColumnOption,
} from './types';

const STATUS_COLUMN_OPTIONS_BY_PMS_ID: Record<number, ProjectTaskStatusColumnOption[]> = {
  70: [
    { columnId: 7001, label: '백로그', progressStatus: 'not_started' },
    { columnId: 7002, label: '개발 중', progressStatus: 'in_progress' },
    { columnId: 7003, label: 'QA 검수', progressStatus: 'in_progress' },
    { columnId: 7004, label: '릴리즈 완료', progressStatus: 'completed' },
  ],
  71: [
    { columnId: 7101, label: '백로그', progressStatus: 'not_started' },
    { columnId: 7102, label: '개발 중', progressStatus: 'in_progress' },
    { columnId: 7103, label: '코드 리뷰', progressStatus: 'in_progress' },
    { columnId: 7104, label: '배포 완료', progressStatus: 'completed' },
  ],
};

const resolveMockStatusColumnId = (row: Pick<ProjectTaskRow, 'pmsId' | 'progressStatusLabel'>) => {
  const options = STATUS_COLUMN_OPTIONS_BY_PMS_ID[row.pmsId] ?? [];
  return options.find((option) => option.label === row.progressStatusLabel)?.columnId ?? options[0]?.columnId;
};

const baseMockProjectTaskRows: ProjectTaskRow[] = [
  {
    key: 'task-row-001',
    pmsId: 70,
    taskId: 353,
    mrInfoSeq: 41001,
    projectName: '마이데이터 정보제공 고도화 개발',
    taskName: '업무명',
    taskCode: '{ITBPI 프로젝트번호}-이슈번호',
    taskType: 'TASK',
    priority: 'low',
    progressStatus: 'in_progress',
    progressStatusLabel: '개발 중',
    assignee: {
      type: 'group',
      name: '김신한 외 4명',
      extraCount: 4,
      userIds: ['kim.shinhan', 'lee.suji', 'park.mina', 'jung.hyeon', 'choi.jiwon'],
      avatarImageSrc: '/assets/images/tasks/assignee-photo.png',
    },
  },
  {
    key: 'task-row-002',
    pmsId: 70,
    taskId: 354,
    mrInfoSeq: 41002,
    projectName: '마이데이터 정보제공 고도화 개발',
    taskName: '업무명',
    taskCode: 'P2024-10138-001',
    taskType: 'EPIC',
    priority: 'medium',
    progressStatus: 'in_progress',
    progressStatusLabel: '개발 중',
    assignee: {
      type: 'single',
      name: '김신한',
      userIds: ['kim.shinhan'],
    },
  },
  {
    key: 'task-row-003',
    pmsId: 71,
    taskId: 401,
    mrInfoSeq: 42001,
    projectName: 'GitSop UI/UX 고도화 개발',
    taskName: '업무명',
    taskCode: '{프로젝트 이니셜}-이슈번호',
    taskType: 'BUG',
    priority: 'high',
    progressStatus: 'in_progress',
    progressStatusLabel: '코드 리뷰',
    assignee: {
      type: 'single',
      name: '김신한',
      userIds: ['kim.shinhan'],
    },
  },
  {
    key: 'task-row-004',
    pmsId: 71,
    taskId: 402,
    mrInfoSeq: 42002,
    projectName: 'GitSop UI/UX 고도화 개발',
    taskName: '업무명',
    taskCode: 'SOP-001',
    taskType: 'TASK',
    priority: 'high',
    progressStatus: 'in_progress',
    progressStatusLabel: '코드 리뷰',
    assignee: {
      type: 'single',
      name: '김신한',
      userIds: ['kim.shinhan'],
    },
  },
  {
    key: 'task-row-005',
    pmsId: 71,
    taskId: 403,
    mrInfoSeq: 42003,
    projectName: 'GitSop UI/UX 고도화 개발',
    taskName: '업무명',
    taskCode: 'SOP-001',
    taskType: 'EPIC',
    priority: 'high',
    progressStatus: 'in_progress',
    progressStatusLabel: '코드 리뷰',
    assignee: {
      type: 'single',
      name: '김신한',
      userIds: ['kim.shinhan'],
    },
  },
  {
    key: 'task-row-006',
    pmsId: 71,
    taskId: 404,
    mrInfoSeq: 42004,
    projectName: 'GitSop UI/UX 고도화 개발',
    taskName: '업무명',
    taskCode: 'SOP-001',
    taskType: 'BUG',
    priority: 'high',
    progressStatus: 'completed',
    progressStatusLabel: '배포 완료',
    assignee: {
      type: 'single',
      name: '김신한',
      userIds: ['kim.shinhan'],
    },
  },
  {
    key: 'task-row-007',
    pmsId: 71,
    taskId: 405,
    mrInfoSeq: 42005,
    projectName: 'GitSop UI/UX 고도화 개발',
    taskName: '업무명',
    taskCode: 'SOP-001',
    taskType: 'EPIC',
    priority: 'high',
    progressStatus: 'not_started',
    progressStatusLabel: '백로그',
    assignee: {
      type: 'single',
      name: '김신한',
      userIds: ['kim.shinhan'],
    },
  },
  {
    key: 'task-row-008',
    pmsId: 71,
    taskId: 406,
    mrInfoSeq: 42006,
    projectName: 'GitSop UI/UX 고도화 개발',
    taskName: '업무명',
    taskCode: 'SOP-001',
    taskType: 'EPIC',
    priority: 'high',
    progressStatus: 'not_started',
    progressStatusLabel: '백로그',
    assignee: {
      type: 'single',
      name: '김신한',
      userIds: ['kim.shinhan'],
    },
  },
  {
    key: 'task-row-009',
    pmsId: 71,
    taskId: 407,
    mrInfoSeq: 42007,
    projectName: 'GitSop UI/UX 고도화 개발',
    taskName: '업무명',
    taskCode: 'SOP-001',
    taskType: 'EPIC',
    priority: 'high',
    progressStatus: 'not_started',
    progressStatusLabel: '백로그',
    assignee: {
      type: 'single',
      name: '김신한',
      userIds: ['kim.shinhan'],
    },
  },
];

export const mockProjectTaskRows: ProjectTaskRow[] = baseMockProjectTaskRows.map((row) => ({
  ...row,
  statusColumnId: resolveMockStatusColumnId(row),
  statusColumnOptions: STATUS_COLUMN_OPTIONS_BY_PMS_ID[row.pmsId] ?? [],
}));

const createProjectOptions = (rows: ProjectTaskRow[]): ProjectTaskListFilterOption[] => (
  [...new Set(rows.map((row) => row.projectName))]
    .map((projectName) => ({ value: projectName, label: projectName }))
);

const buildSearchSuggestions = (rows: ProjectTaskRow[]) => ({
  projectNames: [...new Set(rows.map((row) => row.projectName))],
  taskNames: [...new Set(rows.map((row) => row.taskName))],
  assignees: [...new Set(rows.map((row) => row.assignee.name))],
  progressStatuses: [...new Set(rows.map((row) => {
    return row.progressStatusLabel;
  }))],
});

export const mockProjectTaskListFilters: ProjectTaskListFilters = {
  projectName: [],
  taskType: [],
  priority: [],
  progressStatus: [],
};

export const mockProjectTaskListFilterOptions: ProjectTaskListScreenData['filterOptions'] = {
  projectName: createProjectOptions(mockProjectTaskRows),
  taskType: [
    { value: 'TASK', label: '작업' },
    { value: 'BUG', label: '버그' },
    { value: 'EPIC', label: '요구사항' },
  ],
  priority: [
    { value: 'high', label: '높음' },
    { value: 'medium', label: '보통' },
    { value: 'low', label: '낮음' },
  ],
  progressStatus: [
    { value: '개발 중', label: '개발 중' },
    { value: '코드 리뷰', label: '코드 리뷰' },
    { value: '배포 완료', label: '배포 완료' },
    { value: '백로그', label: '백로그' },
  ],
};

export const mockProjectTaskListScreenData: ProjectTaskListScreenData = {
  breadcrumbItems: [
    { label: '프로젝트' },
    { label: '티켓 목록' },
  ],
  title: '티켓 목록',
  createButtonLabel: 'Task 생성',
  isLoading: false,
  searchPlaceholder: '프로젝트명, 진행상태, 담당자, Task명을 검색해 보세요.',
  emptyDescription: '표시할 Task가 없습니다.',
  searchCriteria: {},
  searchSuggestions: buildSearchSuggestions(mockProjectTaskRows),
  rows: mockProjectTaskRows,
  filters: mockProjectTaskListFilters,
  filterOptions: mockProjectTaskListFilterOptions,
};
