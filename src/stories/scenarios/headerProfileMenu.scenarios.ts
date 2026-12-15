import type { ComponentProps } from 'react';
import HeaderProfileMenu from '@/components/layout/app-header/header-profile-menu';

type HeaderProfileMenuStoryScenario = ComponentProps<typeof HeaderProfileMenu>;

const baseLabels = {
  themeSectionTitle: '색상 모드',
  themeModeAriaLabel: '색상 모드 선택',
  themeLightLabel: '라이트',
  themeDarkLabel: '다크',
  themeSystemLabel: '시스템',
  languageSectionTitle: '언어 변경',
  languageSelectAriaLabel: '언어 선택',
  languageSelectPlaceholder: '언어를 선택하세요',
  logoutLabel: 'GitSOP 로그아웃',
} as const;

const baseActions = {
  onThemeModeChange: () => {},
  onLocaleChange: () => {},
  onLogoutClick: () => {},
};

export const headerProfileMenuScenarios: {
  happyPath: HeaderProfileMenuStoryScenario;
  emptyResult: HeaderProfileMenuStoryScenario;
  error: HeaderProfileMenuStoryScenario;
} = {
  happyPath: {
    themeMode: 'light',
    locale: 'ko',
    localeOptions: [
      { value: 'ko', label: '한국어' },
      { value: 'en', label: 'English' },
    ],
    labels: baseLabels,
    ...baseActions,
  },
  emptyResult: {
    themeMode: 'system',
    locale: 'ko',
    localeOptions: [],
    labels: baseLabels,
    ...baseActions,
  },
  error: {
    themeMode: 'dark',
    locale: 'en',
    localeOptions: [
      { value: 'ko', label: '한국어' },
      { value: 'en', label: 'English' },
    ],
    labels: baseLabels,
    disabled: true,
    ...baseActions,
  },
};
