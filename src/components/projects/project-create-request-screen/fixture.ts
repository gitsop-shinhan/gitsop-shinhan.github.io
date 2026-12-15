import type {
  ItbpiProjectOption,
  ProjectCreateOption,
  ProjectMemberOption,
  ProjectCreateRequestScreenData,
} from './types';

export const mockItbpiProjectOptions: ItbpiProjectOption[] = [
  {
    value: 'ITBPI-001',
    label: 'ITBPI 코어 시스템 현대화',
    projectCode: 'ITBPI-001',
    projectName: 'ITBPI 코어 시스템 현대화',
    projectStartDate: '2026-01-01',
    projectEndDate: '2026-06-30',
    memberValues: ['SGO1034172', 'SGO1034173', 'SGO1034174'],
  },
  {
    value: 'ITBPI-002',
    label: 'ITBPI 모바일 채널 리뉴얼',
    projectCode: 'ITBPI-002',
    projectName: 'ITBPI 모바일 채널 리뉴얼',
    projectStartDate: '2026-02-01',
    projectEndDate: '2026-08-31',
    memberValues: ['SGO1034173', 'SGO1034175'],
  },
  {
    value: 'ITBPI-003',
    label: 'ITBPI DevOps 자동화 개선',
    projectCode: 'ITBPI-003',
    projectName: 'ITBPI DevOps 자동화 개선',
    projectStartDate: '2026-03-01',
    projectEndDate: '2026-12-31',
    memberValues: ['SGO1034172', 'SGO1034175', 'SGO1034176'],
  },
];

export const mockProjectMemberOptions: ProjectMemberOption[] = [
  { value: 'SGO1034172', label: '김민수 (IT기획부)', userNm: '김민수', deptNm: 'IT기획부' },
  { value: 'SGO1034173', label: '이서연 (디지털개발부)', userNm: '이서연', deptNm: '디지털개발부' },
  { value: 'SGO1034174', label: '박준혁 (인프라운영부)', userNm: '박준혁', deptNm: '인프라운영부' },
  { value: 'SGO1034175', label: '최지안 (데브옵스팀)', userNm: '최지안', deptNm: '데브옵스팀' },
  { value: 'SGO1034176', label: '정하늘 (QA팀)', userNm: '정하늘', deptNm: 'QA팀' },
];

export const mockKanbanTemplateOptions: ProjectCreateOption[] = [
  { value: 'default', label: '기본 템플릿' },
  { value: 'agile', label: '애자일 템플릿' },
  { value: 'ops', label: '운영 이관 템플릿' },
];

export const mockProjectCreateRequestScreenData: ProjectCreateRequestScreenData = {
  breadcrumbItems: [
    { label: '프로젝트', href: '/og/demo/projects' },
    { label: '프로젝트 생성 요청' },
  ],
  itbpiProjectOptions: mockItbpiProjectOptions,
  projectMemberOptions: mockProjectMemberOptions,
  kanbanTemplateOptions: mockKanbanTemplateOptions,
  initialValues: {
    useMattermost: true,
  },
};
