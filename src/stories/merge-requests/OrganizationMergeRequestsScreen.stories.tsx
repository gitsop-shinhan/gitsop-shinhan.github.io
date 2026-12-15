import type { Meta, StoryObj } from '@storybook/react';
import OrganizationMergeRequestsScreen from '@/components/merge-requests/organization-merge-requests-screen';
import { organizationMergeRequestsScreenScenarios } from '../scenarios/organizationMergeRequestsScreen.scenarios';

const meta = {
  title: 'Components/MergeRequests/OrganizationMergeRequestsScreen',
  component: OrganizationMergeRequestsScreen,
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof OrganizationMergeRequestsScreen>;

export default meta;

type Story = StoryObj<typeof OrganizationMergeRequestsScreen>;

export const HappyPath: Story = {
  args: organizationMergeRequestsScreenScenarios.happyPath,
};

export const EmptyResult: Story = {
  args: organizationMergeRequestsScreenScenarios.emptyResult,
};

export const Error: Story = {
  args: organizationMergeRequestsScreenScenarios.error,
};
