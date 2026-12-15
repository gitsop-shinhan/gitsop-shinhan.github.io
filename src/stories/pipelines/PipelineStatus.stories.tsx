import type { Meta, StoryObj } from '@storybook/react';
import { PipelineStatusIcon, PipelineStatusTag, type PipelineDisplayStatus } from '@/components/pipelines/common/pipeline-status';
import { pipelineStatusScenarios } from '../scenarios/pipelineStatus.scenarios';

type PipelineStatusGalleryProps = {
  forceHover?: boolean;
  mode: 'iconOnly' | 'iconText';
  statuses: PipelineDisplayStatus[];
};

function PipelineStatusGallery({ forceHover = false, mode, statuses }: PipelineStatusGalleryProps) {
  return (
    <div style={{ display: 'grid', gap: 16 }}>
      {statuses.map((status) => (
        <div key={status} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 96, fontSize: 12, color: '#6b7280', textTransform: 'capitalize' }}>{status}</div>
          {mode === 'iconOnly' ? (
            <PipelineStatusIcon status={status} forceHover={forceHover} />
          ) : (
            <PipelineStatusTag status={status} forceHover={forceHover} />
          )}
        </div>
      ))}
    </div>
  );
}

const meta = {
  title: 'Components/Pipelines/PipelineStatus',
  component: PipelineStatusGallery,
  parameters: {
    layout: 'centered',
  },
} satisfies Meta<typeof PipelineStatusGallery>;

export default meta;

type Story = StoryObj<typeof PipelineStatusGallery>;

export const IconTextDefault: Story = {
  args: {
    mode: 'iconText',
    ...pipelineStatusScenarios.iconTextDefault,
  },
};

export const IconTextHover: Story = {
  args: {
    mode: 'iconText',
    ...pipelineStatusScenarios.iconTextHover,
  },
};

export const IconOnlyDefault: Story = {
  args: {
    mode: 'iconOnly',
    ...pipelineStatusScenarios.iconOnlyDefault,
  },
};

export const IconOnlyHover: Story = {
  args: {
    mode: 'iconOnly',
    ...pipelineStatusScenarios.iconOnlyHover,
  },
};
