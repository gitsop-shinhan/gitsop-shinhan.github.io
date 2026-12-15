import type { CommonStatusTagProps } from '@/components/common/shi-tag/status';

type CommonStatusTagScenario = {
  items: CommonStatusTagProps[];
};

export const commonStatusTagScenarios: {
  happyPath: CommonStatusTagScenario;
  emptyResult: CommonStatusTagScenario;
  error: CommonStatusTagScenario;
} = {
  happyPath: {
    items: [
      { label: '승인 대기', tone: 'warning' },
      { label: '승인 필요', tone: 'warning' },
      { label: '승인 완료', tone: 'success' },
      { label: '승인 반려', tone: 'error' },
    ],
  },
  emptyResult: {
    items: [
      { label: '보더 있음', tone: 'warning', bordered: true },
      { label: '보더 없음', tone: 'warning', bordered: false },
    ],
  },
  error: {
    items: [
      { label: '매우 긴 승인 상태 라벨 예시입니다', tone: 'success' },
      { label: '반려 사유 확인 필요', tone: 'error', bordered: false },
    ],
  },
};
