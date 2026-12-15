import type { Meta, StoryObj } from '@storybook/react';
import { Card } from 'antd';
import PipelineStageSummary from '@/components/pipelines/common/pipeline-stage-summary';
import { pipelineStageSummaryScenarios } from '../scenarios/pipelineStageSummary.scenarios';

const meta = {
  title: 'Pipelines/Common/PipelineStageSummary',
  component: PipelineStageSummary,
  parameters: {
    layout: 'fullscreen',
  },
  render: (args) => (
    <div style={{ padding: 24, background: '#f5f5f7', minHeight: '100vh' }}>
      <Card style={{ maxWidth: 720, margin: '0 auto', borderRadius: 16 }}>
        <PipelineStageSummary {...args} />
      </Card>
    </div>
  ),
} satisfies Meta<typeof PipelineStageSummary>;

export default meta;

type Story = StoryObj<typeof PipelineStageSummary>;

export const HappyPath: Story = {
  args: pipelineStageSummaryScenarios.happyPath,
};

export const EmptyResult: Story = {
  args: pipelineStageSummaryScenarios.emptyResult,
};

export const Error: Story = {
  args: pipelineStageSummaryScenarios.error,
};
