import type { Meta, StoryObj } from '@storybook/react';
import { Card, Space } from 'antd';
import type { CSSProperties } from 'react';
import MergeRequestStatusTag from '@/components/common/shi-tag/mr-status';
import { mergeRequestStatusTagScenarios } from '../scenarios/mergeRequestStatusTag.scenarios';

type StoryArgs = {
  items: Array<Parameters<typeof MergeRequestStatusTag>[0]['status']>;
  itemMaxWidth?: number;
};

const meta = {
  title: 'Common/MergeRequestStatusTag',
  parameters: {
    layout: 'fullscreen',
  },
  render: ({ items, itemMaxWidth }: StoryArgs) => {
    const itemStyle: CSSProperties | undefined = itemMaxWidth ? { maxWidth: itemMaxWidth } : undefined;

    return (
      <div style={{ padding: 24, background: '#f5f5f7', minHeight: '100vh' }}>
        <Card style={{ maxWidth: 720, margin: '0 auto', borderRadius: 16 }}>
          <Space size={8} wrap>
            {items.map((status, index) => (
              <div key={`${status}-${index}`} style={itemStyle}>
                <MergeRequestStatusTag status={status} />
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
  args: mergeRequestStatusTagScenarios.happyPath,
};

export const EmptyResult: Story = {
  args: mergeRequestStatusTagScenarios.emptyResult,
};

export const Error: Story = {
  args: mergeRequestStatusTagScenarios.error,
};
