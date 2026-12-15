import type { RequestedRepoReasonModalProps } from '@/app/og/[organizationCode]/groups/_components/RequestedRepoReasonModal';

type RequestedRepoReasonModalScenario = RequestedRepoReasonModalProps;

const noop = () => {};

export const requestedRepoReasonModalScenarios: {
  happyPath: RequestedRepoReasonModalScenario;
  emptyResult: RequestedRepoReasonModalScenario;
  error: RequestedRepoReasonModalScenario;
} = {
  happyPath: {
    open: true,
    kind: 'rejected',
    reason: '프로젝트 명명 규칙이 현재 그룹 정책과 맞지 않아 승인 반려되었습니다.',
    onClose: noop,
  },
  emptyResult: {
    open: true,
    kind: 'rejected',
    reason: '',
    onClose: noop,
  },
  error: {
    open: true,
    kind: 'cancelled',
    reason: '요청자가 승인을 기다리는 동안 직접 요청을 취소했습니다.',
    onClose: noop,
  },
};
