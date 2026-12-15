import type { Meta, StoryObj } from '@storybook/react';
import { Card } from 'antd';
import RepositoryListItem from '@/app/og/[organizationCode]/groups/_components/RepositoryListItem';
import { repositoryListItemScenarios } from '../scenarios/repositoryListItem.scenarios';

const meta = {
  title: 'Groups/RepositoryListItem',
  component: RepositoryListItem,
  parameters: {
    layout: 'fullscreen',
  },
  render: (args) => (
    <div style={{ minHeight: '100vh', padding: 24, background: '#f5f6fb' }}>
      <Card
        style={{ maxWidth: 1064, margin: '0 auto', borderRadius: 16, overflow: 'hidden' }}
        bodyStyle={{ padding: 0 }}
      >
        <RepositoryListItem {...args} />
      </Card>
    </div>
  ),
} satisfies Meta<typeof RepositoryListItem>;

export default meta;

type Story = StoryObj<typeof meta>;

export const HappyPath: Story = {
  args: repositoryListItemScenarios.happyPath,
};

export const EmptyResult: Story = {
  args: repositoryListItemScenarios.emptyResult,
};

export const Error: Story = {
  args: repositoryListItemScenarios.error,
};

export const SlowNetwork: Story = {
  args: repositoryListItemScenarios.slowNetwork,
};
