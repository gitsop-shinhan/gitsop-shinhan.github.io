import type { ComponentProps } from 'react';
import AppHeader from '@/components/layout/app-header';
import { STORYBOOK_HEADER_QUICK_LINK_ITEMS } from './headerQuickLinks.scenarios';
import { headerRepositorySearchScenarios } from './headerRepositorySearch.scenarios';

type AppHeaderStoryScenario = ComponentProps<typeof AppHeader>;

const baseScenario = {
  organizationCode: 'Gitlab',
  onLogoutClick: () => {},
} satisfies Partial<AppHeaderStoryScenario>;

export const appHeaderScenarios: {
  happyPath: AppHeaderStoryScenario;
  emptyResult: AppHeaderStoryScenario;
  error: AppHeaderStoryScenario;
  bothFix: AppHeaderStoryScenario;
} = {
  happyPath: {
    ...baseScenario,
    organizationCode: 'Gitlab',
    collapsed: false,
    searchActions: headerRepositorySearchScenarios.happyPath.actions,
    quickLinks: STORYBOOK_HEADER_QUICK_LINK_ITEMS,
  },
  emptyResult: {
    ...baseScenario,
    organizationCode: 'Gitlab',
    collapsed: true,
    searchActions: headerRepositorySearchScenarios.emptyResult.actions,
  },
  error: {
    ...baseScenario,
    organizationCode: 'UnknownOrg',
    collapsed: false,
    searchActions: headerRepositorySearchScenarios.error.actions,
    quickLinks: STORYBOOK_HEADER_QUICK_LINK_ITEMS,
    quickLinksError: true,
  },
  bothFix: {
    ...baseScenario,
    organizationCode: 'Gitlab',
    collapsed: false,
    searchActions: headerRepositorySearchScenarios.happyPath.actions,
    quickLinks: STORYBOOK_HEADER_QUICK_LINK_ITEMS,
    searchExperimentMode: 'both-fix',
    showSearchExperimentControl: true,
  },
};
