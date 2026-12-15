import type { Meta, StoryObj } from '@storybook/react';
import { BasicModal } from '@/components/layout';
import {
  basicModalScenarios,
  type BasicModalScenario,
} from '../scenarios/basicModal.scenarios';

function BasicModalStory({
  open,
  title,
  body,
  showFooter,
}: BasicModalScenario) {
  return (
    <div style={{ minHeight: '100vh', background: '#f5f6fb' }}>
      <BasicModal
        open={open}
        title={title}
        onCancel={() => {}}
        footer={showFooter ? (
          <BasicModal.ConfirmButton onClick={() => {}}>
            확인
          </BasicModal.ConfirmButton>
        ) : undefined}
      >
        {body}
      </BasicModal>
    </div>
  );
}

const meta = {
  title: 'Common/BasicModal',
  component: BasicModalStory,
  parameters: {
    layout: 'fullscreen',
  },
  render: (args) => <BasicModalStory {...args} />,
} satisfies Meta<typeof BasicModalStory>;

export default meta;

type Story = StoryObj<typeof BasicModalStory>;

export const ConfirmOnly: Story = {
  args: basicModalScenarios.confirmOnly,
};

export const ContentOnly: Story = {
  args: basicModalScenarios.contentOnly,
};
