import type { Meta, StoryObj } from '@storybook/react';
import RepositoryParticipationEmptyState from '@/app/og/[organizationCode]/groups/_components/RepositoryParticipationEmptyState';
import { repositoryParticipationEmptyStateScenarios } from '../scenarios/repositoryParticipationEmptyState.scenarios';

const meta = {
  title: 'Groups/RepositoryParticipationEmptyState',
  component: RepositoryParticipationEmptyState,
  parameters: {
    layout: 'fullscreen',
  },
  render: (args) => (
    <div style={{ maxWidth: 1064, margin: '0 auto', padding: '32px 0' }}>
      <RepositoryParticipationEmptyState {...args} />
    </div>
  ),
} satisfies Meta<typeof RepositoryParticipationEmptyState>;

export default meta;

type Story = StoryObj<typeof RepositoryParticipationEmptyState>;

export const HappyPath: Story = {
  args: repositoryParticipationEmptyStateScenarios.happyPath,
};

export const EmptyResult: Story = {
  args: repositoryParticipationEmptyStateScenarios.emptyResult,
};

export const Error: Story = {
  args: repositoryParticipationEmptyStateScenarios.error,
};
