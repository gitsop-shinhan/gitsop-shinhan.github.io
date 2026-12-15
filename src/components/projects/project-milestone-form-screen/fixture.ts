import type { ProjectMilestoneFormScreenData } from './types';

export const mockProjectMilestoneFormScreenData: ProjectMilestoneFormScreenData = {
  breadcrumbItems: [
    { label: '프로젝트' },
    { label: '마일스톤' },
    { label: '마일스톤 생성' },
  ],
  title: '마일스톤 생성',
  description: '마일스톤의 제목과 기간을 설정해 티켓을 일정 단위로 관리할 수 있습니다.',
  projectOptions: [
    { value: 'project-mydata', label: '마이데이터 정보제공 고도화 개발', secondaryLabel: 'MD-01' },
    { value: 'project-finance', label: '금융 플랫폼 리뉴얼', secondaryLabel: 'FN-02' },
  ],
  ticketOptions: [
    { value: 'project-mydata:ticket-a1', label: '회원 식별키 매핑', secondaryLabel: 'ITBPI-개발포털-마이데이터' },
    { value: 'project-mydata:ticket-a2', label: '약관 동의 문구 검수', secondaryLabel: 'P2024-10138-001' },
    { value: 'project-mydata:ticket-a3', label: '제공기관 응답 스키마 정리', secondaryLabel: 'G2026-001' },
  ],
  initialValues: {
    projectId: 'project-mydata',
    name: '',
    description: '',
    ticketIds: [],
    startDate: '2026-02-01',
    endDate: '2026-02-20',
  },
  submitButtonLabel: '생성',
  successMessage: '마일스톤 생성이 완료 되었습니다.',
};
