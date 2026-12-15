import dayjs from 'dayjs';
import type { ProjectEditScreenData } from './types';

export const mockProjectEditScreenData: ProjectEditScreenData = {
  breadcrumbItems: [
    { label: '프로젝트', href: '/og/demo/projects' },
    { label: 'SOLGIT 협업 고도화', href: '/og/demo/projects/GOP-12345' },
    { label: '프로젝트 수정' },
  ],
  title: 'SOLGIT 협업 고도화',
  metaItems: ['2026.02.27 생성', '2026.03.15 마지막 업데이트'],
  memberSearchOptions: [
    { value: 'SGO1034172', label: '김신한', secondaryLabel: 'SGO1034172' },
    { value: 'SGO1034173', label: '신보라', secondaryLabel: 'SGO1034173' },
    { value: 'SGO1034174', label: '김도현', secondaryLabel: 'SGO1034174' },
  ],
  selectedMembers: [
    { value: 'SGO1034172', label: '김신한', secondaryLabel: 'SGO1034172' },
    { value: 'SGO1034173', label: '신보라', secondaryLabel: 'SGO1034173' },
  ],
  initialValues: {
    projectId: 'GOP-12345',
    projectStartDate: dayjs('2026-02-01'),
    projectEndDate: dayjs('2026-11-30'),
    projectDescription: '프로젝트 수정 화면 예시 설명입니다.',
    projectMembers: ['SGO1034172', 'SGO1034173'],
    useMattermost: true,
  },
};
