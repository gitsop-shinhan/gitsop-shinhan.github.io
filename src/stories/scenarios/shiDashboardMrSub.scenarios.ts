import type { ShiDashboardMrSubProps } from '@/components/common/shi-dashboardmr-sub';

type ShiDashboardMrSubScenario = {
  cards: ShiDashboardMrSubProps[];
};

const noop = () => {};

export const shiDashboardMrSubScenarios: {
  happyPath: ShiDashboardMrSubScenario;
  emptyResult: ShiDashboardMrSubScenario;
  error: ShiDashboardMrSubScenario;
} = {
  happyPath: {
    cards: [
      {
        title: '나의 승인이 필요한 MR',
        count: '12건',
        items: [
          { label: '2주 미만 경과 MR', value: '8건' },
          { label: '2주 이상 경과 MR', value: '4건' },
        ],
        onCardClick: noop,
        onArrowClick: noop,
      },
    ],
  },
  emptyResult: {
    cards: [
      {
        title: '나의 프로젝트',
        count: '0건',
        items: [
          { label: '진행중 티켓', value: '0건' },
        ],
        onCardClick: noop,
        onArrowClick: noop,
      },
    ],
  },
  error: {
    cards: [
      {
        title: '매우 긴 제목의 나의 프로젝트 카드 레이아웃 확인용 예시',
        count: '12건',
        items: [
          {
            label: '진행중 티켓 수가 길게 보일 때도 줄바꿈 없이 잘리는지 확인',
            value: '103건',
          },
        ],
        onCardClick: noop,
        onArrowClick: noop,
      },
    ],
  },
};
