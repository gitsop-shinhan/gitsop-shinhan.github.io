import type { Meta, StoryObj } from '@storybook/react';
import { Card, Space } from 'antd';
import type { ComponentProps } from 'react';
import ShiTag_Labels, { ShiTagLabel } from '@/components/common/shi-tag/labels';
import { shiTagLabelsScenarios } from '../scenarios/shiTagLabels.scenarios';

type StoryArgs = {
  branchPair: ComponentProps<typeof ShiTag_Labels>;
  singleLabels: ComponentProps<typeof ShiTagLabel>[];
};

const meta = {
  title: 'Common/ShiTagLabels',
  parameters: {
    layout: 'fullscreen',
  },
  render: ({ branchPair, singleLabels }: StoryArgs) => (
    <div style={{ padding: 24, background: '#f5f5f7', minHeight: '100vh' }}>
      <Card style={{ maxWidth: 980, margin: '0 auto', borderRadius: 16 }}>
        <Space direction="vertical" size={16} style={{ width: '100%' }}>
          <ShiTag_Labels {...branchPair} />
          <Space size={8} wrap>
            {singleLabels.map((label) => (
              <ShiTagLabel
                key={`${label.type}-${label.value || 'empty'}-${label.showIcon === false ? 'no-icon' : 'icon'}`}
                {...label}
              />
            ))}
          </Space>
        </Space>
      </Card>
    </div>
  ),
} satisfies Meta<StoryArgs>;

export default meta;

type Story = StoryObj<StoryArgs>;

export const HappyPath: Story = {
  args: shiTagLabelsScenarios.happyPath,
};

export const EmptyResult: Story = {
  args: shiTagLabelsScenarios.emptyResult,
};

export const Error: Story = {
  args: shiTagLabelsScenarios.error,
};

export const SlowNetwork: Story = {
  args: shiTagLabelsScenarios.slowNetwork,
};
