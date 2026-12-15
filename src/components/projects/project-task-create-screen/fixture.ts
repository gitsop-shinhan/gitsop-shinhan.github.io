import type {
  ProjectTaskCreateOption,
  ProjectTaskCreateScreenData,
} from './types';

export const mockTaskCreateProjectOptions: ProjectTaskCreateOption[] = [
  { value: 'mydata-upgrade', label: '마이데이터 정보제공 고도화 개발' },
  { value: 'solgit-uiux', label: 'SOLGIT UI/UX 및 고도화 기능 개선' },
  { value: 'infra-governance', label: '인프라 거버넌스 개선' },
];

export const mockTaskCreateTaskTypeOptions: ProjectTaskCreateOption[] = [
  { value: 'TASK', label: '작업' },
  { value: 'BUG', label: '버그' },
  { value: 'EPIC', label: '요구사항' },
];

export const mockTaskCreateProgressStatusOptions: ProjectTaskCreateOption[] = [
  { value: 'not_started', label: '진행 전' },
  { value: 'in_progress', label: '진행 중' },
  { value: 'completed', label: '진행 완료' },
];

export const mockTaskCreatePriorityOptions: ProjectTaskCreateOption[] = [
  { value: 'P2', label: '높음' },
  { value: 'P3', label: '중간' },
  { value: 'P4', label: '낮음' },
];

export const mockTaskCreateAssigneeOptions: ProjectTaskCreateOption[] = [
  { value: 'latest-han', label: '최신한' },
  { value: 'kim-shinhan', label: '김신한' },
  { value: 'lee-sohyun', label: '이소현' },
  { value: 'park-junho', label: '박준호' },
  { value: 'choi-minseo', label: '최민서' },
];

export const mockProjectTaskCreateScreenData: ProjectTaskCreateScreenData = {
  breadcrumbItems: [
    { label: '프로젝트', href: '/og/demo/projects' },
    { label: '티켓 목록', href: '/og/demo/projects/tasks' },
    { label: '태스크 생성' },
  ],
  title: '태스크 생성',
  description: '태스크 생성 설명',
  projectOptions: mockTaskCreateProjectOptions,
  taskTypeOptions: mockTaskCreateTaskTypeOptions,
  progressStatusOptions: mockTaskCreateProgressStatusOptions,
  priorityOptions: mockTaskCreatePriorityOptions,
  assigneeOptions: mockTaskCreateAssigneeOptions,
  requireSubmitConfirm: false,
};
