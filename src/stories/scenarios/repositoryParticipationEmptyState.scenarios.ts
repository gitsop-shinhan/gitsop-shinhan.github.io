import type { RepositoryParticipationEmptyStateProps } from '@/app/og/[organizationCode]/groups/_components/RepositoryParticipationEmptyState';

type RepositoryParticipationEmptyStateScenario = RepositoryParticipationEmptyStateProps;

const noop = () => {};

export const repositoryParticipationEmptyStateScenarios: {
  happyPath: RepositoryParticipationEmptyStateScenario;
  emptyResult: RepositoryParticipationEmptyStateScenario;
  error: RepositoryParticipationEmptyStateScenario;
} = {
  happyPath: {
    descriptionLines: [
      '현재 참여 중인 Git 저장소가 없습니다.',
      '신한은행 직원에게 저장소 참여를 요청해 주세요.',
    ],
    actionLabel: '홈으로 이동',
    onAction: noop,
  },
  emptyResult: {
    descriptionLines: [
      '현재 참여 중인 Git 저장소가 없습니다.',
      '신한은행 직원에게 저장소 참여를 요청해 주세요.',
    ],
  },
  error: {
    descriptionLines: [
      '저장소 목록을 불러오지 못했습니다.',
      '잠시 후 다시 시도해 주세요.',
    ],
    actionLabel: '다시 시도',
    onAction: noop,
  },
};
