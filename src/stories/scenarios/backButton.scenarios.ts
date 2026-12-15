import type { ComponentProps } from 'react';
import BackButton from '@/components/common/back-button';

type BackButtonScenario = ComponentProps<typeof BackButton>;

export const backButtonScenarios = {
  happyPath: {
    ariaLabel: '목록으로',
  } satisfies BackButtonScenario,
  emptyResult: {
    ariaLabel: '뒤로가기',
  } satisfies BackButtonScenario,
  error: {
    ariaLabel: '뒤로가기',
    disabled: true,
  } satisfies BackButtonScenario,
  slowNetwork: {
    ariaLabel: '뒤로가기',
    loading: true,
  } satisfies BackButtonScenario,
} as const;
