import { useEffect, useRef } from 'react';
import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import SecurityExecutionScreen from '@/components/securities/security-execution-screen';
import { securityExecutionScenarios } from '../scenarios/security-execution.scenarios';

const meta = {
  title: 'Routes/Securities/Execution Screen',
  component: SecurityExecutionScreen,
  parameters: {
    layout: 'fullscreen',
  },
} satisfies Meta<typeof SecurityExecutionScreen>;

export default meta;

type Story = StoryObj<typeof SecurityExecutionScreen>;

function OpenCommentModalStory(args: ComponentProps<typeof SecurityExecutionScreen>) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const buttons = rootRef.current?.querySelectorAll('button');
    const trigger = Array.from(buttons ?? []).find((button) => button.textContent?.includes('의견 작성'));
    if (trigger instanceof HTMLButtonElement) {
      trigger.click();
    }
  }, []);

  return (
    <div ref={rootRef}>
      <SecurityExecutionScreen {...args} />
    </div>
  );
}

export const HappyPath: Story = {
  args: securityExecutionScenarios.happyPath,
};

export const EmptyResult: Story = {
  args: securityExecutionScenarios.emptyResult,
};

export const Error: Story = {
  args: securityExecutionScenarios.error,
};

export const Approved: Story = {
  args: securityExecutionScenarios.approved,
};

export const ApprovedWithComment: Story = {
  args: securityExecutionScenarios.approvedWithComment,
  render: (args) => <OpenCommentModalStory {...args} />,
};

export const NoPipeline: Story = {
  args: securityExecutionScenarios.noPipeline,
};

export const Detail: Story = {
  args: securityExecutionScenarios.detail,
};

export const CommentModal: Story = {
  args: securityExecutionScenarios.createPrefilled,
  render: (args) => <OpenCommentModalStory {...args} />,
};

export const CreatePrefilled: Story = {
  args: securityExecutionScenarios.createPrefilled,
  render: (args) => <OpenCommentModalStory {...args} />,
};

export const CreateComment: Story = {
  args: securityExecutionScenarios.create,
  render: (args) => <OpenCommentModalStory {...args} />,
};

export const SaveError: Story = {
  args: securityExecutionScenarios.saveError,
  render: (args) => <OpenCommentModalStory {...args} />,
};
