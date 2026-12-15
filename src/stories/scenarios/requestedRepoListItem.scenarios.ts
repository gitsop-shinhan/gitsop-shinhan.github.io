import type { RequestedRepoListItemProps } from '@/app/og/[organizationCode]/groups/_components/RequestedRepoListItem';

type RequestedRepoListItemScenario = RequestedRepoListItemProps;

const noop = () => {};

const baseProject = {
  id: 101,
  name: 'root-sub-repository',
  groupName: 'platform',
  subGroupName: 'frontend',
  subGroupId: '2001',
  prjCrtTitle: '저장소 설명 영역',
  prjRequesterNm: '김신한',
  prjRequestDttm: '2026-03-11T09:00:00+09:00',
  prjCrtStatus: 'O',
  prjCrtApproveStatus: 'R',
  prjReviewerComment: '',
  prjReviewerApproveStatus: '',
};

export const requestedRepoListItemScenarios: {
  happyPath: RequestedRepoListItemScenario;
  emptyResult: RequestedRepoListItemScenario;
  error: RequestedRepoListItemScenario;
} = {
  happyPath: {
    project: {
      ...baseProject,
      prjCrtApproveStatus: 'R',
    },
    onCancelRequest: noop,
  },
  emptyResult: {
    project: {
      ...baseProject,
      id: 102,
      prjCrtApproveStatus: 'R1',
      prjReviewerComment: '',
    },
  },
  error: {
    project: {
      ...baseProject,
      id: 103,
      prjCrtApproveStatus: 'UNKNOWN',
      prjCrtStatus: '',
      prjRequestDttm: '',
    },
  },
};
