import type { Meta, StoryObj } from '@storybook/react';
import type { ComponentProps } from 'react';
import ShiCard_Git from '@/components/common/shi-card/git';
import { shiCardGitScenarios } from '../scenarios/shiCardGit.scenarios';

type StoryArgs = {
  cards: ComponentProps<typeof ShiCard_Git>[];
};

const meta = {
  title: 'Common/ShiCardGit',
  parameters: {
    layout: 'fullscreen',
  },
  render: ({ cards }: StoryArgs) => (
    <div style={{ minHeight: '100vh', padding: 24, background: '#eef1f6' }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, minmax(0, 296px))',
          gap: 16,
          alignItems: 'start',
        }}
      >
        {cards.map((card, index) => (
          <ShiCard_Git
            key={`${card.variant}-${'title' in card ? card.title || 'empty' : card.addLabel}-${index}`}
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
  args: shiCardGitScenarios.happyPath,
};

export const EmptyResult: Story = {
  args: shiCardGitScenarios.emptyResult,
};

export const Error: Story = {
  args: shiCardGitScenarios.error,
};

export const SlowNetwork: Story = {
  args: shiCardGitScenarios.slowNetwork,
};

export const DashboardVariant: Story = {
  args: shiCardGitScenarios.dashboard,
};
