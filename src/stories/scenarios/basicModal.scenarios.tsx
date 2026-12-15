import type { ReactNode } from 'react';

export type BasicModalScenario = {
  open: boolean;
  title: string;
  body: ReactNode;
  showFooter?: boolean;
};

const baseBody = (
  <>
    <p>비밀번호 안내</p>
    <p>[사용자] Swing의 행번/비밀번호 사용</p>
    <p>비밀번호 분실 시</p>
    <p>[Swing] 운영망 Swing에 접속하여 비밀번호 초기화 요청</p>
  </>
);

export const basicModalScenarios: {
  confirmOnly: BasicModalScenario;
  contentOnly: BasicModalScenario;
} = {
  confirmOnly: {
    open: true,
    title: '안내',
    body: baseBody,
    showFooter: true,
  },
  contentOnly: {
    open: true,
    title: '공지사항',
    body: <p>푸터가 없는 목록형/조회형 모달도 같은 공용 셸을 사용합니다.</p>,
    showFooter: false,
  },
};
