import type { ProjectDetailScreenData } from './types';

export const mockProjectDetailScreenData: ProjectDetailScreenData = {
  breadcrumbItems: [
    { label: '프로젝트' },
    { label: '프로젝트 목록', href: '/og/demo/projects' },
    { label: 'GOP-12345' },
  ],
  title: 'SOLGIT 협업 고도화',
  projectCode: 'GOP-12345',
  pmsIdLabel: 'PMS ID: 999',
  pmsIdValue: '999',
  metaItems: ['김신한', '2일 전 생성', '23시간 전 마지막 업데이트'],
  canEdit: true,
  headerActionType: 'edit',
  isSyncingFromItbpi: false,
  infoItems: [
    { label: '프로젝트 ID', value: 'GOP-12345' },
    { label: '시작일', value: '2026-02-01' },
    { label: '종료일', value: '2026-11-30' },
  ],
  description:
    '프로젝트 상세 설명이 노출되는 영역입니다.\n기획 문서 기준으로 여러 줄 설명을 그대로 확인할 수 있습니다.',
  selectedMemberRole: 'all',
  memberRoleOptions: [
    { value: 'all', label: '모든 역할' },
    { value: 'PJM1', label: 'PM' },
    { value: 'PJL1', label: 'PL' },
    { value: 'DEV1', label: 'Developer' },
  ],
  memberSearchValue: '',
  memberCount: 5,
  hasMoreMembers: false,
  members: [
    {
      key: '1',
      name: '김신한',
      userId: 'SGO1034172',
      avatarSrc: '',
      role: 'PJM1',
      roleLabel: 'PM',
    },
    {
      key: '2',
      name: '신보라',
      userId: 'SGO1034173',
      avatarSrc: '',
      role: 'PJL1',
      roleLabel: 'PL',
    },
    { key: '3', name: '김도현', userId: 'SGO1034174', role: 'DEV1', roleLabel: 'Developer' },
    { key: '4', name: '박지수', userId: 'SGO1034175', role: 'DEV1', roleLabel: 'Developer' },
    { key: '5', name: '이민재', userId: 'SGO1034176', role: 'DEV1', roleLabel: 'Developer' },
  ],
};
