import type { Meta, StoryObj } from '@storybook/react';
import type { ComponentProps } from 'react';
import ShiDashboardMrSub from '@/components/common/shi-dashboardmr-sub';
import { shiDashboardMrSubScenarios } from '../scenarios/shiDashboardMrSub.scenarios';

type StoryArgs = {
  cards: ComponentProps<typeof ShiDashboardMrSub>[];
};

const meta = {
  title: 'Common/ShiDashboardMrSub',
  parameters: {
    layout: 'fullscreen',
  },
  render: ({ cards }: StoryArgs) => (
    <div style={{ minHeight: '100vh', padding: 24, background: '#eef1f6' }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, minmax(0, 368px))',
          gap: 16,
          alignItems: 'start',
        }}
      >
        {cards.map((card, index) => (
          <ShiDashboardMrSub
            key={`${card.title}-${card.count}-${index}`}
            {...card}
          />
        ))}
      </div>
    </div>
  ),
} satisfies Meta<StoryArgs>;

export default meta;

type Story = StoryObj<StoryArgs>;

export const HappyPath: Story = {
  args: shiDashboardMrSubScenarios.happyPath,
};

export const EmptyResult: Story = {
  args: shiDashboardMrSubScenarios.emptyResult,
};

export const Error: Story = {
  args: shiDashboardMrSubScenarios.error,
};
