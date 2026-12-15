import type { Meta, StoryObj } from '@storybook/react';
import ListMR from '@/components/merge-requests/list-mr';
import { listMRScenarios } from '../scenarios/listMR.scenarios';

const meta = {
  title: 'Components/MergeRequests/ListMR',
  component: ListMR,
  parameters: {
    layout: 'fullscreen',
  },
  decorators: [
    (Story) => (
      <div style={{ padding: 24 }}>
        <div style={{ maxWidth: 1600, margin: '0 auto' }}>
          <Story />
        </div>
      </div>
    ),
  ],
} satisfies Meta<typeof ListMR>;

export default meta;

type Story = StoryObj<typeof ListMR>;

export const HappyPath: Story = {
  args: listMRScenarios.happyPath,
};

export const Mergeable: Story = {
  args: listMRScenarios.mergeable,
};

export const PendingApproval: Story = {
  args: listMRScenarios.pendingApproval,
};

export const ApprovalNeeded: Story = {
  args: listMRScenarios.approvalNeeded,
};

export const Rejected: Story = {
  args: listMRScenarios.rejected,
};

export const EmptyResult: Story = {
  args: listMRScenarios.emptyResult,
};

export const Error: Story = {
  args: listMRScenarios.error,
};
