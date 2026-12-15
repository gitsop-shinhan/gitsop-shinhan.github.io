import type { ListMRItemData } from '@/components/merge-requests/list-mr';
import type { ComponentProps } from 'react';
import type ListMR from '@/components/merge-requests/list-mr';

type ListMRProps = ComponentProps<typeof ListMR>;

const baseItems: ListMRItemData[] = [
  {
    id: 1,
    title: 'CI 병합 조건 정리',
    mrStatus: 'open',
    projectName: 'Gitlab-core-api',
    sourceBranch: 'feature/mr-dashboard',
    targetBranch: 'main',
    approvalStatus: 'approved',
    approvalProgress: '2/2',
    updatedAt: '3분 전',
  },
  {
    id: 2,
    title: '승인자 조건 재정의',
    mrStatus: 'open',
    projectName: 'Gitlab-web-client',
    sourceBranch: 'feature/reviewer-rule',
    targetBranch: 'main',
    approvalStatus: 'pending',
    approvalProgress: '1/2',
    updatedAt: '12분 전',
  },
  {
    id: 3,
    title: '충돌 탐지 메시지 개선',
    mrStatus: 'open',
    projectName: 'Gitlab-design-system',
    sourceBranch: 'fix/conflict-banner',
    targetBranch: 'develop',
    approvalStatus: 'changes_requested',
    approvalProgress: '0/1',
    updatedAt: '28분 전',
  },
  {
    id: 4,
    title: 'rebase 상태 배지 보강',
    mrStatus: 'open',
    projectName: 'Gitlab-ops-console',
    sourceBranch: 'feature/rebase-badge',
    targetBranch: 'main',
    approvalStatus: 'mergeable',
    approvalProgress: '3/3',
    updatedAt: '1시간 전',
  },
];

export const listMRScenarios: {
  happyPath: ListMRProps;
  mergeable: ListMRProps;
  pendingApproval: ListMRProps;
  approvalNeeded: ListMRProps;
  rejected: ListMRProps;
  emptyResult: ListMRProps;
  error: ListMRProps;
} = {
  happyPath: {
    items: baseItems,
    buttonText: '바로가기',
    onItemClick: () => {},
    onButtonClick: () => {},
  },
  mergeable: {
    items: [
      {
        ...baseItems[0],
        approvalProgress: undefined,
      },
    ],
    buttonText: '병합 하기',
    onItemClick: () => {},
    onButtonClick: () => {},
  },
  pendingApproval: {
    items: [
      {
        ...baseItems[1],
      },
    ],
    buttonText: '알림 전송',
    onItemClick: () => {},
    onButtonClick: () => {},
  },
  approvalNeeded: {
    items: [
      {
        ...baseItems[1],
        id: 7,
        title: '승인 필요 MR 확인',
        projectName: 'Gitlab-approval-hub',
        sourceBranch: 'feature/approval-check',
        approvalProgress: '1/3',
        updatedAt: '42분 전',
      },
    ],
    buttonText: 'MR 확인',
    onItemClick: () => {},
    onButtonClick: () => {},
  },
  rejected: {
    items: [
      {
        ...baseItems[2],
        approvalProgress: undefined,
      },
    ],
    buttonText: '반려 사유',
    onItemClick: () => {},
    onButtonClick: () => {},
  },
  emptyResult: {
    items: [],
    buttonText: '바로가기',
    onItemClick: () => {},
    onButtonClick: () => {},
  },
  error: {
    items: [
      {
        id: 5,
        title: '상태 동기화 실패',
        mrStatus: 'open',
        projectName: 'Gitlab-data-sync',
        sourceBranch: 'hotfix/fallback-state',
        targetBranch: 'main',
        approvalStatus: 'unknown',
        updatedAt: '방금 전',
      },
      {
        id: 6,
        title: '승인 정보 재조회 필요',
        mrStatus: 'open',
        projectName: 'Gitlab-mr-worker',
        sourceBranch: 'fix/missing-progress',
        targetBranch: 'main',
        approvalStatus: 'pending',
        updatedAt: '5분 전',
      },
    ],
    buttonText: '재시도',
    onItemClick: () => {},
    onButtonClick: () => {},
  },
};
