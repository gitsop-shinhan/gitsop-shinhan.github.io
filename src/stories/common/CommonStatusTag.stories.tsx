import type { Meta, StoryObj } from '@storybook/react';
import { Card, Space } from 'antd';
import type { ComponentProps, CSSProperties } from 'react';
import CommonStatusTag from '@/components/common/shi-tag/status';
import { commonStatusTagScenarios } from '../scenarios/commonStatusTag.scenarios';

type StoryArgs = {
  items: ComponentProps<typeof CommonStatusTag>[];
  itemMaxWidth?: number;
};

const meta = {
  title: 'Common/CommonStatusTag',
  parameters: {
    layout: 'fullscreen',
  },
  render: ({ items, itemMaxWidth }: StoryArgs) => {
    const itemStyle: CSSProperties | undefined = itemMaxWidth ? { maxWidth: itemMaxWidth } : undefined;

    return (
      <div style={{ padding: 24, background: '#f5f5f7', minHeight: '100vh' }}>
        <Card style={{ maxWidth: 720, margin: '0 auto', borderRadius: 16 }}>
          <Space size={8} wrap>
            {items.map((item, index) => (
              <div key={`${String(item.label)}-${item.tone}-${index}`} style={itemStyle}>
                <CommonStatusTag {...item} />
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
  args: commonStatusTagScenarios.happyPath,
};

export const EmptyResult: Story = {
  args: commonStatusTagScenarios.emptyResult,
};

export const Error: Story = {
  args: commonStatusTagScenarios.error,
};
