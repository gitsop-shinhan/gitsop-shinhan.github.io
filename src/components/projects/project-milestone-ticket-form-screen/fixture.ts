import type { ProjectMilestoneTicketFormScreenData } from './types';

export const mockProjectMilestoneTicketFormScreenData: ProjectMilestoneTicketFormScreenData = {
  breadcrumbItems: [
    { label: '프로젝트', href: '/og/Gitlab/projects' },
    { label: '티켓 목록', href: '/og/Gitlab/projects/tasks' },
    { label: '버그 수정', href: '/og/Gitlab/projects/tasks/ticket-a1' },
    { label: '티켓 수정' },
  ],
  title: '티켓 수정',
  description: '제목, 유형, 담당자 정보를 현재 계획에 맞게 조정해 주세요.',
  projectOptions: [
    { value: 'project-mydata', label: '마이데이터 정보제공 고도화 개발', secondaryLabel: 'MD-01' },
  ],
  ticketTypeOptions: [
    { value: 'TASK', label: '작업' },
    { value: 'BUG', label: '버그' },
    { value: 'EPIC', label: '요구사항' },
  ],
  progressStatusOptions: [
    { value: '101', label: '백로그' },
    { value: '102', label: '진행 중' },
    { value: '103', label: '완료' },
  ],
  priorityOptions: [
    { value: 'high', label: '높음' },
    { value: 'medium', label: '중간' },
    { value: 'low', label: '낮음' },
  ],
  assigneeOptions: [
    { value: '김신한', label: '김신한' },
    { value: '이신한', label: '이신한' },
    { value: '박신한', label: '박신한' },
  ],
  initialValues: {
    projectId: 'project-mydata',
    title: '버그 수정',
    description: '1. 요청 전문의 누락 필드를 다시 정리해 주세요.\n2. 예외 응답 시나리오를 함께 점검해 주세요.',
    ticketType: 'BUG',
    progressStatus: '102',
    priority: 'high',
    assigneeIds: ['김신한'],
  },
  disableProjectSelection: true,
  submitButtonLabel: '저장',
  successMessage: '티켓 수정이 완료 되었습니다.',
};
