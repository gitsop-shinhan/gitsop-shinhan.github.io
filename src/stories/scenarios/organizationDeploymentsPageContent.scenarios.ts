import type { OrganizationDeploymentsPageContentProps } from '@/app/og/[organizationCode]/deployments/_components/OrganizationDeploymentsPageContent';

export const organizationDeploymentsPageContentScenarios = {
  light: {} satisfies OrganizationDeploymentsPageContentProps,
  dark: {
    forceDark: true,
  } satisfies OrganizationDeploymentsPageContentProps,
};
