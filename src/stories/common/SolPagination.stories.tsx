import type { Meta, StoryObj } from '@storybook/react';
import { Card } from 'antd';
import SolPagination from '@/components/common/sol-pagination';
import { ThemeOverrideProvider } from '@/lib/providers/theme-override-provider';
import { solPaginationScenarios } from '../scenarios/solPagination.scenarios';

const meta = {
  title: 'Common/SolPagination',
  component: SolPagination,
  parameters: {
    layout: 'fullscreen',
  },
  render: (args) => (
    <ThemeOverrideProvider>
      <div style={{ minHeight: '100vh', padding: 24, background: '#f5f6fb' }}>
        <Card
          style={{ maxWidth: 960, margin: '0 auto', borderRadius: 16 }}
          styles={{ body: { padding: 24 } }}
        >
          <SolPagination {...args} />
        </Card>
      </div>
    </ThemeOverrideProvider>
  ),
} satisfies Meta<typeof SolPagination>;

export default meta;

type Story = StoryObj<typeof meta>;

export const HappyPath: Story = {
  args: solPaginationScenarios.happyPath,
};

export const EmptyResult: Story = {
  args: solPaginationScenarios.emptyResult,
};

export const Error: Story = {
  args: solPaginationScenarios.error,
};

export const TailWindow: Story = {
  args: solPaginationScenarios.tailWindow,
};
