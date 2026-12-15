import type { Meta, StoryObj } from '@storybook/react';
import { Card, Space } from 'antd';
import type { ComponentProps, CSSProperties } from 'react';
import ShiTagBasicStatus from '@/components/common/shi-tag/basic-status';
import { shiTagBasicStatusScenarios } from '../scenarios/shiTagBasicStatus.scenarios';

type StoryArgs = {
  items: ComponentProps<typeof ShiTagBasicStatus>[];
  itemMaxWidth?: number;
};

const meta = {
  title: 'Common/ShiTagBasicStatus',
  parameters: {
    layout: 'fullscreen',
  },
  render: ({ items, itemMaxWidth }: StoryArgs) => {
    const itemStyle: CSSProperties | undefined = itemMaxWidth ? { maxWidth: itemMaxWidth } : undefined;

    return (
      <div style={{ padding: 24, background: '#f5f5f7', minHeight: '100vh' }}>
        <Card style={{ maxWidth: 720, margin: '0 auto', borderRadius: 16 }}>
          <Space size={8} wrap>
            {items.map((item) => (
              <div key={`${item.tone ?? 'blue'}-${item.value || 'empty'}`} style={itemStyle}>
                <ShiTagBasicStatus {...item} />
              </div>
            ))}
          </Space>
        </Card>
      </div>
    );
  },
} satisfies Meta<StoryArgs>;

export default meta;

type Story = StoryObj<StoryArgs>;

export const HappyPath: Story = {
  args: shiTagBasicStatusScenarios.happyPath,
};

export const EmptyResult: Story = {
  args: shiTagBasicStatusScenarios.emptyResult,
};

export const Error: Story = {
  args: shiTagBasicStatusScenarios.error,
};
