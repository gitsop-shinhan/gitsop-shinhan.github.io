import type { ComponentProps } from 'react';
import type { HeaderQuickLinkItem } from '@/lib/layout/header-quick-links';
import HeaderQuickLinks from '@/components/layout/app-header/header-quick-links';

type HeaderQuickLinksStoryScenario = ComponentProps<typeof HeaderQuickLinks>;

export const STORYBOOK_HEADER_QUICK_LINK_ITEMS: HeaderQuickLinkItem[] = [
  {
    key: 'ecams',
    serviceName: 'eCAMS',
    profileValue: 'ecams-profile',
    prodUrl: 'https://ecams-prod.example.com',
    devUrl: 'https://ecams-dev.example.com',
  },
  {
    key: 'nexus',
    serviceName: 'Nexus',
    profileValue: 'nexus-profile',
    prodUrl: 'https://nexus-prod.example.com',
    devUrl: 'https://nexus-dev.example.com',
  },
  {
    key: 'rino',
    serviceName: 'rino',
    profileValue: 'rino-profile',
    prodUrl: 'https://rino-prod.example.com',
    devUrl: 'https://rino-dev.example.com',
  },
];

export const headerQuickLinksScenarios: {
  happyPath: HeaderQuickLinksStoryScenario;
  emptyResult: HeaderQuickLinksStoryScenario;
  error: HeaderQuickLinksStoryScenario;
  missingPrd: HeaderQuickLinksStoryScenario;
  missingDev: HeaderQuickLinksStoryScenario;
  avatarFallback: HeaderQuickLinksStoryScenario;
} = {
  happyPath: {
    items: STORYBOOK_HEADER_QUICK_LINK_ITEMS,
    ariaLabel: 'Quick access',
    defaultExpanded: true,
  },
  emptyResult: {
    items: [],
    ariaLabel: 'Quick access',
  },
  error: {
    items: STORYBOOK_HEADER_QUICK_LINK_ITEMS,
    ariaLabel: 'Quick access',
    disabled: true,
    defaultExpanded: true,
    defaultOpenServiceKey: 'ecams',
  },
  missingPrd: {
    items: [
      {
        key: 'nexus',
        serviceName: 'Nexus',
        profileValue: 'nexus-profile',
        devUrl: 'https://nexus-dev.example.com',
      },
    ],
    ariaLabel: 'Quick access',
    defaultExpanded: true,
    defaultOpenServiceKey: 'nexus',
  },
  missingDev: {
    items: [
      {
        key: 'ecams',
        serviceName: 'eCAMS',
        profileValue: 'ecams-profile',
        prodUrl: 'https://ecams-prod.example.com',
      },
    ],
    ariaLabel: 'Quick access',
    defaultExpanded: true,
    defaultOpenServiceKey: 'ecams',
  },
  avatarFallback: {
    items: [
      {
        key: 'ai-review',
        serviceName: 'AI Review',
        prodUrl: 'https://ai-review-prod.example.com',
        devUrl: 'https://ai-review-dev.example.com',
      },
    ],
    ariaLabel: 'Quick access',
    defaultExpanded: true,
    defaultOpenServiceKey: 'ai-review',
  },
};
