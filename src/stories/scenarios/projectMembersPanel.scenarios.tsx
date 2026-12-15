import type { ComponentProps } from 'react';
import ProjectMembersPanel from '@/components/projects/project-members-panel';

const noop = async () => {};

const baseOptions = [
  {
    value: 'SGO1034172',
    label: '김신한',
    userNm: '김신한',
  },
  {
    value: 'SGO1034173',
    label: '신보라',
    userNm: '신보라',
  },
  {
    value: 'SGO1034174',
    label: '김도현',
    userNm: '김도현',
  },
];

export type ProjectMembersPanelScenario = {
  args: ComponentProps<typeof ProjectMembersPanel>;
  initialMemberValues: string[];
};

const baseArgs: ComponentProps<typeof ProjectMembersPanel> = {
  title: '프로젝트 멤버',
  searchLabel: '멤버 추가',
  placeholder: '멤버 이름 또는 행번으로 검색해 주세요.',
  options: baseOptions,
  loading: false,
  notFoundContent: '검색 결과가 없습니다.',
  removeButtonLabel: '멤버 제거',
  onSearch: noop,
};

export const projectMembersPanelScenarios: {
  happyPath: ProjectMembersPanelScenario;
  emptyResult: ProjectMembersPanelScenario;
  error: ProjectMembersPanelScenario;
  slowNetwork: ProjectMembersPanelScenario;
} = {
  happyPath: {
    args: baseArgs,
    initialMemberValues: ['SGO1034172', 'SGO1034173'],
  },
  emptyResult: {
    args: {
      ...baseArgs,
      options: [],
      emptyContent: '등록된 프로젝트 멤버가 없습니다.',
    },
    initialMemberValues: [],
  },
  error: {
    args: {
      ...baseArgs,
      options: [{
        value: 'UNKNOWN-001',
        label: '알 수 없는 사용자',
        userNm: '알 수 없는 사용자',
      }],
      notFoundContent: '멤버 검색에 실패했습니다.',
    },
    initialMemberValues: ['UNKNOWN-001'],
  },
  slowNetwork: {
    args: {
      ...baseArgs,
      selectedMembersLoading: true,
    },
    initialMemberValues: ['SGO1034174'],
  },
};
