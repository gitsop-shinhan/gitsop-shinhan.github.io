import type { Meta, StoryObj } from '@storybook/react';
import { Card } from 'antd';
import RequestedRepoListItem from '@/app/og/[organizationCode]/groups/_components/RequestedRepoListItem';
import { requestedRepoListItemScenarios } from '../scenarios/requestedRepoListItem.scenarios';

const meta = {
  title: 'Groups/RequestedRepoListItem',
  component: RequestedRepoListItem,
  parameters: {
    layout: 'fullscreen',
  },
  render: (args) => (
    <div style={{ minHeight: '100vh', padding: 24, background: '#f5f6fb' }}>
      <Card
        style={{ maxWidth: 960, margin: '0 auto', borderRadius: 16, overflow: 'hidden' }}
        bodyStyle={{ padding: 0 }}
      >
        <RequestedRepoListItem {...args} />
      </Card>
    </div>
  ),
} satisfies Meta<typeof RequestedRepoListItem>;

export default meta;

type Story = StoryObj<typeof meta>;

export const HappyPath: Story = {
  args: requestedRepoListItemScenarios.happyPath,
};

export const EmptyResult: Story = {
  args: requestedRepoListItemScenarios.emptyResult,
};

export const Error: Story = {
  args: requestedRepoListItemScenarios.error,
};
