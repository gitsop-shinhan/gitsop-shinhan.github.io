import type { Meta, StoryObj } from '@storybook/react';
import RequestedRepoReasonModal from '@/app/og/[organizationCode]/groups/_components/RequestedRepoReasonModal';
import { requestedRepoReasonModalScenarios } from '../scenarios/requestedRepoReasonModal.scenarios';

const meta = {
  title: 'Groups/RequestedRepoReasonModal',
  component: RequestedRepoReasonModal,
  parameters: {
    layout: 'fullscreen',
  },
  render: (args) => (
    <div style={{ minHeight: '100vh', background: '#f5f6fb' }}>
      <RequestedRepoReasonModal {...args} />
    </div>
  ),
} satisfies Meta<typeof RequestedRepoReasonModal>;

export default meta;

type Story = StoryObj<typeof meta>;

export const HappyPath: Story = {
  args: requestedRepoReasonModalScenarios.happyPath,
};

export const EmptyResult: Story = {
  args: requestedRepoReasonModalScenarios.emptyResult,
};

export const Error: Story = {
  args: requestedRepoReasonModalScenarios.error,
};
