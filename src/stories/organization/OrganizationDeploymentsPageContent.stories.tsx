import type { Meta, StoryObj } from '@storybook/react';
import OrganizationDeploymentsPageContent from '@/app/og/[organizationCode]/deployments/_components/OrganizationDeploymentsPageContent';
import { organizationDeploymentsPageContentScenarios } from '../scenarios/organizationDeploymentsPageContent.scenarios';

const meta = {
  title: 'Organization/OrganizationDeploymentsPageContent',
  component: OrganizationDeploymentsPageContent,
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof OrganizationDeploymentsPageContent>;

export default meta;

type Story = StoryObj<typeof OrganizationDeploymentsPageContent>;

export const Light: Story = {
  args: organizationDeploymentsPageContentScenarios.light,
};

export const Dark: Story = {
  args: organizationDeploymentsPageContentScenarios.dark,
};
