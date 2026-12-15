import type { Meta, StoryObj } from '@storybook/react';
import RepositoryInternalIntegrationPanel from '@/components/common/repository-internal-integration-panel';
import { repositoryInternalIntegrationPanelScenarios } from '../scenarios/repositoryInternalIntegrationPanel.scenarios';

const meta = {
  title: 'Common/RepositoryInternalIntegrationPanel',
  component: RepositoryInternalIntegrationPanel,
  parameters: {
    layout: 'padded',
  },
} satisfies Meta<typeof RepositoryInternalIntegrationPanel>;

export default meta;

type Story = StoryObj<typeof RepositoryInternalIntegrationPanel>;

export const HappyPath: Story = {
  args: repositoryInternalIntegrationPanelScenarios.happyPath,
};

export const EmptyResult: Story = {
  args: repositoryInternalIntegrationPanelScenarios.emptyResult,
};

export const Error: Story = {
  args: repositoryInternalIntegrationPanelScenarios.error,
};

export const SlowNetwork: Story = {
  args: repositoryInternalIntegrationPanelScenarios.slowNetwork,
};
