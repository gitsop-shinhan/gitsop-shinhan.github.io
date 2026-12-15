import type { Meta, StoryObj } from '@storybook/react';
import { Card } from 'antd';
import GroupListItem from '@/app/og/[organizationCode]/groups/_components/GroupListItem';
import { groupListItemScenarios } from '../scenarios/groupListItem.scenarios';

const meta = {
  title: 'Groups/GroupListItem',
  component: GroupListItem,
  parameters: {
    layout: 'fullscreen',
  },
  render: (args) => (
    <div style={{ minHeight: '100vh', padding: 24, background: '#f5f6fb' }}>
      <Card style={{ maxWidth: 1064, margin: '0 auto', borderRadius: 16, overflow: 'hidden' }} bodyStyle={{ padding: 0 }}>
        <GroupListItem {...args} />
      </Card>
    </div>
  ),
} satisfies Meta<typeof GroupListItem>;

export default meta;

type Story = StoryObj<typeof meta>;

export const HappyPath: Story = {
  args: groupListItemScenarios.happyPath,
};

export const EmptyResult: Story = {
  args: groupListItemScenarios.emptyResult,
};

export const Error: Story = {
  args: groupListItemScenarios.error,
};

export const SlowNetwork: Story = {
  args: groupListItemScenarios.slowNetwork,
};
