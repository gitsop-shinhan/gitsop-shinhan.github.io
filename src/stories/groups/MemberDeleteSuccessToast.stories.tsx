import type { Meta, StoryObj } from '@storybook/react';
import MemberDeleteSuccessToast from '@/app/og/[organizationCode]/groups/[mainCode]/[subCode]/-/members/_components/MemberDeleteSuccessToast';
import { memberDeleteSuccessToastScenarios } from '../scenarios/memberDeleteSuccessToast.scenarios';

const meta = {
  title: 'Groups/MemberDeleteSuccessToast',
  component: MemberDeleteSuccessToast,
  parameters: {
    layout: 'fullscreen',
  },
  render: (args) => (
    <div style={{ minHeight: '100vh', background: '#f5f6fb' }}>
      <MemberDeleteSuccessToast {...args} />
    </div>
  ),
} satisfies Meta<typeof MemberDeleteSuccessToast>;

export default meta;

type Story = StoryObj<typeof meta>;

export const HappyPath: Story = {
  args: memberDeleteSuccessToastScenarios.happyPath,
};

export const EmptyResult: Story = {
  args: memberDeleteSuccessToastScenarios.emptyResult,
};

export const Error: Story = {
  args: memberDeleteSuccessToastScenarios.error,
};
